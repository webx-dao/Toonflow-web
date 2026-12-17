import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";

const fields = { id: z.uuid(), newPassword: u.localAccounts.credentials.password };

export default Router().post("/", validateFields(fields), async (req, res) => {
  await u.localAccounts.changePassword(req, req.body.newPassword, req.body.id);
  res.json(success(null));
});
