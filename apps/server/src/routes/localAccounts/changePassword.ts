import { Router } from "express";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";

const fields = { currentPassword: u.localAccounts.credentials.password, newPassword: u.localAccounts.credentials.password };

export default Router().post("/", validateFields(fields), async (req, res) => {
  await u.localAccounts.changePassword(req, req.body.newPassword);
  u.localAccounts.clearSessionCookie(req, res);
  res.json(success(null));
});
