<template>
  <div class="homeAccount" :class="{ collapsed }">
    <el-button v-if="!publicWeb && !localAccount" text :icon="IconSettings" title="设置" aria-label="设置" @click="emit('openSettings')">
      <span v-if="!collapsed">设置</span>
    </el-button>
    <el-dropdown v-if="loggedIn" class="accountDropdown" trigger="click" placement="top-start" popperClass="homeAccountMenu" @command="handleCommand">
      <button class="accountTrigger" type="button" :aria-label="accountName" :title="accountName" aria-haspopup="menu">
        <span class="accountInfo">
          <span class="accountName">{{ accountName }}</span>
        </span>
        <icon-chevron-up class="accountChevron" :size="14" aria-hidden="true" />
      </button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item v-if="canOpenSettings" class="accountMenuItem" :icon="IconSettings" command="settings">设置</el-dropdown-item>
          <el-dropdown-item v-else-if="localAccount" class="accountMenuItem" :icon="IconChartBar" command="usage">我的用量</el-dropdown-item>
          <el-dropdown-item v-if="localAccount && !localAccount.admin" class="accountMenuItem" :icon="IconKeyboard" command="shortcuts">画布快捷键</el-dropdown-item>
          <el-dropdown-item v-if="localAccount" class="accountMenuItem" :icon="IconKey" command="password">修改密码</el-dropdown-item>
          <el-dropdown-item class="accountMenuItem" :icon="IconLogout" command="logout" :disabled="loggingOut">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <el-dialog v-if="usageVisible" v-model="usageVisible" title="我的用量" width="min(520px, 92vw)" alignCenter appendToBody>
      <accountPanel :visible="usageVisible" personal />
    </el-dialog>
    <el-dialog v-if="shortcutsVisible" v-model="shortcutsVisible" title="画布快捷键" width="min(900px, 94vw)" alignCenter appendToBody>
      <el-scrollbar maxHeight="72vh">
        <canvasShortcuts standalone />
      </el-scrollbar>
    </el-dialog>
    <accountPassword v-if="passwordVisible" @close="passwordVisible = false" />
    <el-badge v-if="canOpenSettings && (updateDownloading || hasDesktopUpdate)" class="updateBadge" isDot :hidden="updateDownloading">
      <el-button v-if="updateDownloading" class="updateButton" type="primary" plain size="small" loading title="正在下载" aria-label="正在下载" @click="emit('openUpdate')">
        <span class="updateLabel">{{ updatePercentage === undefined ? "正在下载" : `${updatePercentage}%` }}</span>
      </el-button>
      <el-button v-else class="updateButton" type="primary" plain size="small" :icon="IconDownload" title="发现新版本" aria-label="发现新版本" @click="emit('openUpdate')"><span class="updateLabel">新版</span></el-button>
    </el-badge>
  </div>
</template>

<script setup lang="ts">
import { endLocalSession, localAccount } from "@/stores/localAccount";
import { computed, defineAsyncComponent, ref } from "vue";
import { ElMessage } from "element-plus";
import { IconChartBar, IconDownload, IconKey, IconKeyboard, IconLogout, IconSettings } from "@tabler/icons-vue";
import { translate } from "@toonflow/i18n/vue";
import http from "@/lib/http";
import { currentUser, publicWeb } from "@/stores/multiTenant";
import { canOpenSettings } from "@/stores/settings";
import { desktopUpdateAction, desktopUpdateSnapshot, hasDesktopUpdate } from "@/stores/desktopUpdate";

defineProps<{ collapsed: boolean }>();
const emit = defineEmits<{ openSettings: []; openUpdate: [] }>();
const accountPanel = defineAsyncComponent(() => import("@/components/settings/panels/localAccount.vue"));
const canvasShortcuts = defineAsyncComponent(() => import("@/components/settings/panels/general/canvasShortcuts.vue"));
const accountPassword = defineAsyncComponent(() => import("@/components/accountPassword.vue"));
const usageVisible = ref(false);
const shortcutsVisible = ref(false);
const passwordVisible = ref(false);
const loggedIn = computed(() => !!localAccount.value || (publicWeb.value && !!currentUser.value));
const accountName = computed(() => localAccount.value?.userName || currentUser.value?.userName || translate("未登录"));
const updateDownloading = computed(() => desktopUpdateAction.value === "download"
  || (!!desktopUpdateSnapshot.value?.updating && !desktopUpdateSnapshot.value.updateReady));
const updatePercentage = computed(() => {
  const progress = desktopUpdateSnapshot.value?.updateProgress;
  return progress?.total ? Math.min(100, Math.floor(progress.received / progress.total * 100)) : undefined;
});
const loggingOut = ref(false);

function openPortal() {
  window.location.hash = "#/portal";
  window.location.reload();
}

function handleCommand(command: string) {
  if (command === "settings") emit("openSettings");
  if (command === "usage" && localAccount.value) usageVisible.value = true;
  if (command === "shortcuts" && localAccount.value && !localAccount.value.admin) shortcutsVisible.value = true;
  if (command === "password" && localAccount.value) passwordVisible.value = true;
  if (command === "logout") void logout();
}

async function logout() {
  if (loggingOut.value) return;
  loggingOut.value = true;
  try {
    await http({ method: "POST", url: localAccount.value ? "/api/localAccounts/logout" : "/api/multiTenant/user/logout" });
    if (localAccount.value) endLocalSession();
    else openPortal();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : translate("退出登录失败"));
    loggingOut.value = false;
  }
}
</script>

<style lang="scss" scoped>
.homeAccount {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  .accountDropdown { flex: 1; min-width: 0; }

  .accountTrigger {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-width: 0;
    min-height: 48px;
    padding: 8px;
    border: 0;
    border-radius: var(--ui-radius);
    background: transparent;
    color: var(--el-text-color-primary);
    font: inherit;
    font-size: 13px;
    text-align: start;
    cursor: pointer;

    .accountInfo {
      display: grid;
      flex: 1;
      min-width: 0;

      .accountName { min-width: 0; overflow: hidden; font-size: 14px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
    }
    .accountChevron { flex-shrink: 0; color: var(--el-text-color-secondary); }
    &:hover { background: var(--el-fill-color-light); }
    &:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 2px; }
  }

  .updateBadge {
    flex-shrink: 0;

    .updateButton { min-height: 32px; margin: 0; padding-inline: 8px; }
  }

  &.collapsed {
    flex-direction: column;

    .accountDropdown { width: 100%; }
    .accountTrigger {
      justify-content: center;
      min-height: 42px;
      padding: 0;
      .accountInfo { display: none; }
    }
    .updateLabel { display: none; }
    .updateBadge .updateButton { width: 42px; min-height: 36px; padding: 0; :deep(.el-icon + span) { margin-left: 0; } }
  }

  @media (max-width: 900px) {
    flex-direction: column;

    .accountDropdown { width: 100%; }
    .accountTrigger {
      justify-content: center;
      min-height: 42px;
      padding: 0;
      .accountInfo { display: none; }
    }
    .updateLabel { display: none; }
    .updateBadge .updateButton { width: 42px; min-height: 36px; padding: 0; :deep(.el-icon + span) { margin-left: 0; } }
  }
}
</style>

<style lang="scss">
.homeAccountMenu {
  min-width: 216px;
  max-width: calc(100vw - 24px);

  .el-dropdown-menu { padding: 6px; }

  .accountMenuItem {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 42px;
    padding: 8px 12px;
    border-radius: var(--ui-radius);
    font-size: 14px;

    > .el-icon { margin-right: 0; }
  }
}
</style>
