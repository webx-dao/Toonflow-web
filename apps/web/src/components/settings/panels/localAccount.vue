<template>
  <section v-if="localAccount" class="accountPanel">
    <header>
      <div><strong>{{ localAccount.userName }}</strong> · {{ localAccount.admin ? "超级管理员" : "普通用户" }}</div>
      <div>
        <el-button size="small" type="primary" plain @click="detailAccount = ''">消耗明细</el-button>
        <el-button size="small" :loading="loading" :disabled="!!saving" @click="load">刷新用量</el-button>
      </div>
    </header>
    <div class="metrics">
      <div v-for="kind in kinds" :key="kind.key" class="metric">
        <span>{{ kind.label }} token</span>
        <strong>{{ format(localAccount[kind.used]) }} / {{ localAccount[kind.limit] ? format(localAccount[kind.limit]) : "∞" }}</strong>
        <small v-if="localAccount[kind.limit]">{{ localAccount[kind.used] >= localAccount[kind.limit] ? "额度已用完" : "剩余 " + format(localAccount[kind.limit] - localAccount[kind.used]) }}</small>
        <small>未计量 {{ format(localAccount[kind.unknown]) }} 次</small>
      </div>
    </div>
    <p>图片、视频和音频共用媒体额度，文字单独计量。按供应商返回的实际 token 累计，未返回用量的请求单独计次，不扣额度。达到上限后暂停该类新请求。</p>
    <el-alert v-if="failure" type="error" :title="failure" :closable="false" />
    <template v-if="manageUsers">
      <header class="managementHeader">
        <h3>用户管理</h3>
        <label class="registration">
          允许用户注册
          <el-switch :modelValue="registrationEnabled" aria-label="允许用户注册"
            :loading="saving === 'registration'" :disabled="!!saving || loading" @change="setRegistration" />
        </label>
      </header>
      <p>额度为累计上限，填 0 表示不限。调整上限会保留已用量。</p>
      <article v-for="user in users" :key="user.id">
        <header>
          <div class="identity"><strong>{{ user.userName }}</strong><small>{{ user.email }}</small></div>
          <div class="actions">
            <el-tag v-if="user.disabled" type="danger">已停用</el-tag>
            <el-tag v-if="user.admin" type="success">超级管理员</el-tag>
            <el-button size="small" @click="detailAccount = user.id">查看明细</el-button>
            <template v-if="user.id !== localAccount.id">
              <el-popconfirm v-if="user.admin || !user.disabled"
                :title="user.admin ? '确认取消 ' + user.userName + ' 的超级管理员权限？' : '确认授予 ' + user.userName + ' 超级管理员权限？'"
                width="260" @confirm="update(user, 'role')">
                <template #reference>
                  <el-button size="small" :disabled="!!saving || loading">{{ user.admin ? "取消超管" : "设为超管" }}</el-button>
                </template>
              </el-popconfirm>
              <el-button size="small" :disabled="!!saving || loading" @click="resetTarget = user">重置密码</el-button>
              <el-popconfirm :title="user.disabled ? '确认恢复 ' + user.userName + ' 的登录权限？' : '确认停用 ' + user.userName + ' 并结束该账号的所有登录？'"
                width="260" @confirm="update(user, 'status')">
                <template #reference>
                  <el-button size="small" :type="user.disabled ? 'success' : 'danger'" plain :disabled="!!saving || loading">{{ user.disabled ? "恢复账号" : "停用账号" }}</el-button>
                </template>
              </el-popconfirm>
            </template>
          </div>
        </header>
        <div class="limits">
          <div v-for="kind in kinds" :key="kind.key" class="limit">
            <span>{{ kind.label }}已用 {{ format(user[kind.used]) }} · 未计量 {{ user[kind.unknown] }} 次</span>
            <label>{{ kind.label }}额度
              <el-input :modelValue="edits.get(user.id)?.[kind.limit] ?? String(user[kind.limit])" inputmode="numeric"
                :aria-label="user.userName + kind.label + '额度'" :disabled="!!saving || loading"
                @update:modelValue="editLimit(user, kind.limit, $event)" />
            </label>
          </div>
          <el-button type="primary" :loading="saving === user.id" :disabled="!!saving || loading || !edits.has(user.id)" @click="update(user, 'limits')">保存额度</el-button>
        </div>
      </article>
      <accountPassword v-if="resetTarget" :target="resetTarget" @close="resetTarget = undefined" />
    </template>
    <usageDetails v-if="visible && !sessionIssue && detailAccount !== undefined"
      :users="manageUsers ? users : undefined" :accountId="manageUsers ? detailAccount : localAccount.id"
      @close="detailAccount = undefined" />
  </section>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import http from "@/lib/http";
import accountPassword from "@/components/accountPassword.vue";
import { localAccount, observeRegistration, refreshLocalAccount, registrationEnabled, sessionIssue, type LocalAccount } from "@/stores/localAccount";
import { canOpenSettings } from "@/stores/settings";

const props = defineProps<{ visible: boolean; personal?: boolean }>();
const usageDetails = defineAsyncComponent(() => import("./usageDetails.vue"));
const detailAccount = ref<string>();
const manageUsers = computed(() => !props.personal && !!localAccount.value && canOpenSettings.value);
const users = ref<LocalAccount[]>([]);
const resetTarget = ref<LocalAccount>();
type Limit = "textLimit" | "videoLimit";
const edits = reactive(new Map<string, Partial<Record<Limit, string>>>());
const loading = ref(false);
const saving = ref("");
const failure = ref("");
const kinds = [
  { key: "text", label: "文字", used: "textUsed", limit: "textLimit", unknown: "textUnknown" },
  { key: "media", label: "媒体", used: "videoUsed", limit: "videoLimit", unknown: "videoUnknown" },
] as const;
const format = (value: number) => value.toLocaleString("zh-CN");

watch(() => props.visible && !sessionIssue.value, ready => { if (ready) void load(); }, { immediate: true });
watch(() => props.visible && manageUsers.value && !sessionIssue.value, (ready, _, onCleanup) => {
  if (ready) onCleanup(observeRegistration());
}, { immediate: true });

async function setRegistration(enabled: boolean | string | number) {
  if (!manageUsers.value || saving.value || loading.value || typeof enabled !== "boolean") return;
  saving.value = "registration";
  try {
    const saved = await http<{ enabled: boolean }>({ method: "PUT", url: "/api/localAccounts/registration", data: { enabled } });
    registrationEnabled.value = saved.enabled;
    ElMessage.success(saved.enabled ? "已允许本机和公网注册" : "已关闭用户注册");
  } catch (cause) {
    ElMessage.error(cause instanceof Error ? cause.message : "保存注册设置失败");
  } finally { saving.value = ""; }
}

async function load() {
  if (loading.value || saving.value) return;
  loading.value = true;
  failure.value = "";
  try {
    await refreshLocalAccount();
    users.value = manageUsers.value ? await http<LocalAccount[]>({ method: "GET", url: "/api/localAccounts/list" }) : [];
  } catch (cause) { failure.value = cause instanceof Error ? cause.message : "读取用量失败"; }
  finally { loading.value = false; }
}

function editLimit(user: LocalAccount, field: Limit, value: string) {
  const draft = edits.get(user.id) ?? {};
  if (value === String(user[field])) delete draft[field];
  else draft[field] = value;
  if (Object.keys(draft).length) edits.set(user.id, draft);
  else edits.delete(user.id);
}

async function update(user: LocalAccount, action: "role" | "status" | "limits") {
  if (!manageUsers.value || loading.value || saving.value) return;
  if (action !== "limits" && user.id === localAccount.value?.id) return;
  const limits: Partial<Record<Limit, number>> = {};
  if (action === "limits") {
    const draft = edits.get(user.id);
    if (!draft) return;
    for (const { limit, label } of kinds) {
      const value = draft[limit];
      if (value === undefined) continue;
      if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
        ElMessage.error(label + "额度须为非负整数，0 表示不限");
        return;
      }
      limits[limit] = Number(value);
    }
  }
  saving.value = user.id;
  try {
    const saved = await http<LocalAccount>({
      method: "PUT", url: "/api/localAccounts/update",
      data: { id: user.id, ...(action === "role" ? { admin: !user.admin } : action === "status" ? { disabled: !user.disabled } : limits) },
    });
    Object.assign(user, saved);
    if (action === "limits") edits.delete(user.id);
    if (localAccount.value?.id === saved.id) localAccount.value = saved;
    if (action === "role") ElMessage.success(saved.admin ? "已设为超级管理员" : "已取消超级管理员权限");
    else if (action === "status") ElMessage.success(saved.disabled ? "账号已停用" : "账号已恢复");
    else ElMessage.success("额度已保存");
  } catch (cause) { ElMessage.error(cause instanceof Error ? cause.message : "操作失败"); }
  finally { saving.value = ""; }
}
</script>

<style lang="scss" scoped>
.accountPanel {
  header { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; overflow-wrap: anywhere; }
  p, small { color: var(--el-text-color-secondary); font-size: 13px; line-height: 1.6; }
  .managementHeader {
    margin: 28px 0 6px;
    h3 { margin: 0; font-size: 16px; }
    .registration { display: flex; align-items: center; gap: 10px; font-size: 14px; }
  }
  .metrics {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 12px; margin-top: 16px;
    .metric { display: grid; gap: 8px; padding: 16px; border-radius: 10px; background: var(--el-fill-color-light);
      strong { font-size: 20px; overflow-wrap: anywhere; }
    }
  }
  article {
    padding: 18px 0; border-top: 1px solid var(--el-border-color-lighter);
    .identity { display: grid; overflow-wrap: anywhere; }
    .actions {
      display: flex; align-items: center; flex-wrap: wrap; gap: 8px;
      :deep(.el-button) { margin: 0; }
    }
    .limits { display: flex; flex-wrap: wrap; gap: 14px; align-items: end; margin-top: 12px;
      .limit { display: grid; gap: 6px; flex: 1; font-size: 13px;
        span { color: var(--el-text-color-secondary); }
        label { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
      }
    }
  }
}
</style>
