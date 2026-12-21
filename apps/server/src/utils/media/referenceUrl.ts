import { dirname } from "node:path";
import { open, stat } from "@toonflow/file";
import { createSecret } from "@toonflow/multi-tenant-scaffold";
import type { Request } from "express";
import { z } from "zod";
import conf from "@/utils/conf";
import { getAppOrigin } from "@/utils/mcp/control";
import { detectMimeType } from "@/utils/media/priceReference";
import { resolveWorkspacePath } from "@/utils/workspace/files";
import type { MediaReference } from "@toonflow/tools-scaffold/runtime";

// 上游生成服务在公网，取不到本机工作区文件；参考素材改由本服务的公网反代地址提供。
export const referenceBasePath = "/media/reference";
export const maxReferenceSize = 100 * 1024 * 1024;
const referencePurpose = "mediaReference";
const referenceTtl = 2 * 60 * 60 * 1000;

const referenceSchema = z.object({
  cwd: z.string().min(1).max(4096),
  path: z.string().min(1).max(4096),
  mimeType: z.string().min(1).max(128),
  expiresAt: z.number().finite(),
});
type SignedReference = z.infer<typeof referenceSchema>;

let cachedSecret: ReturnType<typeof createSecret> | undefined;
let rememberedOrigin: string | undefined;

function referenceSecret() {
  cachedSecret ??= createSecret(dirname(conf.path));
  return cachedSecret;
}

function normalizeOrigin(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return;
  try {
    const url = new URL(value.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) return;
    if (url.pathname !== "/") return;
    return url.origin;
  } catch { return; }
}

/** 记住页面同源的公网来源，未显式配置 publicOrigin 时也可以推断出素材地址。 */
export function rememberAppOrigin(req: Request) {
  if (!req.get("origin") && !req.get("referer")) return;
  let origin: string;
  try { origin = getAppOrigin(req); } catch { return; }
  const url = new URL(origin);
  if (url.protocol !== "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return;
  rememberedOrigin = origin;
}

export function publicOrigin(): string | undefined {
  return normalizeOrigin(process.env.TOONFLOW_PUBLIC_ORIGIN)
    ?? normalizeOrigin(conf.get("settings", {}).publicOrigin)
    ?? normalizeOrigin(rememberedOrigin);
}

export async function sealReference(value: SignedReference) {
  return referenceSecret().seal(value, referencePurpose);
}

export async function openReference(token: string): Promise<SignedReference> {
  let data: Record<string, unknown>;
  try { data = await referenceSecret().open(token, referencePurpose); }
  catch { throw Object.assign(new Error("参考素材地址无效"), { status: 404 }); }
  const parsed = referenceSchema.safeParse(data);
  if (!parsed.success || parsed.data.expiresAt < Date.now()) throw Object.assign(new Error("参考素材地址已过期"), { status: 404 });
  return parsed.data;
}

/** 把工作区里的参考文件换成带时效签名的公网 URL，原件不动，避免向上游提交 base64。 */
export async function readReferenceUrl(cwd: string, reference: MediaReference, mediaType: string, signal?: AbortSignal): Promise<Extract<MediaInput, { type: "url" }>> {
  signal?.throwIfAborted();
  const origin = publicOrigin();
  if (!origin) throw Object.assign(new Error("未配置可供上游下载的公网地址"), { status: 503 });
  const { path } = await resolveWorkspacePath(cwd, reference.path);
  const info = await stat(path);
  if (!info.isFile() || info.size > maxReferenceSize) throw Object.assign(new Error("参考媒体须为不超过 100 MB 的文件"), { status: 400 });
  const handle = await open(path, "r");
  let mimeType: string;
  try {
    const header = Buffer.alloc(16);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    mimeType = detectMimeType(header.subarray(0, bytesRead), reference.mimeType);
  } finally { await handle.close(); }
  if (!mimeType.startsWith(`${mediaType}/`)) throw Object.assign(new Error(`参考媒体类型须为 ${mediaType}`), { status: 400 });
  signal?.throwIfAborted();
  const token = await sealReference({ cwd, path: reference.path, mimeType, expiresAt: Date.now() + referenceTtl });
  return { type: "url", url: `${origin}${referenceBasePath}/${encodeURIComponent(token)}`, mimeType, name: reference.path };
}
