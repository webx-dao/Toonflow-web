import { Router } from "express";
import { success } from "@/lib/responseFormat";
import u from "@/utils";

export default Router().get("/", async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(success(await u.mediaGeneration.listMediaModels()));
});
