<template>
  <div class="home" :class="{ sidebarCollapsed }" :inert="creating || opening || workspaceStore.projectLoadingVisible">
    <aside id="homeSidebar" class="homeSidebar" aria-label="首页侧栏">
      <div class="sidebarHeader">
        <button class="sidebarBrand" type="button" title="返回官网首页" aria-label="返回官网首页" @click="openPortal">
          <el-image class="sidebarLogo" :class="{ customLogo }" :src="brandLogo" fit="contain" :alt="brandName" />
          <span class="brandName" :title="brandName">{{ brandName }}</span>
        </button>
        <button class="sidebarToggle" type="button" :aria-label="sidebarCollapsed ? '展开侧栏' : '收起侧栏'" :title="sidebarCollapsed ? '展开侧栏' : '收起侧栏'" :aria-expanded="!sidebarCollapsed" aria-controls="homeSidebar" @click="sidebarCollapsed = !sidebarCollapsed">
          <icon-layout-sidebar-left-expand v-if="sidebarCollapsed" :size="18" aria-hidden="true" />
          <icon-layout-sidebar-left-collapse v-else :size="18" aria-hidden="true" />
        </button>
      </div>
      <nav class="sidebarNav" aria-label="首页导航">
        <button v-for="section in homeSections" :key="section.id" class="sidebarItem" :class="{ active: activeSection === section.id }" type="button" :aria-current="activeSection === section.id ? 'page' : undefined" :aria-label="translate(section.label)" :title="translate(section.label)" @click="showSection(section.id)">
          <component :is="section.icon" :size="18" aria-hidden="true" />
          <span class="sidebarText">{{ translate(section.label) }}</span>
        </button>
        <button v-if="!publicWeb" class="sidebarItem" :class="{ active: activeSection === 'assets' }" type="button" :aria-current="activeSection === 'assets' ? 'page' : undefined" aria-label="素材库" title="素材库" @click="showSection('assets')">
          <icon-library-photo :size="18" aria-hidden="true" />
          <span class="sidebarText">素材库</span>
        </button>
        <hr v-if="!publicWeb" class="sidebarDivider" />
        <button v-if="trumanAvailable" class="sidebarItem" :class="{ active: activeSection === 'trumanMap' }" type="button" :aria-current="activeSection === 'trumanMap' ? 'page' : undefined" aria-label="白模预演 TrumanMap" title="白模预演 TrumanMap" @click="showSection('trumanMap')">
          <icon-cube :size="18" aria-hidden="true" />
          <span class="sidebarText">白模预演</span>
        </button>
        <template v-if="publicWeb">
          <template v-for="item in tenantMenu" :key="item.key">
            <div v-if="item.component" class="menuExtension" :inert="item.disabled" :title="item.label">
              <component :is="item.component" />
            </div>
            <button v-else class="sidebarItem" type="button" :disabled="item.disabled" :title="item.label" :aria-label="item.label" @click="item.run()">
              <icon-puzzle :size="18" aria-hidden="true" />
              <span class="sidebarText">{{ item.label }}</span>
            </button>
          </template>
        </template>
      </nav>
      <div class="sidebarFooter">
        <homeAccount :collapsed="sidebarCollapsed" @openSettings="openSettings" @openAccount="settingsDialog?.openPanel('account')" @openUpdate="settingsDialog?.openPanel('about')" />
      </div>
    </aside>
    <el-scrollbar v-show="activeSection !== 'assets'" ref="pageScroll" class="pageScroll">
      <div class="pageBody">
        <el-main class="pageContent">
          <homePage v-show="activeSection === 'home'" :disabled="creating || opening" :loading="creating" @create="createProject" @open="openProject" @showSection="showSection" />
          <projectsPage v-show="activeSection === 'projects'" :disabled="creating || opening" :loading="creating || !!relocationPicker?.selecting" :showScenes="trumanAvailable" @create="createProject()" @open="openProject" @openScene="openScene" />
          <component v-if="pageActive && tenantPage" :is="tenantPage.component" :key="tenantPage.key" :inert="tenantPage.disabled"
            @openProject="openProject({ directory: $event, name: '' })">
            <template #projectCover="{ id }">
              <projectCover v-if="typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id)" :directory="id" />
            </template>
          </component>
          <explorePage v-if="communityAvailable" v-show="activeSection === 'explore'" :scrollElement="pageScroll?.wrapRef" />
          <trumanMapPage v-if="sceneNode" ref="scenePage" :key="sceneNode.name + sceneNode.revision" :nodeName="sceneNode.name" v-show="activeSection === 'trumanMap'" />
        </el-main>
      </div>
    </el-scrollbar>
    <!-- 素材库自带内部滚动，需要确定高度，所以与滚动区占同一格，而不放进滚动区。 -->
    <assetsPage v-if="!publicWeb" v-show="activeSection === 'assets'" :active="pageActive && activeSection === 'assets'" />
    <settings ref="settingsDialog" v-model="settingsVisible" />
    <workspacePicker ref="relocationPicker" hideTrigger />
  </div>
</template>

<script setup lang="ts">
import { translate } from "@toonflow/i18n/vue";
import axios from "axios";
import { computed, defineAsyncComponent, onActivated, onDeactivated, onMounted, onUnmounted, provide, ref, watch } from "vue";
import { useSceneNode } from "./pages/trumanMap/sceneNode";
import { useTenantFeature, useTenantItems } from "@/pages/multiTenant/tenantUi";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox, type ScrollbarInstance } from "element-plus";
import { IconHome, IconCompass, IconFolder, IconPuzzle } from "@tabler/icons-vue";
import { findNodeModel } from "@toonflow/nodes-scaffold/nodeAi";
import { useWorkspaceStore, type Project } from "@/stores/workspace";
import { brandLogo, brandName, currentUser, customLogo, publicWeb } from "@/stores/multiTenant";
import { missingModelHint, modelChoices, refreshModelChoices, settingsOpener } from "@/stores/settings";
import useWorkspaceFiles, { createProject as createServerProject } from "@/lib/workspaceFiles";
import { waitForControlValue } from "@/lib/mcpControl";
import settings from "@/components/settings/index.vue";
import workspacePicker from "./workspacePicker.vue";
import homeAccount from "./homeAccount.vue";
import homePage from "./pages/home/index.vue";
import projectsPage from "./pages/projects/index.vue";
import projectCover from "./pages/projects/projectCover.vue";
import explorePage from "./pages/explore/index.vue";
import assetsPage from "./pages/assets/index.vue";
import trumanMapPage from "./pages/trumanMap/index.vue";

// App 用 KeepAlive 按此名称保留首页，离开时不卸载，回首页不重新建。
defineOptions({ name: "home" });

const settingsVisible = ref(false);
const settingsDialog = ref<InstanceType<typeof settings>>();
provide("openSettingsPanel", (id: string, section?: string) => settingsDialog.value?.openPanel(id, section));
const openSettings = () => { settingsDialog.value?.openPanel("general"); };
// 首页常驻：显示时才登记设置入口、素材库才保持打开。
const pageActive = ref(false);
const sidebarCollapsed = ref(false);
const pageScroll = ref<ScrollbarInstance>();
const activeSection = ref("home");
const tenantMenu = useTenantItems("home.menu");
const tenantPages = useTenantItems("home.page");
const tenantPage = computed(() => tenantPages.value.find(page => page.key === activeSection.value));
watch(tenantPage, (page, previous) => {
  if (previous && !page && activeSection.value === previous.key) showSection("home");
});
const tenantCommunity = useTenantFeature("home.community");
const communityAvailable = computed(() => !publicWeb.value || tenantCommunity.value);
const scenePage = ref<InstanceType<typeof trumanMapPage>>();
const sceneNode = useSceneNode(() => scenePage.value?.saveBeforeChange());
const trumanAvailable = computed(() => !!sceneNode.value);
watch(trumanAvailable, available => {
  if (!available && activeSection.value === "trumanMap") showSection("home");
});
watch(communityAvailable, available => {
  if (!available && activeSection.value === "explore") showSection("home");
});
const homeSections = computed(() => [
  { id: "home", label: "首页", icon: IconHome },
  { id: "projects", label: "项目", icon: IconFolder },
  ...tenantPages.value.map(page => ({ id: page.key, label: page.label, icon: page.icon ?? IconPuzzle })),
  ...communityAvailable.value ? [{ id: "explore", label: "探索", icon: IconCompass }] : [],
]);
const router = useRouter();
const pageLifetime = new AbortController();
const creating = ref(false);
const opening = ref(false);
const relocationPicker = ref<InstanceType<typeof workspacePicker>>();
const workspaceStore = useWorkspaceStore();

// 在其他窗口变更项目后，回到列表时重新核对本人项目。
function refreshRecentProjects() {
  if (pageActive.value && !document.hidden) void workspaceStore.refreshRecentProjects();
}
watch([pageActive, activeSection, settingsVisible], ([active, section, settings]) => {
  if (active && !settings && ["home", "projects", "trumanMap"].includes(section)) refreshRecentProjects();
});
onMounted(() => {
  if (!publicWeb.value) return;
  const options = { signal: pageLifetime.signal };
  window.addEventListener("focus", refreshRecentProjects, options);
  window.addEventListener("toonflow:projects-changed", refreshRecentProjects, options);
  document.addEventListener("visibilitychange", refreshRecentProjects, options);
});

onActivated(() => {
  pageActive.value = true;
  settingsOpener.value = openSettings;
});

onDeactivated(() => {
  pageActive.value = false;
  if (settingsOpener.value === openSettings) settingsOpener.value = undefined;
  if (router.currentRoute.value.path !== "/workspace") workspaceStore.projectLoading = false;
});

onUnmounted(() => pageLifetime.abort());
watch([creating, opening], ([creating, opening]) => {
  if (creating || opening) {
    workspaceStore.projectLoadingDrawn = false;
    workspaceStore.projectLoading = true;
  } else if (router.currentRoute.value.path !== "/workspace") {
    workspaceStore.projectLoading = false;
  }
}, { flush: "sync" });
function openPortal() {
  window.location.hash = "#/portal";
  window.location.reload();
}

function showSection(section: string) {
  activeSection.value = section === "explore" && !communityAvailable.value ? "home" : section === "pluginMarket" ? "home" : section;
  pageScroll.value?.setScrollTop(0);
}

function openScene(directory: string) {
  if (!scenePage.value) return;
  showSection("trumanMap");
  scenePage.value.openScene(directory);
}

async function enterWorkspace() {
  await waitForControlValue(() => workspaceStore.projectLoadingDrawn || undefined, pageLifetime.signal).catch(error => {
    if (!pageLifetime.signal.aborted) throw error;
  });
  if (pageLifetime.signal.aborted) return;
  if (!document.hidden) await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  if (pageLifetime.signal.aborted) return;
  await router.push("/workspace");
}

async function openProject(project: Pick<Project, "directory" | "name">) {
  if (creating.value || opening.value) return;
  opening.value = true;
  try {
    const directory = project.directory;
    try { await workspaceStore.openProject(directory); }
    catch (err) {
      if (!axios.isAxiosError(err) || err.response?.status !== 404) throw err;
      if (publicWeb.value) {
        refreshRecentProjects();
        ElMessage.warning("项目不存在或已无权访问，请刷新列表后重试。");
        return;
      }
      const reselect = await ElMessageBox.confirm(`项目“${project.name}”的文件夹不存在，是否重新选择文件夹？`, "工作目录不存在", {
        confirmButtonText: "重新选择", cancelButtonText: "取消", type: "warning",
      }).then(() => true, () => false);
      if (!reselect) return;
      const directory = await relocationPicker.value?.chooseDirectory();
      if (!directory) return;
      await workspaceStore.openProject(directory, project.directory);
    }
    await enterWorkspace();
  } catch (err) {
    ElMessage.error(axios.isAxiosError<{ message?: string }>(err)
      ? err.response?.data.message || "无法打开项目，请重试"
      : err instanceof Error ? err.message : "无法打开项目，请重试");
  } finally { opening.value = false; }
}

// 首页面板传入创作请求；项目面板不传，改为选择文件夹新建或打开。
// 多租户下不选文件夹：服务端在本人目录下建一个“未命名项目”（被占用时自动加编号），建好直接打开，之后在画布里改名。
async function createProject(request?: NonNullable<typeof workspaceStore.pendingAgentMessage>) {
  if (creating.value || opening.value) return;
  const path = publicWeb.value ? "" : request ? request.directory : await relocationPicker.value?.chooseDirectory() ?? "";
  if ((!publicWeb.value && !path) || creating.value || opening.value || pageLifetime.signal.aborted) return;
  creating.value = true;
  try {
    // 模型可能在输入期间被下架。先复核原选择，避免发送失败仍留下空项目。
    if (publicWeb.value && request) {
      const memberId = currentUser.value?.id;
      await refreshModelChoices(true, pageLifetime.signal);
      if (!pageActive.value || !memberId || memberId !== currentUser.value?.id) return;
      if (!findNodeModel(modelChoices.value, request.model)) return ElMessage.warning(missingModelHint.value);
    }
    const { directory, empty } = await useWorkspaceFiles(publicWeb.value ? (await createServerProject(translate("未命名项目"))).id : path).list();
    if (request && !empty) return ElMessage.warning("该文件夹不为空，请重新选择空文件夹；已有项目请使用“新建项目”入口或点击项目列表打开。");
    if (empty) await useWorkspaceFiles(directory).writeJson("画布1.json", { toonflowCanvas: true, nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 } }, true);
    await workspaceStore.openProject(directory);
    if (request && (request.prompt.trim() || request.attachments?.length)) {
      workspaceStore.pendingAgentMessage = { ...request, directory: workspaceStore.project!.directory };
    }
    await enterWorkspace();
  } catch (err) {
    ElMessage.error(axios.isAxiosError<{ message?: string }>(err)
      ? err.response?.data.message || "无法打开或创建项目，请重试"
      : err instanceof Error ? err.message : "无法打开或创建项目，请重试");
  } finally {
    creating.value = false;
  }
}
</script>

<style lang="scss" scoped>
.home {
  --sidebarWidth: 240px;
  --sidebarMotion: 220ms;
  --sidebarFade: 140ms;
  position: relative;
  display: grid;
  grid-template-columns: var(--sidebarWidth) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  height: calc(100dvh - var(--titleBarHeight, 0px));
  overflow: hidden;
  color: var(--el-text-color-primary);
  background: color-mix(in srgb, var(--el-bg-color) 96%, var(--el-text-color-primary));
  transition: grid-template-columns var(--sidebarMotion) ease;

  @media (prefers-reduced-motion: reduce) { transition: none; }

  &.sidebarCollapsed {
    --sidebarWidth: 72px;

    .homeSidebar {
      .sidebarHeader {
        .sidebarBrand {
          gap: 0;

          .brandName { max-width: 0; opacity: 0; }
        }

        .sidebarToggle { inset-inline-start: 9px; opacity: 0; }

        @media (min-width: 901px) {
          &:hover, &:has(.sidebarToggle:focus-visible) {
            .sidebarLogo { opacity: 0; }
            .sidebarToggle { opacity: 1; }
          }
        }

        // 触屏没有悬停，收起后直接显示展开按钮。
        @media (min-width: 901px) and (any-pointer: coarse) {
          .sidebarLogo { opacity: 0; }
          .sidebarToggle { opacity: 1; }
        }
      }

      .sidebarItem {
        gap: 0;
        padding-inline: 14px;

        .sidebarText { max-width: 0; opacity: 0; }
      }
    }
  }

  .homeSidebar {
    position: relative;
    grid-column: 1;
    grid-row: 1;
    min-height: 0;
    display: flex;
    flex: 0 0 var(--sidebarWidth);
    flex-direction: column;
    width: var(--sidebarWidth);
    padding: 20px 12px 16px;
    overflow-x: hidden;
    overflow-y: auto;
    border-inline-end: 1px solid var(--el-border-color-lighter);
    background: inherit;
    transition: flex-basis var(--sidebarMotion) ease, width var(--sidebarMotion) ease;

    .sidebarHeader {
      position: relative;
      display: flex;
      align-items: center;
      flex-shrink: 0;
      height: 30px;
      gap: 8px;
      margin-bottom: 24px;
      padding: 0 8px;

      .sidebarBrand {
        display: flex;
        align-items: center;
        min-width: 0;
        gap: 9px;
        margin: 0;
        padding: 0;
        border: 0;
        overflow: hidden;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
        transition: gap var(--sidebarMotion) ease;

        &:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 2px; border-radius: var(--ui-radius); }

        .sidebarLogo {
          flex-shrink: 0;
          width: 30px;
          height: 30px;
          transition: opacity var(--sidebarFade) ease;

          .dark &:not(.customLogo) { filter: invert(1); }
        }

        .brandName {
          max-width: 150px;
          overflow: hidden;
          text-overflow: ellipsis;
          font-size: 20px;
          font-weight: 600;
          letter-spacing: -0.5px;
          white-space: nowrap;
          transition: max-width var(--sidebarMotion) ease, opacity var(--sidebarFade) ease;
        }
      }

      .sidebarToggle {
        position: absolute;
        top: 1px;
        inset-inline-start: calc(100% - 32px);
        display: grid;
        flex-shrink: 0;
        place-items: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: var(--ui-radius);
        background: transparent;
        color: var(--el-text-color-secondary);
        cursor: pointer;
        transition: inset-inline-start var(--sidebarMotion) ease, opacity var(--sidebarFade) ease;

        &:hover { background: var(--el-fill-color); color: var(--el-text-color-primary); }
        &:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 2px; }
        &:dir(rtl) svg { transform: scaleX(-1); }
      }
    }

    .sidebarItem {
      display: flex;
      align-items: center;
      flex-shrink: 0;
      min-height: 42px;
      width: 100%;
      gap: 10px;
      padding: 10px 12px;
      border: 0;
      border-radius: var(--ui-radius);
      background: transparent;
      color: var(--el-text-color-regular);
      font: inherit;
      font-size: 14px;
      line-height: 1.5;
      text-align: start;
      text-decoration: none;
      cursor: pointer;
      transition: gap var(--sidebarMotion) ease, padding var(--sidebarMotion) ease;

      > svg { flex-shrink: 0; }
      .sidebarText {
        min-width: 0;
        max-width: 180px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        transition: max-width var(--sidebarMotion) ease, opacity var(--sidebarFade) ease;
      }

      &:hover:not(:disabled) { background: var(--el-fill-color); color: var(--el-text-color-primary); }
      &:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 2px; }
      &:disabled { cursor: wait; opacity: 0.6; }
      &.active { background: var(--el-fill-color-darker); color: var(--el-text-color-primary); font-weight: 500; }
    }

    .sidebarNav, .sidebarFooter { display: flex; flex-direction: column; gap: 4px; }
    .sidebarNav {
      .menuExtension {
        min-width: 0;
        overflow-wrap: anywhere;
        &[inert] { opacity: 0.6; }
      }
      .sidebarDivider { margin: 12px 8px; border: 0; border-top: 1px solid var(--el-border-color-lighter); }
    }
    .sidebarFooter { margin-top: auto; padding-top: 24px; }

    @media (prefers-reduced-motion: reduce) {
      --sidebarMotion: 0ms;
      --sidebarFade: 0ms;
    }
  }

  .pageScroll {
    grid-column: 2;
    grid-row: 1;
    position: relative;
    flex: 1;
    min-width: 0;
    height: 100%;

    :deep(.el-scrollbar__view) { min-height: 100%; }

    .pageBody {
      position: relative;
      min-height: 100%;

      .pageContent {
        padding: 24px clamp(20px, 4vw, 56px) 56px;
      }
    }
  }

  .assetsPanel {
    position: relative;
    grid-column: 2;
    grid-row: 1;
    padding: 24px clamp(20px, 4vw, 56px);
  }

  @media (max-width: 900px) {
    --sidebarWidth: 72px;

    .homeSidebar {
      .sidebarHeader {
        .sidebarBrand {
          gap: 0;

          .brandName { max-width: 0; opacity: 0; }
        }

        .sidebarToggle { display: none; }
      }

      .sidebarItem {
        gap: 0;
        padding-inline: 14px;

        .sidebarText { max-width: 0; opacity: 0; }
      }
    }
  }

  @media (max-width: 560px) {
    .pageScroll .pageBody .pageContent { padding: 24px 16px 40px; }
    .assetsPanel { padding: 16px; }
    .homeSidebar .sidebarItem { min-height: 44px; }
  }
}
</style>
