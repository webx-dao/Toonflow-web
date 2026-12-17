import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";

export default Router().put("/", validateFields({ enabled: z.boolean() }), (req, res) => {
  const { enabled } = req.body;
  u.localAccounts.setRegistrationEnabled(enabled);
  res.json(success({ enabled }));
});
