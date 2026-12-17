import { localAccount, refreshLocalAccount, sessionIssue } from "@/stores/localAccount";
import { createRouter, createWebHashHistory } from "vue-router";
import { useHelloStore } from "@/stores/hello";
import { useWorkspaceStore } from "@/stores/workspace";
import { publicWeb } from "@/stores/multiTenant";
import { adminRoute } from "@/pages/multiTenant/router";
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      redirect: () => publicWeb.value ? "/home" : "/hello",
    },
    {
      path: "/hello",
      beforeEnter: async () => localAccount.value || publicWeb.value || await useHelloStore().load() ? { path: "/home", replace: true } : true,
      component: () => import("@/pages/hello/index.vue"),
    },
    {
      path: "/signIn",
      redirect: "/home",
    },
    {
      path: "/home",
      beforeEnter: async (_to, from) => {
        // 首次进入由启动流程验证，之后从工作区返回时会话可能已失效。
        if (!localAccount.value || !from.matched.length) return;
        try { await refreshLocalAccount(); }
        catch (error) {
          if (sessionIssue.value) return false;
          throw error;
        }
      },
      component: () => import("@/pages/home/index.vue"),
    },
    {
      path: "/canvas",
      redirect: "/workspace",
    },
    {
      path: "/workspace",
      beforeEnter: () => publicWeb.value && !useWorkspaceStore().project ? { path: "/home", replace: true } : true,
      component: () => import("@/pages/workspace/index.vue"),
    },
    adminRoute,
  ],
});
export default router;
