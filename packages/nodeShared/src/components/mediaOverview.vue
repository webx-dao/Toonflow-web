<template>
  <img v-if="thumbnail" class="overviewImage" :src="thumbnail" alt="" draggable="false" decoding="async" />
</template>

<script lang="ts">
import { computed, inject, ref, watch, type Ref } from "vue";
import { useNodeFiles, useNodePreviewReady, type NodeMediaValue, type WorkspaceFiles } from "@toonflow/nodes-scaffold/runtime";

type Thumbnail = { src: string; aspect: number };
type Entry = { users: number; controller: AbortController; result: Promise<Thumbnail | undefined> };
// 文件版本查询不占用解码名额。每个插件最多同时解码三份素材，不为每个视频常驻播放器。
const thumbnails = new WeakMap<WorkspaceFiles, Map<string, Entry>>();
const lookups = Array.from({ length: 8 }, () => Promise.resolve());
const decoders = Array.from({ length: 3 }, () => Promise.resolve());

function enqueue<T>(queues: Promise<void>[], signal: AbortSignal, paused: () => boolean, task: () => Promise<T>) {
  const result = queues.shift()!.then(async () => {
    while (!signal.aborted && paused()) await new Promise(resolve => setTimeout(resolve, 100));
    if (!signal.aborted) return task();
  }).catch(() => undefined);
  queues.push(result.then(() => {}));
  return result;
}

const storagePrefix = "toonflow:overview:3:";
function cachedThumbnail(key: string): Thumbnail | undefined {
  try {
    const raw = sessionStorage.getItem(storagePrefix + key);
    if (!raw) return;
    const { src, aspect } = JSON.parse(raw);
    if (Number.isFinite(aspect) && aspect > 0 && /^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(src)) return { src, aspect };
  } catch { /* 禁用存储或缓存损坏时重新生成。 */ }
}

function storeThumbnail(key: string, thumbnail: Thumbnail) {
  try {
    const value = JSON.stringify(thumbnail);
    // ACT: 只收录小图，约 3.4 MB 上限。满时分批腾出空间，只回收本功能的键。
    if (value.length > 2200 || !thumbnail.src.startsWith("data:image/webp;")) return;
    if (sessionStorage.length >= 1536) {
      const keys = Object.keys(sessionStorage).filter(name => name.startsWith(storagePrefix));
      if (keys.length >= 1536) for (const name of keys.slice(0, 256)) sessionStorage.removeItem(name);
    }
    sessionStorage.setItem(storagePrefix + key, value);
  } catch { /* 空间不足不影响当前画布显示。 */ }
}

function encodeThumbnail(canvas: HTMLCanvasElement) {
  return new Promise<string>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) return reject();
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }, "image/webp", 0.52);
  });
}

function drawThumbnail(media: CanvasImageSource, width: number, height: number) {
  if (!width || !height) return;
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 64 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  context.drawImage(media, 0, 0, canvas.width, canvas.height);
  return encodeThumbnail(canvas).then(src => ({ src, aspect: width / height }));
}

async function readThumbnail(files: WorkspaceFiles, file: NodeMediaValue, signal: AbortSignal) {
  // 常见位图直接从文件异步解码，缩小后立即释放原图，不把大图挂到 DOM。
  if (typeof createImageBitmap === "function" && /^image\/(jpeg|png|webp|avif)$/i.test(file.mimeType)) {
    const data = await files.read(file.url, signal);
    signal.throwIfAborted();
    const bitmap = await createImageBitmap(new Blob([data], { type: file.mimeType }));
    try {
      if (!signal.aborted) return drawThumbnail(bitmap, bitmap.width, bitmap.height);
    } finally {
      bitmap.close();
    }
    return;
  }
  const video = file.mimeType.startsWith("video/");
  const source = files.acquireUrl?.(file.url, file.mimeType, video);
  if (!source) return;
  const media = video ? document.createElement("video") : new Image();
  let timer: number | undefined;
  try {
    const url = await source.url;
    signal.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      timer = window.setTimeout(reject, 10000);
      signal.addEventListener("abort", reject, { once: true });
      media.onerror = reject;
      if (media instanceof HTMLVideoElement) {
        media.muted = true;
        media.playsInline = true;
        media.onloadeddata = () => resolve();
        media.src = url;
      } else {
        media.decoding = "async";
        media.src = url;
        media.decode().then(resolve, reject);
      }
    });
    return media instanceof HTMLVideoElement
      ? drawThumbnail(media, media.videoWidth, media.videoHeight) : drawThumbnail(media, media.naturalWidth, media.naturalHeight);
  } finally {
    clearTimeout(timer);
    media.removeAttribute("src");
    if (media instanceof HTMLVideoElement) media.load();
    source.release();
  }
}

async function loadThumbnail(files: WorkspaceFiles, file: NodeMediaValue, signal: AbortSignal, paused: () => boolean) {
  const key = files.previewKey && await enqueue(lookups, signal, paused, () => files.previewKey!(file.url, file.mimeType, signal));
  if (signal.aborted) return;
  const cached = key && cachedThumbnail(key);
  if (cached) return cached;
  const result = await enqueue(decoders, signal, paused, () => readThumbnail(files, file, signal));
  if (key && result && !signal.aborted) storeThumbnail(key, result);
  return result;
}

// 同批改变卡片比例，让 Vue Flow 合并尺寸测量。框选和拖动期间保留开始时的边界。
let updates: (() => void)[] = [];
let updateTimer: number | undefined;
function queueUpdate(update: () => void) {
  updates.push(update);
  updateTimer ??= window.setTimeout(() => {
    updateTimer = undefined;
    const batch = updates;
    updates = [];
    for (const apply of batch) apply();
  }, 400);
}
</script>

<script setup lang="ts">
const props = defineProps<{ file?: NodeMediaValue }>();
const emit = defineEmits<{ aspect: [value: number] }>();
const { getWorkspaceFiles } = useNodeFiles();
const overview = inject<Ref<boolean> | undefined>("deferNodePreviews", undefined);
const paused = inject("pauseNodePreviews", () => false);
const nearby = useNodePreviewReady();
const thumbnail = ref("");

// 放大时保留尚未切换到完整预览的缩略图。屏外新文件等下次进入总览再读取。
const requested = computed<NodeMediaValue | undefined>(previous => (overview?.value && nearby.value) || previous === props.file ? props.file : undefined);
watch(requested, (file, _, onCleanup) => {
  thumbnail.value = "";
  if (!file) return;
  const files = getWorkspaceFiles();
  const cache = thumbnails.get(files) ?? new Map<string, Entry>();
  thumbnails.set(files, cache);
  const key = JSON.stringify([file.url, file.mimeType]);
  let entry = cache.get(key);
  if (!entry) {
    const controller = new AbortController();
    // 缩略图失败不触发批量转码。放大时仍由完整预览处理兼容格式和错误。
    const result = loadThumbnail(files, file, controller.signal, paused);
    entry = { users: 0, controller, result };
    cache.set(key, entry);
  }
  entry.users++;
  let active = true;
  onCleanup(() => {
    active = false;
    if (!--entry.users) {
      entry.controller.abort();
      cache.delete(key);
    }
  });
  void entry.result.then(value => {
    if (!active || !value) return;
    queueUpdate(function apply() {
      if (!active) return;
      if (paused()) return queueUpdate(apply);
      emit("aspect", value.aspect);
      thumbnail.value = value.src;
    });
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
