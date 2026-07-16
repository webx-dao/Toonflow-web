<template>
  <titleBar v-if="isElectron" />
  <t-config-provider :global-config="globalConfig">
    <!-- 仅在访问门户后挂载 iframe；登录态刷新不再拉 59MB 门户资源 -->
    <iframe
      v-if="portalMounted"
      v-show="isPortalRoute"
      class="portalFrame"
      src="./portal/online.html"
      title="元镜实验室"
    />
    <router-view v-slot="{ Component, route }" v-show="!isPortalRoute">
      <component :is="Component" :key="route.matched[0]?.path || route.path" />
    </router-view>
  </t-config-provider>
</template>

<script setup lang="ts">
import settingStore from "@/stores/setting";
import merge from "lodash-es/merge";
import zhConfig from "tdesign-vue-next/es/locale/zh_CN";
import enConfig from "tdesign-vue-next/es/locale/en_US";
import { cachedLocale } from "@/locales";
import { initTheme } from "@/utils/theme";
import { type GlobalConfigProvider } from "tdesign-vue-next";
const { baseUrl, isElectron } = storeToRefs(settingStore());

const route = useRoute();
const isPortalRoute = computed(() => route.name === "portal");
const portalMounted = ref(false);
watch(
  isPortalRoute,
  (active) => {
    if (active) portalMounted.value = true;
  },
  { immediate: true },
);

watch(
  () => isElectron.value,
  (newVal) => {
    if (newVal) {
      document.body.classList.add("is-electron");
    } else {
      document.body.classList.remove("is-electron");
    }
  },
  { immediate: true },
);

onBeforeMount(() => {
  document.addEventListener("keydown", function (event) {
    if (event.key === "F8") {
      event.preventDefault();
      debugger;
    }
  });
});

onMounted(() => {
  getPort();
  setupMdEditorLazy();
});

async function handleLinkClick(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();

  const target = event.currentTarget as HTMLAnchorElement | null;
  const url = target?.getAttribute("data-link") || target?.getAttribute("href");
  if (!url) return false;

  if (isElectron.value) {
    await fetch(`toonflow://openurlwithbrowser?url=${encodeURIComponent(url)}`);
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return false;
}

onMounted(() => {
  (window as any).handleLinkClick = handleLinkClick;
});

async function getPort() {
  await nextTick();
  try {
    const res = await fetch("toonflow://getAppUrl");
    const data = await res.json();
    if (data?.url) {
      baseUrl.value = data.url;
      isElectron.value = true;
    }
  } catch {
    /* 浏览器环境忽略 */
  }

}

function setupMdEditorLazy() {
  const run = () => {
    void import("md-editor-v3").then(({ config }) => {
      void import("md-editor-v3/lib/style.css");
      config({
        markdownItConfig(md) {
          const defaultRender =
            md.renderer.rules.link_open ||
            function (tokens, idx, options, env, self) {
              return self.renderToken(tokens, idx, options);
            };
          md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
            const token = tokens[idx];
            const href = token.attrGet("href");
            if (href) {
              token.attrSet("target", "_blank");
              token.attrSet("rel", "noopener noreferrer");
              token.attrSet("data-link", href);
              token.attrSet("onclick", "return handleLinkClick(event)");
            }
            return defaultRender(tokens, idx, options, env, self);
          };
        },
      });
    });
  };
  // 门户首屏优先；空闲再拉编辑器，避免和 iframe 抢带宽
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(run, { timeout: 4000 });
  } else {
    setTimeout(run, 2000);
  }
}

const tdesignLocaleMap: Record<string, object> = {
  "zh-CN": zhConfig,
  en: enConfig,
};

const customConfig: GlobalConfigProvider = {
  calendar: {},
  table: {},
  pagination: {},
};
const globalConfig = computed<GlobalConfigProvider>(() => merge({}, tdesignLocaleMap[cachedLocale.value] || zhConfig, customConfig));

onBeforeMount(() => {
  initTheme();
});
</script>

<style lang="scss">
.portalFrame {
  display: block;
  width: 100vw;
  height: 100vh;
  border: 0;
  background: #fff;
}
</style>
