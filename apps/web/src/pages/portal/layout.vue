<template>
  <div class="portal-root" :class="bodyClass">
    <PortalHeader v-if="showChrome" :active="activeNav" login-mode="route" />
    <router-view />
    <PortalFooter v-if="showChrome" unified />
    <div class="page-toast" :class="{ show: toastOn }">{{ toastText }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick, provide } from "vue";
import { useRoute } from "vue-router";

import PortalHeader from "./components/PortalHeader.vue";
import PortalFooter from "./components/PortalFooter.vue";
import { portalToastKey } from "./toast";

const route = useRoute();
const toastText = ref("");
const toastOn = ref(false);
let toastTimer = 0;

const bodyClass = computed(() => String(route.meta.bodyClass || "inner-page"));
const showChrome = computed(() => route.meta.chrome !== false);
const activeNav = computed(() => String(route.meta.active || "home"));

function showPageToast(message: string) {
  toastText.value = message;
  toastOn.value = true;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastOn.value = false;
  }, 2200);
}

provide(portalToastKey, showPageToast);

function ensureStyles() {
  const base = import.meta.env.BASE_URL || "./";
  ["styles.css", "pages.css", "open-design-skin.css"].forEach((file) => {
    const id = `portal-css-${file}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `${base}portal/${file}`;
    document.head.appendChild(link);
  });
  if (document.getElementById("portal-fonts")) return;
  const gstatic = document.createElement("link");
  gstatic.id = "portal-font-preconnect";
  gstatic.rel = "preconnect";
  gstatic.href = "https://fonts.gstatic.com";
  gstatic.crossOrigin = "anonymous";
  const font = document.createElement("link");
  font.id = "portal-fonts";
  font.rel = "stylesheet";
  font.media = "print";
  font.href =
    "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=Noto+Sans+SC:wght@400;700&display=swap";
  font.onload = () => {
    font.media = "all";
  };
  document.head.append(gstatic, font);
}

function scrollPage() {
  const section = route.query.section;
  if (typeof section === "string" && section) {
    document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  window.scrollTo(0, 0);
}

ensureStyles();
document.documentElement.style.scrollBehavior = "auto";

watch(
  () => route.fullPath,
  async () => {
    if (typeof route.meta.title === "string") document.title = route.meta.title;
    await nextTick();
    requestAnimationFrame(scrollPage);
  },
  { immediate: true },
);

onUnmounted(() => {
  window.clearTimeout(toastTimer);
  document.body.classList.remove("nav-menu-open");
  document.documentElement.style.scrollBehavior = "";
  document.querySelectorAll("[id^='portal-css-']").forEach((node) => node.remove());
  document.getElementById("portal-fonts")?.remove();
  document.getElementById("portal-font-preconnect")?.remove();
});
</script>

<style>
.portal-root {
  min-height: 100vh;
}

.portal-root .site-header,
.portal-root .main-nav {
  backdrop-filter: none;
}

.portal-root .engine-style-section,
.portal-root .ip-campus-works,
.portal-root .works-grid,
.portal-root .ref-plan {
  content-visibility: auto;
  contain-intrinsic-size: auto 640px;
}
</style>
