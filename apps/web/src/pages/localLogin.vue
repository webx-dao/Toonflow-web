<template>
  <main class="loginPage" :class="{ resume }">
    <form class="loginPanel" @submit.prevent="submit">
      <p v-if="resume" class="hint">重新登录原账号可保留当前页面。请检查保存状态，失败的操作需要手动重试。</p>
      <template v-else>
        <div class="brand"><img :src="logoUrl" alt="元镜视界" /></div>
        <h1>{{ registering ? "注册" : "登录" }}</h1>
      </template>
      <label>用户名<input v-model.trim="userName" required :readonly="resume" maxlength="64" autocomplete="username" placeholder="请输入用户名" /></label>
      <label v-if="registering">邮箱<input v-model.trim="email" required type="email" maxlength="254" autocomplete="email" placeholder="请输入邮箱" /></label>
      <div class="passwordField">
        <label for="password">密码</label>
        <input id="password" v-model="password" required :type="passwordVisible ? 'text' : 'password'" minlength="8" maxlength="128"
          :autocomplete="registering ? 'new-password' : 'current-password'" spellcheck="false" autocapitalize="off" placeholder="请输入 8 至 128 位密码" />
        <button type="button" :aria-label="passwordVisible ? '隐藏密码' : '显示密码'" aria-controls="password"
          @mousedown.prevent @click="passwordVisible = !passwordVisible">
          <icon-eye-off v-if="passwordVisible" :size="19" aria-hidden="true" />
          <icon-eye v-else :size="19" aria-hidden="true" />
        </button>
      </div>
      <div v-if="registering" class="passwordField">
        <label for="confirmPassword">确认密码</label>
        <input id="confirmPassword" ref="confirmInput" v-model="confirmPassword" required :type="confirmVisible ? 'text' : 'password'"
          maxlength="128" autocomplete="new-password" spellcheck="false" autocapitalize="off"
          placeholder="请再次输入密码" :aria-invalid="passwordMismatch" :aria-describedby="passwordMismatch ? 'formError' : undefined"
          @blur="confirmChecked = true" />
        <button type="button" :aria-label="confirmVisible ? '隐藏确认密码' : '显示确认密码'" aria-controls="confirmPassword"
          @mousedown.prevent @click="confirmVisible = !confirmVisible">
          <icon-eye-off v-if="confirmVisible" :size="19" aria-hidden="true" />
          <icon-eye v-else :size="19" aria-hidden="true" />
        </button>
      </div>
      <div class="captchaRow">
        <label>验证码<input v-model="answer" required :disabled="!challenge || busy" inputmode="numeric" autocomplete="off" maxlength="5" pattern="[0-9]{5}" placeholder="5 位数字" /></label>
        <button type="button" title="点击更换验证码" aria-label="更换验证码" :disabled="busy || refreshing" @click="refresh()">
          <img v-if="challenge" :src="challenge.image" alt="图形验证码" />
          <span v-else>{{ refreshing ? "加载中…" : "重新获取" }}</span>
        </button>
      </div>
      <div id="formError" class="error" role="alert">{{ passwordMismatch ? "两次输入的密码不一致，请重新确认" : error }}</div>
      <button class="submit" type="submit" :disabled="busy || !challenge">{{ busy ? "请稍候…" : registering ? "注册并进入创作台" : "登录" }}</button>
      <button v-if="resume" class="switch" type="button" :disabled="busy" @click="leavePage">放弃未保存的修改，返回登录页</button>
      <button v-if="!resume && registrationEnabled" class="switch" type="button" :disabled="busy || refreshing" @click="toggle">{{ registering ? "已有账号，去登录" : "没有账号？注册账号" }}</button>
    </form>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { IconEye, IconEyeOff } from "@tabler/icons-vue";
import http from "@/lib/http";
import { localAccount, acceptLocalAccount, observeRegistration, registrationEnabled, type LocalAccount } from "@/stores/localAccount";

const props = defineProps<{ resume?: boolean }>();
const logoUrl = `${import.meta.env.BASE_URL}portal/assets/yuanjing-logo.png`;
const registering = ref(false);
const userName = ref(props.resume ? localAccount.value?.userName ?? "" : "");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const passwordVisible = ref(false);
const confirmVisible = ref(false);
const confirmInput = ref<HTMLInputElement>();
const confirmChecked = ref(false);
const passwordMismatch = computed(() => registering.value && confirmChecked.value && password.value !== confirmPassword.value);
const answer = ref("");
type Challenge = { captchaId: string; image: string; validForMs: number };
const challenge = ref<Challenge>();
const refreshing = ref(false);
const busy = ref(false);
const error = ref("");

let expiryTimer: number | undefined;
const lifetime = new AbortController();
const stopRegistration = props.resume ? undefined : observeRegistration();
onMounted(() => refresh());
onBeforeUnmount(() => {
  stopRegistration?.();
  lifetime.abort();
  window.clearTimeout(expiryTimer);
});

async function refresh(message = "") {
  window.clearTimeout(expiryTimer);
  error.value = message;
  refreshing.value = true;
  answer.value = "";
  challenge.value = undefined;
  try {
    const requestedAt = Date.now();
    const result = await http<Challenge>({ method: "GET", url: "/api/localAccounts/captcha", signal: lifetime.signal });
    challenge.value = result;
    expiryTimer = window.setTimeout(() => {
      challenge.value = undefined;
      answer.value = "";
      error.value = "验证码已过期，请重新获取";
    }, result.validForMs - (Date.now() - requestedAt));
  } catch (cause) { error.value = cause instanceof Error ? cause.message : "验证码加载失败"; }
  finally { refreshing.value = false; }
}

function changeMode(register: boolean) {
  registering.value = register;
  password.value = confirmPassword.value = error.value = "";
  passwordVisible.value = confirmVisible.value = false;
  confirmChecked.value = false;
}

watch(registrationEnabled, enabled => {
  if (enabled || !registering.value) return;
  changeMode(false);
  email.value = answer.value = "";
  error.value = "注册已关闭，已有账号仍可登录";
});

function toggle() {
  changeMode(!registering.value);
  void refresh();
}

function leavePage() {
  if (window.confirm("确定放弃未保存的修改并返回登录页？")) window.location.reload();
}

async function submit() {
  if (busy.value || !challenge.value) return;
  const name = userName.value.normalize("NFKC");
  if (!name || name.length > 64 || name.toLowerCase().length > 64 || /[\s\u0000-\u001f\u007f]/.test(name)) {
    error.value = "用户名须为 1 至 64 个字符，不能包含空格或控制字符";
    return;
  }
  if (registering.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = "请输入完整的邮箱地址";
    return;
  }
  confirmChecked.value = true;
  if (passwordMismatch.value) {
    confirmInput.value?.focus();
    return;
  }
  busy.value = true;
  window.clearTimeout(expiryTimer);
  error.value = "";
  try {
    const account = await http<LocalAccount>({
      method: "POST",
      url: registering.value ? "/api/localAccounts/register" : "/api/localAccounts/login",
      signal: lifetime.signal,
      data: {
        userName: userName.value, password: password.value, captcha: answer.value, captchaId: challenge.value.captchaId,
        ...(registering.value ? { email: email.value } : {}),
      },
    });
    if (props.resume) acceptLocalAccount(account);
    else window.location.reload();
  } catch (cause) {
    if (lifetime.signal.aborted) return;
    await refresh(cause instanceof Error ? cause.message : "提交失败，请重试");
    busy.value = false;
  }
}
</script>

<style lang="scss" scoped>
.loginPage {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  height: 100dvh;
  overflow: auto;
  background: var(--el-bg-color);
  color: var(--el-text-color-primary);

  &.resume {
    height: auto;
    .loginPanel { width: 100%; padding: 0; }
  }

  .loginPanel {
    width: min(360px, calc(100% - 48px));
    margin: auto;
    padding: 32px 0;

    .brand {
      img { display: block; width: 145px; height: auto; }
    }
    h1 { margin: 30px 0 8px; font-size: 27px; }
    .hint { margin: 0 0 24px; font-size: 14px; color: var(--el-text-color-secondary); }
    label { display: grid; gap: 7px; margin-top: 16px; font-size: 14px; min-width: 0; }
    input {
      box-sizing: border-box; width: 100%; min-width: 0; height: 42px; padding: 0 12px; border-radius: 8px;
      background: var(--el-fill-color-blank); border: 1px solid var(--el-border-color); color: inherit; font: inherit;
      &:focus { outline: 2px solid var(--el-color-primary); }
      &[aria-invalid="true"] { border-color: var(--el-color-danger); outline-color: var(--el-color-danger); }
    }
    button { padding: 0; cursor: pointer; background: transparent; border: 0; font-size: 14px; font-family: inherit; color: var(--el-color-primary);
      &:disabled { opacity: 0.6; cursor: wait; }
    }
    .passwordField {
      position: relative;
      display: grid;
      gap: 7px;

      input {
        padding-inline-end: 46px;
        &::-ms-reveal { display: none; }
      }
      button {
        position: absolute;
        inset-inline-end: 1px;
        bottom: 1px;
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        border-radius: 7px;
        color: var(--el-text-color-regular);
        &:hover { color: var(--el-color-primary); }
        &:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: -3px; }
      }
    }
    .captchaRow { display: grid; grid-template-columns: 1fr 128px; gap: 12px; align-items: end;
      button { height: 42px; }
    }
    .error { min-height: 20px; padding: 7px 0; color: var(--el-color-danger); font-size: 13px; }
    .submit { width: 100%; height: 44px; color: white; border-radius: 8px; background: var(--el-color-primary); font-size: 15px; font-weight: 600; }
    .switch { display: block; margin: 20px auto 0; }
  }
}
</style>
