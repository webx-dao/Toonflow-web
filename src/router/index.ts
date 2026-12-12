import { createRouter, createWebHashHistory } from "vue-router";
const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.query.section) return false;
    return { top: 0 };
  },
  routes: [
    {
      path: "/portal",
      component: () => import("@/pages/portal/layout.vue"),
      meta: { public: true },
      children: [
        {
          path: "",
          name: "portal",
          component: () => import("@/pages/portal/index.vue"),
          meta: { public: true, chrome: false, bodyClass: "reference-home", active: "home", title: "元镜 AI 创作实验室" },
        },
        {
          path: "engine",
          name: "portal-engine",
          component: () => import("@/pages/portal/engine.vue"),
          meta: { public: true, bodyClass: "inner-page engine-shell engine-pager-shell", active: "engine", title: "创作引擎｜元镜视界 AI 创作影擎" },
        },
        {
          path: "campus",
          name: "portal-campus",
          component: () => import("@/pages/portal/campus.vue"),
          meta: { public: true, bodyClass: "inner-page", active: "campus", title: "校园实验室｜元镜 AI 创作实验室" },
        },
        {
          path: "explore",
          name: "portal-explore",
          component: () => import("@/pages/portal/explore.vue"),
          meta: { public: true, bodyClass: "inner-page ip-support-page ip-lite-page", active: "explore", title: "创星工场｜元镜 AI 创作实验室" },
        },
        {
          path: "pricing",
          name: "portal-pricing",
          component: () => import("@/pages/portal/pricing.vue"),
          meta: { public: true, bodyClass: "inner-page", active: "pricing", title: "会员中心｜元镜 AI 创作实验室" },
        },
        {
          path: "works",
          name: "portal-works",
          component: () => import("@/pages/portal/works.vue"),
          meta: { public: true, bodyClass: "inner-page", active: "explore", title: "学生作品展示｜元镜 AI 创作实验室" },
        },
        {
          path: "play/:id",
          name: "portal-work",
          component: () => import("@/pages/portal/workPlayer.vue"),
          meta: { public: true, bodyClass: "inner-page work-player-shell", active: "explore", title: "作品播放｜元镜 AI 创作实验室" },
        },
        {
          path: "about",
          name: "portal-about",
          component: () => import("@/pages/portal/about.vue"),
          meta: { public: true, bodyClass: "inner-page", active: "home", title: "实验室简介｜元镜 AI 创作实验室" },
        },
        {
          path: "contact",
          name: "portal-contact",
          component: () => import("@/pages/portal/contact.vue"),
          meta: { public: true, bodyClass: "inner-page", active: "campus", title: "共建合作｜元镜 AI 创作实验室" },
        },
      ],
    },
    {
      path: "/login",
      name: "login",
      component: () => import("@/pages/login/index.vue"),
      meta: { public: true },
    },
    {
      path: "/",
      redirect: () => (localStorage.getItem("token") ? "/workbench" : "/portal"),
    },
    {
      path: "/workbench",
      component: () => import("@/pages/workbench/index.vue"),
      redirect: "/project",
      children: [
        {
          path: "/project",
          component: () => import("@/views/project/index.vue"),
        },
        {
          path: "/task",
          component: () => import("@/views/task/index.vue"),
        },
        {
          path: "/novel",
          component: () => import("@/views/novel/index.vue"),
        },
        {
          path: "/script",
          component: () => import("@/views/script/index.vue"),
        },
        {
          path: "/scriptAgent",
          component: () => import("@/views/scriptAgent/index.vue"),
        },
        {
          path: "/cornerScape",
          component: () => import("@/views/cornerScape/index.vue"),
        },
        {
          path: "/production",
          component: () => import("@/views/production/index.vue"),
        },
        {
          path: "/assets",
          component: () => import("@/views/assets/index.vue"),
        },
        {
          path: "/test",
          component: () => import("@/views/test/index.vue"),
        },
      ],
    },
    {
      path: "/:catchAll(.*)",
      name: "404",
      meta: {
        title: "404",
      },
      component: () => import("@/pages/error/404.vue"),
    },
  ],
});

router.beforeEach((to, from, next) => {
  if (to.meta.public) {
    next();
    return;
  }
  if (localStorage.getItem("token")) {
    next();
    return;
  }
  next({ name: "portal", replace: true });
});
export default router;
