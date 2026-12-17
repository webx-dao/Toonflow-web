import { isLocalDeployment } from "@/utils/multiTenant/mode";
import { 元镜视界 } from "./toonflow";
import type { Channel } from "./types";

const channels = new Map<string, Channel>([["toonflow", new 元镜视界()]]);

export function getChannel(): Channel {
  if (isLocalDeployment()) throw Object.assign(new Error("本机部署已关闭云端服务"), { status: 410 });
  const source = channels.get(process.env.TOONFLOW_CHANNEL?.trim() || "toonflow");
  if (!source) throw Object.assign(new Error("渠道未配置，请检查 TOONFLOW_CHANNEL"), { status: 503 });
  return source;
}
