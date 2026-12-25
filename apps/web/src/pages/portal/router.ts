import { createRouter, createWebHashHistory } from "vue-router";

function openStudio() {
  window.location.hash = "#/home";
  return false;
}

export function openStudioLogin() {
  window.location.hash = "#/signIn";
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
    { path: "/", redirect: "/portal" },
    { path: "/portal/campus", redirect: "/portal" },
    { path: "/portal", component: () => import("./layout.vue") },
    { path: "/portal/:pathMatch(.*)*", component: () => import("./layout.vue") },
    { path: "/login", name: "login", components: {}, beforeEnter: openStudio },
    { path: "/signIn", components: {}, beforeEnter: openStudioLogin },
    { path: "/home", components: {}, beforeEnter: openStudio },
    { path: "/workspace", components: {}, beforeEnter: openStudio },
  ],
});

export default router;
