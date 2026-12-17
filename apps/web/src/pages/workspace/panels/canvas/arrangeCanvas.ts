import { nextTick } from "vue";
import type { useVueFlow } from "@vue-flow/core";
import { getSelectionTree } from "./selectionNodes";

// Vue Flow 的 updateNodeInternals 会逐节点检查 ID 数组并重复读取视口。批量测量只读取当前画布的节点层。
export function measureCanvasNodes(flow: ReturnType<typeof useVueFlow>, ids: string[]) {
  if (!ids.length) return;
  const layer = flow.vueFlowRef.value?.querySelector(".vue-flow__nodes");
  if (!layer || ids.length === 1) return flow.updateNodeInternals(ids);
  const targets = new Set(ids);
  const updates = [];
  for (const nodeElement of layer.children) {
    if (!(nodeElement instanceof HTMLDivElement)) continue;
    const id = nodeElement.dataset.id;
    if (id && targets.has(id)) updates.push({ id, nodeElement, forceUpdate: true });
  }
  flow.updateNodeDimensions(updates);
}

export async function arrangeCanvas(flow: ReturnType<typeof useVueFlow>, signal?: AbortSignal, getNodes = () => flow.getNodes.value) {
  signal?.throwIfAborted();
  const { graphlib, layout } = await import("@dagrejs/dagre");
  await nextTick();
  signal?.throwIfAborted();
  measureCanvasNodes(flow, getNodes().map((node) => node.id));
  await nextTick();
  signal?.throwIfAborted();

  const allNodes = getNodes();
  const nodes = allNodes.filter((node) => !node.parentNode);
  const snapshot = nodes.map((node) => ({ id: node.id, position: { ...node.position } }));
  if (!nodes.length) return { snapshot, viewport: { ...flow.viewport.value }, arrangedNodeIds: [] };
  for (const node of nodes) {
    if (node.draggable === false) throw new Error(`节点 ${node.id} 不允许移动`);
    const { width, height } = node.dimensions;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      throw new Error(`节点 ${node.id} 尚未完成尺寸测量，请等待节点显示后重试`);
    }
    if (!Number.isFinite(node.position.x) || !Number.isFinite(node.position.y)) {
      throw new Error(`节点 ${node.id} 的位置无效`);
    }
  }

  const widths = nodes.map(node => node.dimensions.width).sort((left, right) => left - right);
  const heights = nodes.map(node => node.dimensions.height).sort((left, right) => left - right);
  const nodeGap = Math.max(96, Math.min(160, heights[Math.floor(heights.length / 2)]! / 4));
  const rankGap = Math.max(160, Math.min(320, widths[Math.floor(widths.length / 2)]! / 2));
  const groupGap = Math.max(nodeGap, rankGap) * 1.5;
  const graph = new graphlib.Graph();
  graph.setGraph({ rankdir: "LR", rankalign: "top", nodesep: nodeGap, ranksep: rankGap, edgesep: 32 });
  graph.setDefaultEdgeLabel(() => ({}));
  nodes.forEach((node) => graph.setNode(node.id, { width: node.dimensions.width, height: node.dimensions.height }));
  const rootIds = new Map<string, string>();
  for (const node of getSelectionTree(allNodes, allNodes)) {
    const rootId = node.parentNode ? rootIds.get(node.parentNode) : node.id;
    if (rootId) rootIds.set(node.id, rootId);
  }
  flow.getEdges.value.forEach((edge) => {
    const source = rootIds.get(edge.source);
    const target = rootIds.get(edge.target);
    if (source && target && source !== target) graph.setEdge(source, target);
  });
  // 按原图顺序一次分发节点和边，避免每个连通分量都重新扫描整张画布。
  const components = graphlib.alg.components(graph);
  const graphs = new Map<string, typeof graph>();
  for (const ids of components) {
    if (ids.length === 1) continue;
    const subgraph = new graphlib.Graph();
    subgraph.setGraph({ ...graph.graph() });
    for (const id of ids) graphs.set(id, subgraph);
  }
  for (const id of graph.nodes()) graphs.get(id)?.setNode(id, graph.node(id));
  for (const edge of graph.edges()) graphs.get(edge.v)!.setEdge(edge, graph.edge(edge));
  const groups = components.map(ids => {
    if (ids.length === 1) {
      const { width, height } = graph.node(ids[0]!);
      return { ids, graph, width: Number(width), height: Number(height) };
    }
    const subgraph = graphs.get(ids[0]!)!;
    layout(subgraph);
    return {
      ids,
      graph: subgraph,
      width: subgraph.graph().width as number,
      height: subgraph.graph().height as number,
    };
  });
  const { width, height } = flow.dimensions.value;
  const aspectRatio = width > 0 && height > 0 ? Math.max(0.75, Math.min(2, width / height)) : 1.6;
  const area = groups.reduce((sum, group) => sum + (group.width + groupGap) * (group.height + groupGap), 0);
  const rowWidth = Math.max(...groups.map(group => group.width), Math.sqrt(area * aspectRatio));
  const origin = { x: Math.min(...nodes.map(node => node.position.x)), y: Math.min(...nodes.map(node => node.position.y)) };
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  // ACT: 以连通分组分行排布，保持每条流程完整；不追求全局最紧凑的矩形装箱。
  const positions = groups.flatMap(group => {
    if (x > 0 && x + group.width > rowWidth) {
      x = 0;
      y += rowHeight + groupGap;
      rowHeight = 0;
    }
    const result = group.ids.map(id => {
      const node = group.graph.node(id);
      const position = group.ids.length === 1
        ? { x: origin.x + x, y: origin.y + y }
        : { x: origin.x + x + node.x - node.width / 2, y: origin.y + y + node.y - node.height / 2 };
      if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) throw new Error(`节点 ${id} 的排列位置无效`);
      return { id, position };
    });
    x += group.width + groupGap;
    rowHeight = Math.max(rowHeight, group.height);
    return result;
  });
  positions.forEach(({ id, position }) => flow.updateNode(id, { position }));
  await nextTick();
  signal?.throwIfAborted();
  await flow.fitView({ duration: 0, nodes: allNodes.length === flow.nodes.value.length ? undefined : allNodes.map(node => node.id) });
  signal?.throwIfAborted();
  return { snapshot, viewport: { ...flow.viewport.value }, arrangedNodeIds: nodes.map((node) => node.id) };
}
