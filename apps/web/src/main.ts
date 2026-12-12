const routePath = (location.hash || "#/").replace(/^#/, "").split("?")[0] || "/";
const studio = ["/home", "/workspace", "/canvas", "/hello", "/multiTenant", "/signIn"].some(
  (prefix) => routePath === prefix || routePath.startsWith(`${prefix}/`),
);

if (!studio) {
  const { createApp } = await import("vue");
  const { default: router } = await import("@/pages/portal/router");
  const { default: PortalRoot } = await import("@/pages/portal/root.vue");
  createApp(PortalRoot).use(router).mount("#app");
} else {
  await import("./studioMain");
}
