<template>
  <div ref="rootRef" :class="['portal-root', routeMeta.bodyClass]">
    <portalHeader
      v-if="!isHome && !lab.workspaceOpen"
      :active="routeMeta.activeNav"
      :showAnnouncements="['portal-engine', 'portal-explore', 'portal-pricing'].includes(route.name)"
      :onNavigate="handleNavigate"
      :onLogin="() => lab.onAction('login')"
    />

    <workspaceView v-if="lab.workspaceOpen" :lab="lab" :showToast="showToast" />

    <template v-else>
      <portalHome
        v-if="route.name === 'portal' || route.name === 'portal-campus'"
        :onNavigate="handleNavigate"
        :onAction="lab.onAction"
      />
      <enginePage
        v-else-if="route.name === 'portal-engine'"
        :onNavigate="handleNavigate"
        :onAction="lab.onAction"
        :showToast="showToast"
      />
      <explorePage
        v-else-if="route.name === 'portal-explore'"
        :onNavigate="handleNavigate"
        :onAction="lab.onAction"
        :showToast="showToast"
      />
      <privateDeploymentPage
        v-else-if="route.name === 'portal-pricing' && ['private', 'api'].includes(route.query.category)"
        :onNavigate="handleNavigate"
      />
      <pricingPage
        v-else-if="route.name === 'portal-pricing'"
        :onNavigate="handleNavigate"
        :onAction="lab.onAction"
      />
      <worksPage
        v-else-if="route.name === 'portal-works'"
        :showToast="showToast"
      />
      <workPlayerPage
        v-else-if="route.name === 'portal-work'"
        :workId="route.params.id || 'stone-bay'"
        :onNavigate="handleNavigate"
        :showToast="showToast"
      />
      <aboutPage
        v-else-if="route.name === 'portal-about'"
        :onNavigate="handleNavigate"
        :onAction="lab.onAction"
      />
      <contactPage
        v-else-if="route.name === 'portal-contact'"
        :enterprise="['enterprise', 'api', 'private-deployment', 'enterprise-membership'].includes(route.query.intent)"
        :pricingCategory="route.query.intent === 'private-deployment' ? 'private' : route.query.intent === 'api' ? 'api' : route.query.intent === 'enterprise-membership' ? 'enterprise' : undefined"
        :showToast="showToast"
      />

      <portalFooter v-if="!isHome" unified :onNavigate="handleNavigate" />
    </template>

    <labModals :lab="lab" />
    <signIn
      v-if="lab.modals.auth"
      overlay
      :startRegister="lab.authMode === 'register'"
      @close="lab.closeModal('auth')"
    />

    <div :class="['toast', { show: toastOpen }]">{{ toastMsg }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from "vue";
import type { PortalRouteName } from "./portalTypes";
import { useHashRoute } from "./hooks/useHashRoute";
import { useLabState } from "./hooks/useLabState";
import portalHeader from "./components/portalHeader.vue";
import portalFooter from "./components/portalFooter.vue";

const labModals = defineAsyncComponent(() => import("./components/labModals.vue"));
const signIn = defineAsyncComponent(() => import("@/pages/signIn/index.vue"));
const workspaceView = defineAsyncComponent(() => import("./components/workspaceView.vue"));
const portalHome = defineAsyncComponent(() => import("./portalHome.vue"));
const enginePage = defineAsyncComponent(() => import("./enginePage.vue"));
const explorePage = defineAsyncComponent(() => import("./explorePage.vue"));
const pricingPage = defineAsyncComponent(() => import("./pricingPage.vue"));
const privateDeploymentPage = defineAsyncComponent(() => import("./privateDeploymentPage.vue"));
const worksPage = defineAsyncComponent(() => import("./worksPage.vue"));
const workPlayerPage = defineAsyncComponent(() => import("./workPlayerPage.vue"));
const aboutPage = defineAsyncComponent(() => import("./aboutPage.vue"));
const contactPage = defineAsyncComponent(() => import("./contactPage.vue"));

const { route, navigate } = useHashRoute();
const toastMsg = ref("");
const toastOpen = ref(false);
let toastTimer: number | null = null;

const showToast = (msg: string) => {
  toastMsg.value = msg;
  toastOpen.value = true;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastOpen.value = false;
  }, 2400);
};

const rootRef = ref<HTMLElement | null>(null);
let motionObserver: IntersectionObserver | null = null;
let rootObserver: MutationObserver | null = null;

const setMotionActive = (el: Element, active: boolean) => {
  el.classList.toggle("motion-paused", !active);
  el.querySelectorAll("svg").forEach((svg) => {
    try {
      if (active) svg.unpauseAnimations();
      else svg.pauseAnimations();
    } catch {
      /* SVG 动画接口不可用时只靠 CSS 暂停 */
    }
  });
};

const bindOffscreenMotion = () => {
  motionObserver?.disconnect();
  const root = rootRef.value;
  if (!root) return;
  motionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) setMotionActive(entry.target, entry.isIntersecting);
    },
    { rootMargin: "120px 0px" },
  );
  root.querySelectorAll("section, .home-s3-workflow").forEach((el) => motionObserver?.observe(el));
};

onMounted(() => {
  bindOffscreenMotion();
  if (!rootRef.value) return;
  rootObserver = new MutationObserver(() => {
    void nextTick(bindOffscreenMotion);
  });
  rootObserver.observe(rootRef.value, { childList: true });
});

onBeforeUnmount(() => {
  if (toastTimer) window.clearTimeout(toastTimer);
  motionObserver?.disconnect();
  rootObserver?.disconnect();
});

const lab = useLabState(showToast);

watch(
  () => [route.value.query.auth, route.value.query.plan],
  ([auth, plan]) => {
    if (auth === "register") {
      lab.onAction("register");
    } else if (auth === "login") {
      lab.onAction("login");
    } else if (plan) {
      lab.onAction("buy", plan);
    }
  },
  { immediate: true },
);

const handleNavigate = (
  name: PortalRouteName,
  params?: Record<string, string>,
  query?: Record<string, string>,
) => {
  lab.setWorkspaceOpen(false);
  navigate(name, params, query);
};

const routeMeta = computed(() => {
  switch (route.value.name) {
    case "portal":
      return { bodyClass: "reference-home", activeNav: "home" as const };
    case "portal-engine":
      return { bodyClass: "inner-page engine-shell engine-pager-shell", activeNav: "engine" as const };
    case "portal-campus":
      return { bodyClass: "reference-home", activeNav: "home" as const };
    case "portal-explore":
      return { bodyClass: "inner-page ip-support-page ip-lite-page", activeNav: "explore" as const };
    case "portal-pricing":
      return { bodyClass: "inner-page", activeNav: "pricing" as const };
    case "portal-works":
      return { bodyClass: "inner-page", activeNav: "explore" as const };
    case "portal-work":
      return { bodyClass: "inner-page work-player-shell", activeNav: "explore" as const };
    case "portal-about":
      return { bodyClass: "inner-page", activeNav: "home" as const };
    case "portal-contact":
      return {
        bodyClass: "inner-page",
        activeNav: ["api", "private-deployment", "enterprise-membership"].includes(route.value.query.intent) ? "pricing" as const : "home" as const,
      };
    default:
      return { bodyClass: "inner-page", activeNav: "home" as const };
  }
});

const isHome = computed(() => route.value.name === "portal" || route.value.name === "portal-campus");

watchEffect(() => {
  const titles: Record<string, string> = {
    portal: "元镜 AI 创作实验室",
    "portal-engine": "创作引擎｜META-MIRROR 创作影擎",
    "portal-campus": "元镜 AI 创作实验室",
    "portal-explore": "创星工场｜元镜 AI 创作实验室",
    "portal-pricing": "定价与购买｜元镜 AI 创作实验室",
    "portal-works": "学生作品展示｜元镜 AI 创作实验室",
    "portal-work": "作品播放｜元镜 AI 创作实验室",
    "portal-about": "实验室简介｜元镜 AI 创作实验室",
    "portal-contact": "共建合作｜元镜 AI 创作实验室",
  };
  document.title = route.value.name === "portal-pricing" && ["private", "api"].includes(route.value.query.category)
    ? "私有化部署｜元镜 AI 创作实验室"
    : titles[route.value.name] || "元镜视界";
});
</script>
