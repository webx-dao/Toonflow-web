import axios, { type AxiosInstance } from "axios";
import { ref, shallowRef } from "vue";
import http from "@/lib/http";

export type LocalAccount = {
  id: string;
  userName: string;
  email: string;
  admin: boolean;
  disabled: boolean;
  textUsed: number;
  textLimit: number;
  textUnknown: number;
  videoUsed: number;
  videoLimit: number;
  videoUnknown: number;
};

export const localAccount = shallowRef<LocalAccount | null>(null);
export const sessionIssue = ref<"expired" | "changed" | "role" | null>(null);
let pendingProfile: Promise<LocalAccount> | undefined;

export function assetUrl(path: string) {
  const query = new URLSearchParams({ path });
  if (localAccount.value) query.set("account", localAccount.value.id);
  return "/api/assets/read?" + query;
}

export function acceptLocalAccount(profile: LocalAccount) {
  const account = localAccount.value;
  if (!account || profile.id !== account.id) sessionIssue.value = "changed";
  else if (account.admin !== profile.admin) sessionIssue.value = "role";
  else {
    localAccount.value = profile;
    sessionIssue.value = null;
  }
}

export async function refreshLocalAccount() {
  const account = localAccount.value;
  if (!account) return;
  const request = pendingProfile ??= http<LocalAccount>({ method: "GET", url: "/api/localAccounts/profile" });
  try {
    const profile = await request;
    if (account !== localAccount.value) return;
    acceptLocalAccount(profile);
    if (sessionIssue.value) throw new Error("账号或权限已变更，请刷新页面");
  } catch (error) {
    if (account === localAccount.value && (error as { status?: number }).status === 401) sessionIssue.value = "expired";
    throw error;
  } finally {
    if (pendingProfile === request) pendingProfile = undefined;
  }
}

function checkSession() {
  if (!document.hidden) void refreshLocalAccount().catch(() => {
    // ACT: 网络中断不等同于退出登录，恢复连接后继续核对。
  });
}

export function observeLocalSession(client: AxiosInstance) {
  const request = client.interceptors.request.use(config => {
    const account = localAccount.value;
    if (!account) return config;
    const url = new URL(client.getUri(config), location.href);
    if (url.origin === location.origin && url.pathname.startsWith("/api/") && url.pathname !== "/api/localAccounts/profile") {
      config.headers.set("x-toonflow-local-account", account.id);
    }
    return config;
  });
  const interceptor = client.interceptors.response.use(undefined, error => {
    if (localAccount.value && !sessionIssue.value && axios.isAxiosError(error) && error.config
      && (error.response?.status === 401 || error.response?.status === 409 || (error.response?.status === 403 && localAccount.value.admin))) {
      const url = new URL(client.getUri(error.config), location.href);
      // 供应商也可能返回 401 或 403，由本人资料接口确认会话和权限变化。
      if (url.origin === location.origin && url.pathname.startsWith("/api/") && url.pathname !== "/api/localAccounts/profile") checkSession();
    }
    return Promise.reject(error);
  });
  return () => {
    client.interceptors.request.eject(request);
    client.interceptors.response.eject(interceptor);
  };
}

export function registerLocalSession() {
  const stop = observeLocalSession(axios);
  const timer = window.setInterval(checkSession, 60000);
  window.addEventListener("focus", checkSession);
  document.addEventListener("visibilitychange", checkSession);
  return () => {
    stop();
    window.clearInterval(timer);
    window.removeEventListener("focus", checkSession);
    document.removeEventListener("visibilitychange", checkSession);
  };
}
