import { Router } from "express";
import u from "@/utils";
import { success } from "@/lib/responseFormat";

export default Router().post("/", (req, res) => {
  u.localAccounts.logout(req, res);
  res.json(success(null));
});
