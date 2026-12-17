import { AsyncLocalStorage } from "node:async_hooks";
import { createHash, randomUUID } from "node:crypto";
import { accounts, current } from "./index";

const active = new Map<string, number>();
const mediaContext = new AsyncLocalStorage<{ tokens?: number }>();

// ACT: 供应商在请求结束后才给出实际用量。有上限时同一账号同类请求串行准入，已提交的最后一次可能超额。
function begin(id: string, kind: "text" | "media") {
  const user = accounts().get(id);
  if (user.disabled) throw Object.assign(new Error("账号已停用"), { status: 403 });
  const limit = kind === "text" ? user.textLimit : user.videoLimit;
  const used = kind === "text" ? user.textUsed : user.videoUsed;
  const key = id + ":" + kind;
  const count = active.get(key) ?? 0;
  if (limit && used >= limit) throw Object.assign(new Error(kind === "text" ? "文字 token 额度已用完" : "媒体 token 额度已用完"), { status: 402 });
  if (limit && count) throw Object.assign(new Error("请等待上一笔同类请求结算后再试"), { status: 429 });
  active.set(key, count + 1);
  return () => {
    const left = (active.get(key) ?? 1) - 1;
    if (left) active.set(key, left);
    else active.delete(key);
  };
}

export function beginText(providerId: string, modelId: string) {
  const user = current();
  if (!user) return;
  const release = begin(user.id, "text");
  return { release, record: (tokens?: number) => accounts().recordText(user.id, providerId, modelId, tokens) };
}

function count(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

export function observeMediaUsage(value: unknown) {
  const context = mediaContext.getStore();
  if (!context) return;
  // 部分供应商先读取文本再自行解析 JSON，避免重复解析没有用量字段的大段媒体内容。
  if (typeof value === "string") {
    if (!/^\s*\{/.test(value) || !/"(?:usage|usageMetadata|usage_metadata|total_tokens|totalTokens|totalTokenCount|total_token_count|input_tokens|prompt_tokens|inputTokens)"\s*:/.test(value)) return;
    try { value = JSON.parse(value); }
    catch { return; }
  }
  if (!value || typeof value !== "object") return;
  const root = value as Record<string, unknown>;
  for (const part of [root, root.data, root.task, root.result, root.output]) {
    if (!part || typeof part !== "object") continue;
    const data = part as Record<string, unknown>;
    const usage = (data.usage ?? data.usage_metadata ?? data.usageMetadata ?? data) as Record<string, unknown>;
    const input = count(usage.input_tokens ?? usage.prompt_tokens ?? usage.inputTokens ?? usage.promptTokenCount);
    const output = count(usage.output_tokens ?? usage.completion_tokens ?? usage.outputTokens ?? usage.candidatesTokenCount);
    const tokens = count(usage.total_tokens ?? usage.totalTokens ?? usage.totalTokenCount ?? usage.total_token_count)
      ?? (input !== undefined && output !== undefined ? count(input + output) : undefined);
    if (tokens !== undefined) { context.tokens = tokens; return; }
  }
}

export async function meterMedia<T extends unknown[]>(
  cwd: string,
  taskId: string | undefined,
  source: { kind: "image" | "video" | "audio"; providerId: string; modelId: string },
  execute: () => Promise<T>,
  resume = false,
) {
  const user = current();
  if (!user) return execute();
  const db = accounts();
  const task = taskId ? createHash("sha256").update(JSON.stringify([cwd, taskId])).digest("hex") : randomUUID();
  const existing = db.mediaUsage(task);
  // 只恢复本机已登记且未结算的请求，旧任务和已结算任务刷新下载地址时不重复计量。
  if (resume && (!existing || existing.settled)) return execute();
  if (existing?.settled) throw Object.assign(new Error("媒体任务已结算，请使用新的任务 ID"), { status: 409 });
  const id = existing?.account ?? user.id;
  const release = resume ? undefined : begin(id, "media");
  const context: { tokens?: number } = {};
  try {
    db.startMedia(task, id);
    const result = await mediaContext.run(context, async () => {
      const assets = await execute();
      observeMediaUsage(assets);
      return assets;
    });
    if (Array.isArray(result) && result.length) db.finishMedia(task, source, context.tokens);
    return result;
  } finally { release?.(); }
}
