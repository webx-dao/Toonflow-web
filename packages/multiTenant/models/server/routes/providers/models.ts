import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "@toonflow/multi-tenant-scaffold/host/control";
import { validateFields } from "@toonflow/multi-tenant-scaffold/host/lib/middleware";
import { success } from "@toonflow/multi-tenant-scaffold/host/lib/responseFormat";
import { fetchProviderModels } from "@toonflow/multi-tenant-scaffold/host/utils/ai/models";
import { providerSchema } from "@toonflow/multi-tenant-scaffold/host/utils/ai/provider";
import { fetchMediaProviderModels } from "@toonflow/multi-tenant-scaffold/host/utils/media/provider";

const textInputSchema = z.strictObject({
  kind: z.literal("text"),
  apiUrl: z.url({ protocol: /^https?$/ }).refine(value => {
    const url = new URL(value);
    return !url.username && !url.password && !url.search && !url.hash;
  }, "请填写不含查询参数的 HTTP API 基础地址"),
  protocol: providerSchema.shape.protocol,
  apiKey: z.string().max(8192),
  headers: providerSchema.shape.headers,
});
const mediaInputSchema = z.strictObject({
  kind: z.literal("media"),
  source: z.string().min(1).max(2 * 1024 * 1024),
  config: z.record(z.string(), z.json()),
});
const inputSchema = z.discriminatedUnion("kind", [textInputSchema, mediaInputSchema]);
const fieldsShape = {
  kind: z.enum(["text", "media"]),
  apiUrl: z.string().max(4096).optional(),
  protocol: z.enum(["openai-completions", "openai-responses", "anthropic-messages"]).optional(),
  apiKey: z.string().max(8192).optional(),
  headers: z.record(z.string(), z.string()).optional(),
  source: z.string().max(2 * 1024 * 1024).optional(),
  config: z.record(z.string(), z.json()).optional(),
};

export default Router().post("/", validateFields(fieldsShape), async (req, res) => {
  requireAdmin(req);
  const input = inputSchema.parse(req.body);
  res.set("Cache-Control", "no-store");
  const controller = new AbortController();
  const abort = () => controller.abort();
  res.on("close", abort);
  try {
    if (input.kind === "text") {
      const models = await fetchProviderModels({ ...input, signal: controller.signal });
      res.json(success(models.map(({ id, label, contextWindow, maxOutputTokens }) => ({
        id, label, type: "text" as const,
        ...(contextWindow != null ? { contextWindow } : {}),
        ...(maxOutputTokens != null ? { maxOutputTokens } : {}),
      }))));
      return;
    }
    res.json(success(await fetchMediaProviderModels(input.source, input.config, controller.signal)));
  } finally { res.off("close", abort); }
});
