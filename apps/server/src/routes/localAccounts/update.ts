import { Router } from "express";
import u from "@/utils";
import { success } from "@/lib/responseFormat";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";

const limit = z.number().int().nonnegative();
const fields = { id: z.uuid(), textLimit: limit.optional(), videoLimit: limit.optional(), admin: z.boolean().optional(), disabled: z.boolean().optional() };

export default Router().put("/", validateFields(fields), (req, res) => {
  const actor = u.localAccounts.admin();
  const { id, ...change } = z.strictObject(fields).refine(value => value.disabled !== undefined || value.admin !== undefined
    || value.textLimit !== undefined || value.videoLimit !== undefined).parse(req.body);
  if (id === actor.id && change.admin === false) {
    throw Object.assign(new Error("不能取消自己的超级管理员权限"), { status: 400 });
  }
  if (id === actor.id && change.disabled !== undefined) {
    throw Object.assign(new Error("不能停用自己的账号"), { status: 400 });
  }
  res.json(success(u.localAccounts.accounts().update(id, change)));
});
