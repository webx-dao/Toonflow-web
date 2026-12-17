<template>
  <el-dialog :modelValue="true" :title="target ? '重置密码' : '修改密码'" width="min(420px, 94vw)" alignCenter appendToBody
    :showClose="!busy" :closeOnClickModal="false" :closeOnPressEscape="!busy" @close="emit('close')">
    <form class="passwordForm" @submit.prevent="submit">
      <p v-if="target">将为 <strong>{{ target.userName }}</strong> 设置新密码。该用户在所有设备上都需要重新登录。</p>
      <p v-else>修改成功后，你需要在所有设备上重新登录。</p>
      <label v-if="!target" for="currentPassword">当前密码
        <el-input id="currentPassword" v-model="currentPassword" type="password" showPassword autocomplete="current-password" maxlength="128" :disabled="busy" />
      </label>
      <label for="newPassword">新密码
        <el-input id="newPassword" v-model="newPassword" type="password" showPassword autocomplete="new-password" maxlength="128" :disabled="busy" placeholder="请输入 8 至 128 位密码" />
      </label>
      <label for="repeatPassword">确认新密码
        <el-input id="repeatPassword" v-model="repeatPassword" type="password" showPassword autocomplete="new-password" maxlength="128" :disabled="busy" />
      </label>
      <span v-if="error" class="error" role="alert">{{ error }}</span>
      <footer>
        <el-button :disabled="busy" @click="emit('close')">取消</el-button>
        <el-button type="primary" nativeType="submit" :loading="busy">{{ target ? "确认重置" : "确认修改" }}</el-button>
      </footer>
    </form>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { ElMessage } from "element-plus";
import http from "@/lib/http";
import { endLocalSession, type LocalAccount } from "@/stores/localAccount";

const props = defineProps<{ target?: LocalAccount }>();
const emit = defineEmits<{ close: [] }>();
const currentPassword = ref("");
const newPassword = ref("");
const repeatPassword = ref("");
const busy = ref(false);
const error = ref("");

async function submit() {
  if (busy.value) return;
  const target = props.target;
  if (!target && currentPassword.value.length < 8) error.value = "请填写完整的当前密码";
  else if (newPassword.value.length < 8 || newPassword.value.length > 128) error.value = "新密码长度须为 8 至 128 位";
  else if (newPassword.value !== repeatPassword.value) error.value = "两次输入的新密码不一致";
  else if (!target && currentPassword.value === newPassword.value) error.value = "新密码不能与当前密码相同";
  else error.value = "";
  if (error.value) return;
  busy.value = true;
  try {
    await http({
      method: "POST",
      url: target ? "/api/localAccounts/resetPassword" : "/api/localAccounts/changePassword",
      data: { newPassword: newPassword.value, ...(target ? { id: target.id } : { currentPassword: currentPassword.value }) },
    });
    if (!target) return endLocalSession();
    ElMessage.success("密码已重置");
    emit("close");
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "密码更新失败";
  } finally { busy.value = false; }
}
</script>

<style lang="scss" scoped>
.passwordForm {
  display: grid;
  gap: 16px;
  p { margin: 0; color: var(--el-text-color-secondary); line-height: 1.6; overflow-wrap: anywhere; }
  label { display: grid; gap: 6px; }
  .error { color: var(--el-color-danger); }
  footer { display: flex; justify-content: flex-end; }
}
</style>
