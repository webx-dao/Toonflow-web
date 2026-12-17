import type { IncomingMessage } from "node:http";

export const trustedProxyHosts = ["toon.cdcdx.com"];

export function isLocalClient(req: IncomingMessage) {
  // 监听所有网卡时，只有直接来自回环连接的本机地址可以注册和使用本机能力。
  return ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? "")
    && /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/i.test(req.headers.host ?? "")
    && req.headers["x-toonflow-local-client"] !== "0"
    && !req.headers.forwarded && !req.headers["x-forwarded-for"] && !req.headers["x-real-ip"];
}

export function trustedProxyOrigin(req: IncomingMessage) {
  const host = req.headers.host?.toLowerCase().replace(/:443$/, "");
  return host && trustedProxyHosts.includes(host) ? `https://${host}` : undefined;
}
