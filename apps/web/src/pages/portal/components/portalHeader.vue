<template>
  <div class="portal-header-stack">
  <header :class="['site-header', { 'is-scrolled': scrolled, 'nav-open': menuOpen }]">
    <a
      class="brand"
      :href="buildRouteHash('portal')"
      aria-label="元镜 AI 创作实验室首页"
      @click.prevent="handleNavClick('portal', onNavigate)"
    >
      <span class="brand-mark">
        <i />
        <i />
      </span>
      <span>
        元镜 <b>AI 创作实验室</b>
      </span>
    </a>

    <nav ref="navRef" :class="['main-nav', { open: menuOpen }]" aria-label="主导航">
      <a
        v-for="item in NAV_ITEMS"
        :key="item.key"
        :href="buildRouteHash(item.name)"
        :class="{ active: active === item.key }"
        :aria-current="active === item.key ? 'page' : undefined"
        @click.prevent="handleNavClick(item.name, onNavigate)"
      >
        {{ item.label }}
        <span v-if="item.hot" class="nav-hot-badge" aria-label="热门">HOT</span>
      </a>
        <div ref="pricingRef" class="pricing-nav" @focusout="onPricingFocusOut">
          <button
            ref="pricingTrigger"
            type="button"
            class="pricing-nav-trigger"
            :class="{ active: active === 'pricing' }"
            :aria-expanded="pricingOpen"
            aria-controls="pricing-subnav"
            @click="pricingOpen = !pricingOpen"
          >
            定价与购买
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <div v-if="pricingOpen" id="pricing-subnav" class="pricing-subnav">
            <a
              v-for="category in (['private', 'enterprise'] as const)"
              :key="category"
              :href="buildRouteHash('portal-pricing', undefined, { category })"
              @click.prevent="openPricingCategory(category)"
            >{{ category === 'private' ? '私有化部署' : '企业会员' }}</a>
          </div>
        </div>
    </nav>

    <div class="header-actions">
      <button
        class="portal-login-button"
        type="button"
        @click="
          menuOpen = false;
          pricingOpen = false;
          onLogin();
        "
      >
        登录
      </button>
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
  <portalAnnouncement v-if="showAnnouncements" :onNavigate="onNavigate" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { PortalRouteName } from '../portalTypes';
import { buildRouteHash } from '../hooks/useHashRoute';
import portalAnnouncement from './portalAnnouncement.vue';

type NavKey = 'home' | 'engine' | 'explore' | 'pricing';

const props = defineProps<{
  active: NavKey;
  showAnnouncements?: boolean;
  onNavigate: (name: PortalRouteName, params?: Record<string, string>, query?: Record<string, string>) => void;
  onLogin: () => void;
}>();

const NAV_ITEMS: Array<{ name: PortalRouteName; key: NavKey; label: string; hot?: boolean }> = [
  { name: 'portal', key: 'home', label: '校园实验室' },
  { name: 'portal-engine', key: 'engine', label: '创作引擎', hot: true },
  { name: 'portal-explore', key: 'explore', label: '创星工场' },
];

const menuOpen = ref(false);
const pricingOpen = ref(false);
const pricingRef = ref<HTMLElement | null>(null);
const pricingTrigger = ref<HTMLButtonElement | null>(null);
const scrolled = ref(false);
const navRef = ref<HTMLElement | null>(null);

watch(menuOpen, (open) => {
  document.body.classList.toggle('nav-menu-open', open);
});

const onScroll = () => {
  scrolled.value = window.scrollY > 12;
};

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') return;
  if (pricingOpen.value) {
    pricingOpen.value = false;
    pricingTrigger.value?.focus();
  } else {
    menuOpen.value = false;
  }
};

const onResize = () => {
  if (window.innerWidth > 850) {
    menuOpen.value = false;
    pricingOpen.value = false;
  }
};

const onClickOutside = (e: MouseEvent) => {
  if (!pricingRef.value?.contains(e.target as Node)) pricingOpen.value = false;
  if (!menuOpen.value) return;
  const header = navRef.value?.closest('.site-header');
  if (header && !header.contains(e.target as Node)) {
    menuOpen.value = false;
  }
};

onMounted(() => {
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);
  document.addEventListener('click', onClickOutside);
});

onBeforeUnmount(() => {
  document.body.classList.remove('nav-menu-open');
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('resize', onResize);
  document.removeEventListener('click', onClickOutside);
});

const handleNavClick = (name: PortalRouteName, navigate: (name: PortalRouteName) => void) => {
  menuOpen.value = false;
  pricingOpen.value = false;
  navigate(name);
};

const openPricingCategory = (category: 'private' | 'enterprise') => {
  pricingOpen.value = false;
  menuOpen.value = false;
  props.onNavigate('portal-pricing', undefined, { category });
};

const onPricingFocusOut = (event: FocusEvent) => {
  if (!pricingRef.value?.contains(event.relatedTarget as Node | null)) pricingOpen.value = false;
};
</script>
