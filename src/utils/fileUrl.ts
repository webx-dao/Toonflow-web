import settingStore from "@/stores/setting";

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "0.0.0.0"]);
const MAX_COVER_LOADS = 4;
const readyCovers = ref(new Set<string>());
const queuedCovers = new Set<string>();
const coverQueue: { url: string; priority: number }[] = [];
let activeCoverLoads = 0;

export function isCoverReady(url: string | undefined) {
  return !!url && readyCovers.value.has(url);
}

function preconnect(url: string) {
  try {
    const origin = new URL(url).origin;
    if (document.querySelector(`link[data-cover-preconnect="${origin}"]`)) return;
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = origin;
    link.dataset.coverPreconnect = origin;
    document.head.appendChild(link);
  } catch {
    /* 地址不完整时跳过 */
  }
}

function pumpCovers() {
  while (activeCoverLoads < MAX_COVER_LOADS && coverQueue.length) {
    const job = coverQueue.shift()!;
    activeCoverLoads += 1;
    const img = new Image();
    const finish = (ok: boolean) => {
      activeCoverLoads -= 1;
      if (ok) readyCovers.value = new Set(readyCovers.value).add(job.url);
      pumpCovers();
    };
    img.onload = () => finish(true);
    img.onerror = () => finish(false);
    img.src = job.url;
  }
}

/** 封面按顺序少量并发，先让当前能看到的格子出来。 */
export function scheduleCovers(urls: Array<string | undefined>, priority: number) {
  urls.forEach((url) => {
    if (!url || readyCovers.value.has(url) || queuedCovers.has(url)) return;
    preconnect(url);
    queuedCovers.add(url);
    coverQueue.push({ url, priority });
  });
  coverQueue.sort((a, b) => a.priority - b.priority);
  pumpCovers();
}

/** 后端把封面写成了本机地址，浏览器要改到当前接口所在的服务器。 */
export function resolveServerFileUrl(src: string | undefined | null): string {
  if (!src) return "";
  if (src.startsWith("data:") || src.startsWith("blob:")) return src;
  let origin = "";
  try {
    origin = new URL(settingStore().baseUrl).origin;
  } catch {
    origin = "";
  }
  const normalized = src.replace(/\\/g, "/");
  try {
    const url = new URL(normalized);
    if (origin && LOCAL_HOSTS.has(url.hostname) && url.origin !== origin) {
      return `${origin}${url.pathname}${url.search}${url.hash}`;
    }
    return normalized;
  } catch {
    if (origin && normalized.startsWith("/")) return `${origin}${normalized}`;
    return normalized;
  }
}
