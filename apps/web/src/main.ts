const routePath = (location.hash || "#/").replace(/^#/, "").split("?")[0] || "/";
const studio = ["/home", "/workspace", "/canvas", "/hello", "/multiTenant", "/signIn"].some(
  (prefix) => routePath === prefix || routePath.startsWith(`${prefix}/`),
);

function dismissBoot() {
  document.getElementById("boot")?.remove();
}

if (!studio) {
  const [{ createApp }, { default: router }, { default: PortalRoot }] = await Promise.all([
    import("vue"),
    import("@/pages/portal/router"),
    import("@/pages/portal/root.vue"),
    import("@/pages/portal/layout.vue"),
    import("@/pages/portal/index.vue"),
  ]);
  const app = createApp(PortalRoot);
  app.use(router);
  await router.isReady();
  app.mount("#app");
  dismissBoot();
} else {
  await import("./studioMain");
}
