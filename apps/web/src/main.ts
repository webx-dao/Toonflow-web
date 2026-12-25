if (document.documentElement.dataset.boot === "portal") {
  const [{ createApp }, { default: router }, { default: portalRoot }, { actualPlatform }] = await Promise.all([
    import("vue"),
    import("@/pages/portal/router"),
    import("@/pages/portal/root.vue"),
    import("@/lib/platform"),
    import("@/pages/portal/layout.vue"),
    import("@/pages/portal/portalHome.vue"),
  ]);
  const app = createApp(portalRoot);
  app.use(router);
  await router.isReady();
  app.mount("#app");
  document.getElementById("boot")?.remove();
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
