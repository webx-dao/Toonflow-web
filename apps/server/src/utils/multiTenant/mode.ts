import { getRuntimePlatform } from "@/lib/platform";
import conf from "@/utils/conf";

export const creationPort = 10888;

export function isEnabled() { return conf.get("settings", {}).multiTenantEnabled === true; }

// 独立服务默认使用本机账号。已启用多租户的实例继续走原有租户鉴权。
export function isLocalDeployment() { return getRuntimePlatform().server && !isEnabled(); }
