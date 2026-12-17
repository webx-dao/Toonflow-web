import { createRouter, createWebHashHistory } from "vue-router";

function openStudio() {
  window.location.hash = "#/home";
  window.location.reload();
  return false;
}

export function openStudioLogin() {
  window.location.hash = "#/signIn";
  window.location.reload();
  return false;
}

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.query.section) return false;
    return { top: 0 };
  },
  routes: [
    { path: "/", redirect: { name: "portal" } },
    {
      path: "/portal",
      component: () => import("./layout.vue"),
      children: [
        {
          path: "",
          name: "portal",
          component: () => import("./index.vue"),
          meta: { chrome: false, bodyClass: "reference-home", active: "home", title: "元镜 AI 创作实验室" },
        },
        {
          path: "engine",
          name: "portal-engine",
          component: () => import("./engine.vue"),
          meta: { bodyClass: "inner-page engine-shell engine-pager-shell", active: "engine", title: "创作引擎｜元镜视界 AI 创作影擎" },
        },
        {
          path: "campus",
          name: "portal-campus",
          component: () => import("./campus.vue"),
          meta: { bodyClass: "inner-page", active: "campus", title: "校园实验室｜元镜 AI 创作实验室" },
        },
        {
          path: "explore",
          name: "portal-explore",
          component: () => import("./explore.vue"),
          meta: { bodyClass: "inner-page ip-support-page ip-lite-page", active: "explore", title: "创星工场｜元镜 AI 创作实验室" },
        },
        {
          path: "pricing",
          name: "portal-pricing",
          component: () => import("./pricing.vue"),
          meta: { bodyClass: "inner-page", active: "pricing", title: "会员中心｜元镜 AI 创作实验室" },
        },
        {
          path: "works",
          name: "portal-works",
          component: () => import("./works.vue"),
          meta: { bodyClass: "inner-page", active: "explore", title: "学生作品展示｜元镜 AI 创作实验室" },
        },
        {
          path: "play/:id",
          name: "portal-work",
          component: () => import("./workPlayer.vue"),
          meta: { bodyClass: "inner-page work-player-shell", active: "explore", title: "作品播放｜元镜 AI 创作实验室" },
        },
        {
          path: "about",
          name: "portal-about",
          component: () => import("./about.vue"),
          meta: { bodyClass: "inner-page", active: "home", title: "实验室简介｜元镜 AI 创作实验室" },
        },
        {
          path: "contact",
          name: "portal-contact",
          component: () => import("./contact.vue"),
          meta: { bodyClass: "inner-page", active: "campus", title: "共建合作｜元镜 AI 创作实验室" },
        },
      ],
    },
    // 这些入口由守卫切换到创作应用，门户自身不渲染视图。
    { path: "/login", name: "login", components: {}, beforeEnter: openStudio },
    { path: "/signIn", components: {}, beforeEnter: openStudioLogin },
    { path: "/home", components: {}, beforeEnter: openStudio },
    { path: "/workspace", components: {}, beforeEnter: openStudio },
  ],
});

export default router;
