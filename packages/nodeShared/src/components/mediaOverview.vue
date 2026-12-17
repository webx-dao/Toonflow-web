<template>
  <img v-if="thumbnail" class="overviewImage" :src="thumbnail" alt="" draggable="false" decoding="async" />
</template>

<script lang="ts">
import { computed, inject, ref, watch, type Ref } from "vue";
import { useNodeFiles, type NodeMediaValue, type WorkspaceFiles } from "@toonflow/nodes-scaffold/runtime";

type Thumbnail = { src: string; aspect: number };
type Entry = { users: number; result: Promise<Thumbnail | undefined> };
// 同一画布的副本共享缩略图。每个插件最多同时解码三份素材，不为每个视频常驻播放器。
const thumbnails = new WeakMap<WorkspaceFiles, Map<string, Entry>>();
const queues = [Promise.resolve(), Promise.resolve(), Promise.resolve()];

async function readThumbnail(files: WorkspaceFiles, file: NodeMediaValue) {
  const video = file.mimeType.startsWith("video/");
  const source = files.acquireUrl?.(file.url, file.mimeType, video);
  if (!source) return;
  const media = video ? document.createElement("video") : new Image();
  let timer: number | undefined;
  try {
    const url = await source.url;
    await new Promise<void>((resolve, reject) => {
      timer = window.setTimeout(reject, 10000);
      media.onerror = reject;
      if (media instanceof HTMLVideoElement) {
        media.muted = true;
        media.playsInline = true;
        media.onloadeddata = () => resolve();
      } else media.onload = () => resolve();
      media.src = url;
    });
    const [width, height] = media instanceof HTMLVideoElement
      ? [media.videoWidth, media.videoHeight] : [media.naturalWidth, media.naturalHeight];
    if (!width || !height) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 128 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(media, 0, 0, canvas.width, canvas.height);
    return { src: canvas.toDataURL("image/webp", 0.8), aspect: width / height };
  } finally {
    clearTimeout(timer);
    media.removeAttribute("src");
    if (media instanceof HTMLVideoElement) media.load();
    source.release();
  }
}
</script>

<script setup lang="ts">
const props = defineProps<{ file?: NodeMediaValue }>();
const emit = defineEmits<{ aspect: [value: number] }>();
const { getWorkspaceFiles } = useNodeFiles();
const overview = inject<Ref<boolean> | undefined>("deferNodePreviews", undefined);
const thumbnail = ref("");

// 放大时保留尚未切换到完整预览的缩略图。屏外新文件等下次进入总览再读取。
const requested = computed<NodeMediaValue | undefined>(previous => overview?.value || previous === props.file ? props.file : undefined);
watch(requested, (file, _, onCleanup) => {
  thumbnail.value = "";
  if (!file) return;
  const files = getWorkspaceFiles();
  const cache = thumbnails.get(files) ?? new Map<string, Entry>();
  thumbnails.set(files, cache);
  const key = JSON.stringify([file.url, file.mimeType]);
  let entry = cache.get(key);
  if (!entry) {
    const queue = queues.shift()!;
    // 缩略图失败不触发批量转码。放大时仍由完整预览处理兼容格式和错误。
    const result = queue.then(() => cache.get(key) === entry ? readThumbnail(files, file) : undefined).catch(() => undefined);
    queues.push(result.then(() => {}));
    entry = { users: 0, result };
    cache.set(key, entry);
  }
  entry.users++;
  let active = true;
  onCleanup(() => {
    active = false;
    if (!--entry.users) cache.delete(key);
  });
  void entry.result.then(value => {
    if (!active || !value) return;
    emit("aspect", value.aspect);
    thumbnail.value = value.src;
  });
}, { immediate: true });
</script>

<style scoped>
.overviewImage {
  display: block;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 8px;
  object-fit: contain;
  pointer-events: none;
}
</style>
