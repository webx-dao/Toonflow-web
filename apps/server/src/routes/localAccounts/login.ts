import { Router } from "express";
import u from "@/utils";
import { success } from "@/lib/responseFormat";
import { validateFields } from "@/lib/middleware";

export default Router().post("/", validateFields(u.localAccounts.credentials), async (req, res) => {
  res.json(success(await u.localAccounts.authenticate(req, res, false)));
});
