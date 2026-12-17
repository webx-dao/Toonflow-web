import { computed, nextTick, onScopeDispose, ref, shallowRef, toRaw, watch } from "vue";
import { debounce } from "lodash-es";
import { useVueFlow, type Node, type Edge } from "@vue-flow/core";
import { useNodeEvent } from "@toonflow/nodes-scaffold/nodeEvent";

type CanvasSnapshot = { key: string; nodeIds: string[]; edgeIds: string[] };

export function useCanvasHistory(flow: ReturnType<typeof useVueFlow>, isPersistent: (element: Node | Edge) => boolean, binding: () => string) {
  const snapshots = shallowRef<CanvasSnapshot[]>([]);
  const cursor = ref(-1);
  const applying = ref(false);
  const grouping = ref(0);
  const nodeReferences = new Map<string, Node>();
  const edgeReferences = new Map<string, Edge>();
  const nodeRuntimeFields = new Set(["data", "computedPosition", "handleBounds", "selected", "dimensions", "isParent", "resizing", "dragging", "events", "initialized"]);
  const edgeRuntimeFields = new Set(["data", "selected", "sourceNode", "targetNode", "sourceX", "sourceY", "targetX", "targetY", "events", "initialized"]);
  let revision = 0;
  let dragging = false;
  const canUndo = computed(() => !!binding() && !applying.value && !grouping.value && cursor.value > 0);
  const canRedo = computed(() => !!binding() && !applying.value && !grouping.value && cursor.value < snapshots.value.length - 1);

  function capture(): CanvasSnapshot {
    const nodes = flow.getNodes.value.filter(isPersistent);
    const edges = flow.getEdges.value.filter(isPersistent);
    nodes.forEach(node => nodeReferences.set(node.id, node));
    edges.forEach(edge => edgeReferences.set(edge.id, edge));
    function fields(element: Node | Edge, runtimeFields: Set<string>) {
      const snapshot: Record<string, unknown> = Object.create(null);
      for (const key of Object.keys(toRaw(element))) {
        if (!runtimeFields.has(key)) snapshot[key] = Reflect.get(element, key);
      }
      return snapshot;
    }
    // ACT: 只复制结构和名称；删除后恢复内容由上面的节点、连线引用保留。
    const key = JSON.stringify({
      nodes: nodes.map(node => {
        const snapshot = fields(node, nodeRuntimeFields);
        snapshot.data = { label: node.data?.label };
        return snapshot;
      }),
      edges: edges.map(edge => fields(edge, edgeRuntimeFields)),
    });
    return { key, nodeIds: nodes.map(node => node.id), edgeIds: edges.map(edge => edge.id) };
  }

  function pruneReferences(references: Map<string, Node> | Map<string, Edge>, field: "nodeIds" | "edgeIds") {
    const unused = new Set(references.keys());
    for (let index = snapshots.value.length - 1; index >= 0 && unused.size; index--) {
      for (const id of snapshots.value[index]![field]) unused.delete(id);
    }
    for (const id of unused) references.delete(id);
  }

  function commit() {
    if (!binding() || applying.value || grouping.value) return;
    const snapshot = capture();
    if (snapshot.key === snapshots.value[cursor.value]?.key) return;
    // ACT: 最多保存 100 步画布结构；节点内部内容、生成结果和外部文件不属于撤销历史。
    snapshots.value = [...snapshots.value.slice(0, cursor.value + 1), snapshot].slice(-101);
    cursor.value = snapshots.value.length - 1;
    // 移动或改名时当前画布已覆盖全部引用，只有缺少旧元素时才需要回查历史。
    if (nodeReferences.size > snapshot.nodeIds.length) pruneReferences(nodeReferences, "nodeIds");
    if (edgeReferences.size > snapshot.edgeIds.length) pruneReferences(edgeReferences, "edgeIds");
  }

  const record = debounce(commit, 0);

  function scheduleRecord() {
    // 批量操作与拖动结束会统一提交，移动中的每个节点不再重复排入定时器。
    if (!grouping.value && !applying.value) record();
  }

  function restoreFields(element: Node | Edge, snapshot: Node | Edge, runtimeFields: Set<string>) {
    for (const key of Object.keys(element)) {
      if (!runtimeFields.has(key) && !Object.hasOwn(snapshot, key) && typeof Reflect.get(element, key) !== "function") Reflect.deleteProperty(element, key);
    }
    for (const [key, value] of Object.entries(snapshot)) {
      if (!runtimeFields.has(key)) Reflect.set(element, key, value);
    }
  }

  // 用历史快照比较，只有顺序、分组、名称、样式和连线均未变时才原地还原坐标。
  function restorePositions(before: CanvasSnapshot, target: CanvasSnapshot, nodes: Node[]) {
    if (before.nodeIds.length !== nodes.length || before.edgeIds.length !== target.edgeIds.length) return false;
    const current = JSON.parse(before.key) as { nodes: Node[]; edges: Edge[] };
    const moved = [];
    for (const [index, saved] of nodes.entries()) {
      const previous = current.nodes[index]!;
      if (previous.id !== saved.id) return false;
      if (previous.position.x === saved.position.x && previous.position.y === saved.position.y) continue;
      previous.position = saved.position;
      moved.push(saved);
    }
    if (JSON.stringify(current) !== target.key) return false;
    for (const saved of moved) flow.findNode(saved.id)!.position = saved.position;
    return true;
  }

  async function restore(index: number) {
    const target = snapshots.value[index];
    if (!target || !binding() || applying.value || grouping.value) return;
    const snapshot = JSON.parse(target.key) as { nodes: Node[]; edges: Edge[] };
    const currentRevision = revision;
    // undo / redo 已在同一调用栈中提交了最新状态。
    const before = snapshots.value[cursor.value]!;
    const nodeIds = new Set(target.nodeIds);
    const removedNodes = flow.getNodes.value.filter(node => isPersistent(node) && !nodeIds.has(node.id));
    applying.value = true;
    record.cancel();
    try {
      if (restorePositions(before, target, snapshot.nodes)) {
        await nextTick();
        if (currentRevision === revision) cursor.value = index;
        return;
      }
      for (const node of removedNodes) {
        await useNodeEvent(node.id, flow).emit("save");
        if (currentRevision !== revision) return;
        await useNodeEvent(node.id, flow).emit("delete");
        if (currentRevision !== revision) return;
      }
      if (capture().key !== before.key || removedNodes.some(node => flow.findNode(node.id) !== node)) {
        throw new Error("画布已发生变化，请重新撤销或重做");
      }
      const restoredNodes = snapshot.nodes.map(saved => {
        const node = flow.findNode(saved.id);
        if (node) {
          restoreFields(node, saved, nodeRuntimeFields);
          if (Object.hasOwn(saved.data ?? {}, "label")) node.data.label = saved.data!.label;
          else delete node.data.label;
          return node;
        }
        const data = JSON.parse(JSON.stringify(nodeReferences.get(saved.id)?.data ?? saved.data ?? {}));
        if (Object.hasOwn(saved.data ?? {}, "label")) data.label = saved.data!.label;
        else delete data.label;
        const restored = { ...saved, data };
        Reflect.deleteProperty(restored, "initialized");
        return restored;
      });
      flow.setNodes([...restoredNodes, ...flow.nodes.value.filter(node => !isPersistent(node))]);
      flow.setEdges(snapshot.edges.map(saved => {
        const edge = flow.findEdge(saved.id);
        if (edge) {
          restoreFields(edge, saved, edgeRuntimeFields);
          return edge;
        }
        return { ...saved, data: JSON.parse(JSON.stringify(edgeReferences.get(saved.id)?.data ?? saved.data ?? {})) };
      }));
      await nextTick();
      if (currentRevision !== revision) return;
      snapshots.value[index] = capture();
      cursor.value = index;
    } finally {
      if (currentRevision === revision) {
        record.cancel();
        applying.value = false;
        commit();
      }
    }
  }

  async function undo() {
    record.cancel();
    commit();
    if (canUndo.value) await restore(cursor.value - 1);
  }

  async function redo() {
    record.cancel();
    commit();
    if (canRedo.value) await restore(cursor.value + 1);
  }

  async function batch(action: () => Promise<void>) {
    if (!binding() || applying.value) throw new Error("画布尚未就绪");
    record.cancel();
    commit();
    const currentRevision = revision;
    grouping.value++;
    try {
      await action();
    } finally {
      await nextTick();
      if (currentRevision === revision) {
        grouping.value--;
        record.cancel();
        commit();
      }
    }
  }

  flow.onNodeDragStart(({ nodes }) => {
    if (!binding() || applying.value || dragging || !nodes.some(isPersistent)) return;
    record.cancel();
    commit();
    dragging = true;
    grouping.value++;
  });
  flow.onNodeDragStop(async () => {
    if (!dragging) return;
    const currentRevision = revision;
    dragging = false;
    await nextTick();
    if (currentRevision !== revision) return;
    grouping.value--;
    record.cancel();
    commit();
  });

  watch(binding, value => {
    revision++;
    record.cancel();
    snapshots.value = [];
    cursor.value = -1;
    nodeReferences.clear();
    edgeReferences.clear();
    applying.value = false;
    grouping.value = 0;
    dragging = false;
    if (value) commit();
  }, { immediate: true, flush: "sync" });
  onScopeDispose(() => { revision++; record.cancel(); });

  const getRetainedNodes = () => [...nodeReferences.values(), ...flow.getNodes.value.filter(isPersistent)];
  return { canUndo, canRedo, record: scheduleRecord, commit, undo, redo, batch, getRetainedNodes };
}
