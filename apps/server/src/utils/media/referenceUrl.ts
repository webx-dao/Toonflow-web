import { open, stat } from "@toonflow/file";
import { createSecret } from "@toonflow/multi-tenant-scaffold";
import type { MediaReference } from "@toonflow/tools-scaffold/runtime";
import type { Request } from "express";
import { z } from "zod";
import conf from "@/utils/conf";
import { getAppOrigin } from "@/utils/mcp/control";
import { detectMimeType } from "@/utils/media/priceReference";
import { dataDirectory } from "@/utils/multiTenant/control";
import { resolveWorkspacePath } from "@/utils/workspace/files";

// 云端生成服务读不到本机工作区路径，参考素材只能给公网 URL。这个路由刻意不放在 /api 下：
// 多租户入口会对 /api 做身份与同站校验，而上游下载素材时没有会话 Cookie。
export const referenceRoute = "/media/reference";
const purpose = "mediaReference";
// 视频任务异步轮询最长 60 分钟，签名地址留出余量；期间本机服务与反代不能重启。
const lifetime = 2 * 60 * 60 * 1000;
const maxMediaSize = 100 * 1024 * 1024;

const secret = createSecret(dataDirectory);
let inferredOrigin: string | undefined;

function originOf(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) return undefined;
    if (url.pathname !== "/") return undefined;
    return url.origin;
  } catch { return undefined; }
}

/** 记住页面实际使用的公网来源；异步生成任务脱离请求对象后仍要能构造取件地址。 */
export function rememberAppOrigin(req: Request) {
  if (!req.get("origin") && !req.get("referer")) return;
  let origin: string;
  try { origin = getAppOrigin(req); }
  catch { return; }
  const url = new URL(origin);
  // 本机地址云端取不到，不作数；只有页面与反代同主机时 getAppOrigin 才会返回它。
  if (url.protocol !== "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return;
  inferredOrigin = origin;
}

/** 供云端下载参考素材的公网根地址；未配置且未推断到时返回 undefined，宿主回退到 base64。 */
export function publicOrigin() {
  return originOf(process.env.TOONFLOW_PUBLIC_ORIGIN)
    ?? originOf(conf.get("settings", {}).publicOrigin)
    ?? originOf(inferredOrigin);
}

const payloadSchema = z.object({
  cwd: z.string().min(1).max(4096),
  path: z.string().min(1).max(4096),
  mimeType: z.string().min(1).max(128),
  expiresAt: z.number().finite(),
});
export type ReferencePayload = z.infer<typeof payloadSchema>;

export async function sealReference(payload: ReferencePayload) {
  return secret.seal(payload, purpose);
}

export async function openReference(token: string): Promise<ReferencePayload> {
  let data: Record<string, unknown>;
  try { data = await secret.open(token, purpose); }
  catch { throw Object.assign(new Error("参考素材地址无效"), { status: 404 }); }
  const parsed = payloadSchema.safeParse(data);
  if (!parsed.success || parsed.data.expiresAt < Date.now()) throw Object.assign(new Error("参考素材地址已过期"), { status: 404 });
  return parsed.data;
}

/** 与 readReference 相同的存在性、大小和类型校验，但只读文件头，不把整份素材读进内存。 */
export async function readReferenceUrl(cwd: string, reference: MediaReference, mediaType: string, signal?: AbortSignal): Promise<Extract<MediaInput, { type: "url" }>> {
  signal?.throwIfAborted();
  const origin = publicOrigin();
  if (!origin) throw Object.assign(new Error("未配置可供上游下载的公网地址"), { status: 503 });
  const { path } = await resolveWorkspacePath(cwd, reference.path);
  const info = await stat(path);
  if (!info.isFile() || info.size > maxMediaSize) throw Object.assign(new Error("参考媒体须为不超过 100 MB 的文件"), { status: 400 });
  const file = await open(path, "r");
  let mimeType: string;
  try {
    const buffer = Buffer.alloc(16);
    const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
    mimeType = detectMimeType(buffer.subarray(0, bytesRead), reference.mimeType);
  } finally { await file.close(); }
  if (!mimeType.startsWith(`${mediaType}/`)) throw Object.assign(new Error(`参考媒体类型须为 ${mediaType}`), { status: 400 });
  signal?.throwIfAborted();
  const token = await sealReference({ cwd, path: reference.path, mimeType, expiresAt: Date.now() + lifetime });
  return { type: "url", url: `${origin}${referenceRoute}/${encodeURIComponent(token)}`, mimeType, name: reference.path };
}
