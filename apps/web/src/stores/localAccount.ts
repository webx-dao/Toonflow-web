import axios, { type AxiosInstance } from "axios";
import { ref, shallowRef, watch } from "vue";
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
export const registrationEnabled = ref(false);
export const sessionIssue = ref<"expired" | "changed" | "role" | null>(null);
let pendingProfile: Promise<LocalAccount> | undefined;
let sessionChannel: BroadcastChannel | undefined;

export function observeRegistration() {
  const source = new EventSource("/api/localAccounts/registrationEvents");
  source.onmessage = event => { registrationEnabled.value = event.data === "true"; };
  return () => source.close();
}

export function showLocalSignIn() {
  const home = window.location.hash;
  if (!/^#\/home(?:[/?]|$)/i.test(home)) return;
  window.history.replaceState(window.history.state, "", "#/signIn");
  return () => {
    if (window.location.hash === "#/signIn") window.history.replaceState(window.history.state, "", home);
  };
}

export function endLocalSession() {
  sessionChannel?.postMessage("logout");
  sessionIssue.value = "expired";
  window.location.reload();
}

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
  void refreshLocalAccount().catch(() => {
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
  const stopWatching = watch(sessionIssue, (issue, _, onCleanup) => {
    if (issue !== "expired") return;
    const restore = showLocalSignIn();
    if (restore) onCleanup(restore);
  }, { flush: "sync" });
  if (typeof BroadcastChannel !== "undefined") {
    sessionChannel = new BroadcastChannel("toonflow.localSession");
    sessionChannel.onmessage = checkSession;
  }
  const restorePage = (event: PageTransitionEvent) => {
    if (event.persisted) checkSession();
  };
  const checkWhenVisible = () => { if (!document.hidden) checkSession(); };
  const timer = window.setInterval(checkWhenVisible, 60000);
  window.addEventListener("pageshow", restorePage);
  window.addEventListener("focus", checkSession);
  document.addEventListener("visibilitychange", checkWhenVisible);
  return () => {
    stop();
    stopWatching();
    sessionChannel?.close();
    sessionChannel = undefined;
    window.clearInterval(timer);
    window.removeEventListener("pageshow", restorePage);
    window.removeEventListener("focus", checkSession);
    document.removeEventListener("visibilitychange", checkWhenVisible);
  };
}
