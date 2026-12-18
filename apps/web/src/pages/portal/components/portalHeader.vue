<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled, 'nav-open': menuOpen }">
    <router-link class="brand" :to="{ name: 'portal' }" aria-label="元镜 AI 创作实验室首页" @click="closeMenu">
      <span class="brand-mark"><i></i><i></i></span>
      <span>元镜 <b>AI 创作实验室</b></span>
    </router-link>
    <nav ref="navEl" class="main-nav" :class="{ open: menuOpen }" aria-label="主导航">
      <router-link
        v-for="item in portalNav"
        :key="item.key"
        :to="{ name: item.name }"
        :class="{ active: active === item.key }"
        @click="closeMenu"
      >
        {{ item.label }}
      </router-link>
    </nav>
    <div class="header-actions">
      <button class="text-button" type="button" @click="openStudioLogin">登录</button>
      <template v-if="loginMode === 'route'">
        <router-link class="primary-button compact" :to="{ name: 'login' }">注册 <span>↗</span></router-link>
      </template>
      <button v-else class="primary-button compact" type="button" @click="emit('register')">注册 <span>↗</span></button>
    </div>
    <button
      class="menu-button"
      type="button"
      :aria-label="menuOpen ? '关闭导航' : '打开导航'"
      :aria-expanded="menuOpen"
      @click.stop="menuOpen = !menuOpen"
    >
      ☰
    </button>
  </header>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from "vue";

import { portalNav, type PortalNavKey } from "../nav";
import { openStudioLogin } from "../router";

defineProps<{
  active: PortalNavKey | string;
  loginMode?: "route" | "modal";
}>();

const emit = defineEmits<{ register: [] }>();

const menuOpen = ref(false);
const scrolled = ref(false);
const navEl = ref<HTMLElement | null>(null);

function closeMenu() {
  menuOpen.value = false;
}

function onScroll() {
  scrolled.value = window.scrollY > 12;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") closeMenu();
}

function onPointerDown(event: MouseEvent) {
  if (!menuOpen.value) return;
  const header = navEl.value?.closest(".site-header");
  if (header?.contains(event.target as Node)) return;
  closeMenu();
}

function onResize() {
  if (window.innerWidth > 1050) closeMenu();
}

watch(menuOpen, (open) => {
  document.body.classList.toggle("nav-menu-open", open);
});

onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("resize", onResize);
  document.addEventListener("click", onPointerDown);
});

onUnmounted(() => {
  document.body.classList.remove("nav-menu-open");
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("resize", onResize);
  document.removeEventListener("click", onPointerDown);
});
</script>

<style scoped>
.header-actions .text-button {
  border: 0;
  font: inherit;
  cursor: pointer;
}
</style>
