import type { GraphNode } from "@vue-flow/core";
import type { ComputedRef, InjectionKey } from "vue";

export const canvasChildrenKey: InjectionKey<ComputedRef<Map<string, GraphNode[]>>> = Symbol("canvasChildren");

export function getSelectionRoots(selection: GraphNode[], nodes: GraphNode[]) {
  if (selection.length < 2) return selection.slice();
  const selected = new Map(selection.map(node => [node.id, node]));
  if (!selection.some(node => node.parentNode)) return [...selected.values()];
  const byId = new Map(nodes.map(node => [node.id, node]));
  return [...selected.values()].filter(node => {
    const visited = new Set([node.id]);
    let parentId = node.parentNode;
    while (parentId && !visited.has(parentId)) {
      if (selected.has(parentId)) return false;
      visited.add(parentId);
      parentId = byId.get(parentId)?.parentNode;
    }
    return true;
  });
}

export function indexChildren(nodes: GraphNode[]) {
  const children = new Map<string, GraphNode[]>();
  for (const node of nodes) {
    if (!node.parentNode) continue;
    const siblings = children.get(node.parentNode) ?? [];
    siblings.push(node);
    children.set(node.parentNode, siblings);
  }
  return children;
}

export function getSelectionTree(selection: GraphNode[], nodes: GraphNode[], children = indexChildren(nodes)) {
  const result: GraphNode[] = [];
  const visited = new Set<string>();
  function visit(node: GraphNode) {
    if (visited.has(node.id)) return;
    visited.add(node.id);
    result.push(node);
    children.get(node.id)?.forEach(visit);
  }
  getSelectionRoots(selection, nodes).forEach(visit);
  selection.forEach(visit);
  return result;
}

export function fitGroupBounds(nodes: GraphNode[], groups: Set<GraphNode>) {
  if (!groups.size) return;
  const childrenByParent = indexChildren(nodes);
  for (const group of getSelectionTree([...groups], nodes, childrenByParent).reverse()) {
    if (!groups.has(group)) continue;
    const children = childrenByParent.get(group.id);
    if (!children?.length || children.some(node => !node.dimensions.width || !node.dimensions.height)) continue;
    const left = Math.min(...children.map(node => node.position.x)) - 24;
    const top = Math.min(...children.map(node => node.position.y)) - 40;
    const width = Math.max(...children.map(node => node.position.x + node.dimensions.width)) - left + 24;
    const height = Math.max(...children.map(node => node.position.y + node.dimensions.height)) - top + 24;
    if (left || top) {
      group.position = { x: group.position.x + left, y: group.position.y + top };
      for (const child of children) child.position = { x: child.position.x - left, y: child.position.y - top };
    }
    const style = typeof group.style === "function" ? group.style(group) : group.style;
    group.style = { ...style, width: `${width}px`, height: `${height}px` };
    group.dimensions = { width, height };
  }
}

export function finishGroupDrag(nodes: GraphNode[], draggedNodes: GraphNode[]) {
  if (!draggedNodes.length) return;
  const allGroups = nodes.filter(node => node.type === "canvasGroup");
  if (!allGroups.length) return;
  const byId = new Map(nodes.map(node => [node.id, node]));
  const roots = getSelectionRoots(draggedNodes.filter(node => byId.get(node.id) === node), nodes);
  const affected = new Set<GraphNode>();
  function ancestors(node: GraphNode) {
    const result: GraphNode[] = [];
    const visited = new Set([node.id]);
    let parent = byId.get(node.parentNode ?? "");
    while (parent && !visited.has(parent.id)) {
      visited.add(parent.id);
      result.push(parent);
      parent = byId.get(parent.parentNode ?? "");
    }
    return result;
  }
  // 所有归属判断使用松手时的矩形，避免先贴合的组吸收原本不相交的节点。
  const rectangles = new Map([...allGroups, ...roots].map(node => {
    const parents = ancestors(node);
    const position = parents.reduce((point, parent) => ({ x: point.x + parent.position.x, y: point.y + parent.position.y }), { ...node.position });
    return [node.id, { ...position, ...node.dimensions, depth: parents.length }];
  }));
  const groups = allGroups.filter(node => !node.hidden).sort((a, b) => {
    const first = rectangles.get(a.id)!;
    const second = rectangles.get(b.id)!;
    return second.depth - first.depth || first.width * first.height - second.width * second.height;
  });
  function intersects(node: GraphNode, group: GraphNode) {
    const a = rectangles.get(node.id)!;
    const b = rectangles.get(group.id)!;
    return a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0
      && a.x < b.x + b.width && a.x + a.width > b.x
      && a.y < b.y + b.height && a.y + a.height > b.y;
  }
  let reparented = false;
  for (const node of roots) {
    const parent = byId.get(node.parentNode ?? "");
    ancestors(node).filter(ancestor => ancestor.type === "canvasGroup").forEach(ancestor => affected.add(ancestor));
    if (!node.dimensions.width || !node.dimensions.height) continue;
    const retainsParent = parent?.type === "canvasGroup" && intersects(node, parent);
    const target = groups.find(group => {
      if (group === node || !intersects(node, group)) return false;
      const parents = ancestors(group);
      return !parents.includes(node) && (!retainsParent || parents.includes(parent));
    }) ?? (retainsParent ? parent : undefined);
    if (target === parent || (!target && parent?.type !== "canvasGroup")) continue;
    const position = rectangles.get(node.id)!;
    const parentPosition = target ? rectangles.get(target.id)! : { x: 0, y: 0 };
    node.parentNode = target?.id;
    node.position = { x: position.x - parentPosition.x, y: position.y - parentPosition.y };
    node.extent = undefined;
    node.expandParent = false;
    reparented = true;
    ancestors(node).filter(ancestor => ancestor.type === "canvasGroup").forEach(ancestor => affected.add(ancestor));
  }

  fitGroupBounds(nodes, affected);
  if (reparented) nodes.splice(0, nodes.length, ...getSelectionTree(nodes, nodes));
}
