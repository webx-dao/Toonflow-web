const routePath = (location.hash || "#/").replace(/^#/, "").split("?")[0] || "/";
const studioPrefixes = ["/home", "/workspace", "/canvas", "/hello", "/multiTenant", "/signIn"];
const studio = studioPrefixes.some((prefix) => routePath === prefix || routePath.startsWith(`${prefix}/`));
const adminEntry = /^\/[a-f0-9]{32}\/?$/.test(location.pathname);

function dismissBoot() {
  document.getElementById("boot")?.remove();
}

if (!studio && !adminEntry) {
  const [{ createApp }, { default: router }, { default: portalRoot }, { actualPlatform }] = await Promise.all([
    import("vue"),
    import("@/pages/portal/router"),
    import("@/pages/portal/root.vue"),
    import("@/lib/platform"),
    import("@/pages/portal/layout.vue"),
    import("@/pages/portal/index.vue"),
  ]);
  const app = createApp(portalRoot);
  app.use(router);
  await router.isReady();
  app.mount("#app");
  dismissBoot();
  if (actualPlatform.isDesktop) {
    await fetch("/api/desktop/ready", {
      method: "POST",
      headers: { "x-toonflow-desktop": "1", "Content-Type": "application/json" },
      body: JSON.stringify({ failed: false }),
    }).catch((error) => console.error("显示启动错误页失败：", error));
  }
} else {
  await import("./studioMain");
}
