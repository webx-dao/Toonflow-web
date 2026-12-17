import { Router } from "express";
import u from "@/utils";

export default Router().get("/", (req, res) => {
  const enabled = u.localAccounts.registrationEnabled(req);
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" });
  res.flushHeaders();
  const send = (value: boolean) => {
    if (!res.destroyed && !res.writableEnded) res.write(`data: ${value}\n\n`);
  };
  send(enabled);
  const unsubscribe = u.localAccounts.onRegistrationChange(send);
  const heartbeat = setInterval(() => {
    if (!res.destroyed && !res.writableNeedDrain) res.write(": keepalive\n\n");
  }, 20000);
  const close = () => {
    clearInterval(heartbeat);
    unsubscribe();
    req.socket.off("close", close);
    res.off("close", close);
  };
  req.socket.once("close", close);
  res.once("close", close);
});
