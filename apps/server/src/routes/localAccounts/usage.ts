import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";

const timestamp = z.string().regex(/^\d+$/).transform(Number).pipe(z.int().max(8640000000000000));
const fields = {
  accountId: z.uuid().optional(),
  start: timestamp.optional(),
  end: timestamp.optional(),
  providerId: z.string().min(1).max(512).optional(),
  modelId: z.string().min(1).max(512).optional(),
  kind: z.enum(["text", "image", "video", "audio"]).optional(),
  view: z.enum(["detail", "day", "model", "kind"]).default("detail"),
  page: z.string().regex(/^[1-9]\d{0,8}$/).transform(Number).default(1),
};

export default Router().get("/", validateFields(fields, "query"), (req, res) => {
  const actor = u.localAccounts.current();
  if (!actor) throw Object.assign(new Error("请先登录本机账号"), { status: 401 });
  const query = z.strictObject(fields).parse(req.query);
  if (query.start !== undefined && query.end !== undefined && query.start >= query.end) {
    throw Object.assign(new Error("结束时间必须晚于开始时间"), { status: 400 });
  }
  if (actor.admin || (query.accountId && query.accountId !== actor.id)) u.localAccounts.admin();
  const accountId = actor.admin ? query.accountId : actor.id;
  res.json(success(u.localAccounts.accounts().usage({ ...query, accountId })));
});
