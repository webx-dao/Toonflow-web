import { Router } from "express";
import u from "@/utils";
import { success } from "@/lib/responseFormat";

export default Router().get("/", (_req, res) => {
  u.localAccounts.admin();
  res.json(success(u.localAccounts.accounts().list()));
});
