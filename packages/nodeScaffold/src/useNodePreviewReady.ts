import { inject, ref, watch, type Ref } from "vue";
import { useNode, useNodeId, useVueFlow } from "@vue-flow/core";
import type { NodeDocumentContext } from "./nodeDocument";

const previewObserverKey = Symbol.for("toonflow.nodePreviewObserver");
type PreviewObserver = { observer: IntersectionObserver; targets: Map<Element, Set<Ref<boolean>>> };

export function useNodePreviewReady(hasOverview = false) {
  const nodeId = useNodeId();
  const documentContext = inject<NodeDocumentContext | undefined>("nodeDocument", undefined);
  const ready = ref(!nodeId || typeof IntersectionObserver === "undefined");
  if (ready.value) return ready;
  watch(() => documentContext?.targets.has(nodeId), visible => {
    if (visible) ready.value = true;
  }, { immediate: true, flush: "sync" });
  const { nodeEl, node } = useNode();
  const deferred = hasOverview ? inject<Ref<boolean> | undefined>("deferNodePreviews", undefined) : undefined;
  if (deferred) {
    const { getSelectedNodes, userSelectionActive } = useVueFlow();
    // 总览下所有节点都会进入视口。单选时提前显示完整预览，框选不能触发整组预览。
    watch(() => !ready.value && deferred.value && node.selected && !userSelectionActive.value && getSelectedNodes.value.length === 1, selected => {
      if (selected) ready.value = true;
    }, { immediate: true, flush: "post" });
  }
  const host = globalThis as typeof globalThis & { [previewObserverKey]?: PreviewObserver };
  if (!host[previewObserverKey]) {
    const targets: PreviewObserver["targets"] = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        targets.get(entry.target)?.forEach(value => { value.value = true; });
        targets.delete(entry.target);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "240px" });
    host[previewObserverKey] = { observer, targets };
  }
  const { observer, targets } = host[previewObserverKey];
  // ACT: 首次靠近视口才挂载预览，之后保留尺寸、播放器及插件 UI 状态；不卸载节点运行时。
  watch(() => ready.value || deferred?.value ? null : nodeEl.value, (element, _previous, onCleanup) => {
    if (!element) return;
    const subscribers = targets.get(element) ?? new Set<Ref<boolean>>();
    subscribers.add(ready);
    targets.set(element, subscribers);
    observer.observe(element);
    onCleanup(() => {
      subscribers.delete(ready);
      if (targets.get(element) === subscribers && !subscribers.size) {
        targets.delete(element);
        observer.unobserve(element);
      }
    });
  }, { immediate: true, flush: "post" });
  return ready;
}
