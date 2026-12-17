import { getToolStatus, installFfmpeg, target } from "@toonflow/ffmpeg";
import { lstat, mkdir, readFile } from "@toonflow/file";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const data = resolve(root, "data");

async function ensureDirectory(path: string) {
  await mkdir(path, { recursive: true });
  const info = await lstat(path);
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error(`需要普通目录：${path}`);
}

await ensureDirectory(resolve(root, "work"));
await ensureDirectory(data);
const config = await readFile(resolve(data, "settings.json"), "utf8").catch((error: NodeJS.ErrnoException) => {
  if (error.code === "ENOENT") return "{}";
  throw error;
});
const { settings, mobileLink } = JSON.parse(config);
if (settings?.multiTenantEnabled || mobileLink?.enabled) {
  throw new Error("现有配置启用了额外的网络监听。请使用原有启动方式管理多租户或设备互联，本机部署不会改写配置。");
}

if (process.argv.includes("--deploy")) {
  await ensureDirectory(resolve(data, "workspaces"));
  await ensureDirectory(resolve(data, "workspaces/myProject"));
  const directory = resolve(data, "ffmpeg", target);
  const mode = settings?.ffmpeg?.mode;
  const tools = await getToolStatus(directory, mode === "system" || mode === "download" ? mode : "auto");
  if (tools.ffmpeg.error || tools.ffprobe.error) {
    // 只在没有本地安装时下载，已有的残缺安装交给用户在应用中处理。
    const installed = await lstat(directory).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
    if (installed || mode === "system") {
      console.warn("现有 FFmpeg 或 FFprobe 不可用，已保留原配置，请在插件市场中处理。");
    } else {
      console.log("正在安装 FFmpeg 和 FFprobe");
      await installFfmpeg(directory, "npmmirror", new AbortController().signal, () => {});
    }
  }
}
