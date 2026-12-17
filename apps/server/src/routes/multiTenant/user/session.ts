import { Router } from "express";
import u from "@/utils";
import { success } from "@/lib/responseFormat";

export default Router().get("/", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (u.localAccounts.enabled()) {
    u.mcpControl.assertAppRequest(req);
    return res.json(success({
      enabled: false, publicWeb: false, host: false, registrationEnabled: u.localAccounts.registrationEnabled(req),
      localAccount: u.localAccounts.current() ?? null,
    }));
  }
  res.json(success(await u.multiTenant.userSession(req)));
});
