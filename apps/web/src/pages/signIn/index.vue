<template>
  <main class="signIn">
    <section class="signInPanel" aria-labelledby="signInTitle">
      <header class="signInHeader">
        <div class="brand"><img class="signInLogo" :src="logoUrl" alt="元镜视界" /></div>
        <h1 id="signInTitle">{{ registering ? "注册" : "登录" }}</h1>
      </header>
      <el-form v-if="!registering" class="signInForm" labelPosition="top" :disabled="submitting" @submit.prevent="submitLogin">
        <el-form-item label="手机号或邮箱">
          <el-input v-model="loginForm.account" autocomplete="username" placeholder="请输入手机号或邮箱" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="loginForm.password" type="password" autocomplete="current-password" showPassword placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="图形验证码">
          <div class="verificationRow">
            <el-input v-model="loginForm.captcha" autocomplete="off" placeholder="请输入计算结果" aria-label="图形验证码" />
            <el-button class="captchaButton" :class="{ captchaLoaded: !!captchaImage }" aria-label="刷新图形验证码" :icon="captchaImage ? undefined : IconRefresh" :loading="captchaLoading" @click="refreshCaptcha">
              <img v-if="captchaImage" :src="captchaImage" alt="图形验证码" />
              <span v-else>获取验证码</span>
            </el-button>
          </div>
        </el-form-item>
        <el-button class="submitButton" type="primary" nativeType="submit" :loading="submitting" :disabled="!loginReady">登录</el-button>
      </el-form>
      <el-form v-else class="signInForm" labelPosition="top" :disabled="submitting" @submit.prevent="submitRegister">
        <el-form-item label="手机号">
          <el-input v-model="registerForm.phone" autocomplete="tel" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="registerForm.nickname" autocomplete="nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="registerForm.password" type="password" autocomplete="new-password" showPassword placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="确认密码" :error="registerForm.confirmPassword && registerForm.confirmPassword !== registerForm.password ? '两次输入的密码不一致' : ''">
          <el-input v-model="registerForm.confirmPassword" type="password" autocomplete="new-password" showPassword placeholder="请再次输入密码" />
        </el-form-item>
        <el-form-item label="短信验证码">
          <div class="verificationRow">
            <el-input v-model="registerForm.verificationCode" autocomplete="one-time-code" placeholder="请输入短信验证码" aria-label="短信验证码" />
            <smsCodeButton :phone="registerForm.phone" :disabled="submitting" />
          </div>
        </el-form-item>
        <el-button class="submitButton" type="primary" nativeType="submit" :loading="submitting" :disabled="!registerReady">注册</el-button>
      </el-form>
      <div class="signInLinks">
        <button v-if="!registering" class="textLink" type="button" @click="forgotPasswordVisible = true">忘记密码</button>
        <button class="textLink" type="button" :disabled="submitting" @click="switchMode">{{ registering ? "已有账号，去登录" : "没有账号？注册账号" }}</button>
      </div>
    </section>
    <forgotPasswordDialog v-model="forgotPasswordVisible" :phone="loginForm.account" @reset="onPasswordReset" />
  </main>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { IconRefresh } from "@tabler/icons-vue";
import type { Captcha, Login } from "@toonflow/contracts/channel";
import http from "@/lib/http";
import { saveSettings, toonflowAccountToken } from "@/stores/settings";
import smsCodeButton from "@/components/settings/panels/account/smsCodeButton.vue";
const forgotPasswordDialog = defineAsyncComponent(() => import("@/components/settings/panels/account/forgotPasswordDialog.vue"));

const logoUrl = `${import.meta.env.BASE_URL}portal/assets/yuanjing-logo.png`;
const router = useRouter();
const registering = ref(false);
const loginForm = reactive({ account: "", password: "", captcha: "" });
const registerForm = reactive({ phone: "", nickname: "", password: "", confirmPassword: "", verificationCode: "" });
const captchaImage = ref("");
const originalCaptcha = ref("");
const captchaLoading = ref(false);
const submitting = ref(false);
const forgotPasswordVisible = ref(false);
let captchaRequest: AbortController | undefined;
let loginRequest: AbortController | undefined;
const loginReady = computed(() => !!loginForm.account.trim() && !!loginForm.password && !!loginForm.captcha.trim()
  && !!originalCaptcha.value && !captchaLoading.value && !submitting.value);
const registerReady = computed(() => !!registerForm.phone.trim() && !!registerForm.nickname.trim() && !!registerForm.password
  && registerForm.password === registerForm.confirmPassword && !!registerForm.verificationCode.trim() && !submitting.value);

watch(toonflowAccountToken, token => {
  if (token) void router.replace("/home");
}, { immediate: true });

function switchMode() {
  registering.value = !registering.value;
  loginForm.password = "";
  Object.assign(registerForm, { password: "", confirmPassword: "", verificationCode: "" });
  if (!registering.value) void refreshCaptcha();
}

async function refreshCaptcha() {
  captchaRequest?.abort();
  const request = new AbortController();
  captchaRequest = request;
  captchaLoading.value = true;
  captchaImage.value = "";
  originalCaptcha.value = "";
  loginForm.captcha = "";
  try {
    // 时间戳参数破坏各级缓存：验证码必须与本次下发的答案同批次，缓存命中会导致答案错位。
    const result = await http<Captcha>({ method: "GET", url: "/api/channel/user/getCaptcha", params: { v: Date.now() }, signal: request.signal });
    if (request.signal.aborted) return;
    captchaImage.value = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`;
    originalCaptcha.value = result.captcha;
  } catch (error) {
    if (!request.signal.aborted) ElMessage.error(error instanceof Error ? error.message : "获取图形验证码失败");
  } finally {
    if (captchaRequest === request) captchaLoading.value = false;
  }
}

async function submitLogin() {
  if (!loginReady.value) return;
  const request = new AbortController();
  loginRequest = request;
  submitting.value = true;
  try {
    const result = await http<Login>({
      method: "POST", url: "/api/channel/user/login", signal: request.signal,
      data: {
        userName: loginForm.account.trim(), password: loginForm.password,
        captcha: loginForm.captcha.trim(), originalCaptcha: originalCaptcha.value,
      },
    });
    const saved = await saveSettings(() => request.signal.aborted ? undefined : { toonflowAccount: result });
    if (!saved || request.signal.aborted) return;
    ElMessage.success("登录成功");
    await router.replace("/home");
  } catch (error) {
    if (!request.signal.aborted) {
      ElMessage.error(error instanceof Error ? error.message : "登录失败");
      void refreshCaptcha();
    }
  } finally {
    if (loginRequest === request) submitting.value = false;
  }
}

async function submitRegister() {
  if (!registerReady.value) return;
  const request = new AbortController();
  loginRequest = request;
  submitting.value = true;
  const phone = registerForm.phone.trim();
  try {
    await http({
      method: "POST", url: "/api/channel/user/register", signal: request.signal,
      data: {
        userName: registerForm.nickname.trim(), phone, password: registerForm.password,
        verificationCode: registerForm.verificationCode.trim(),
      },
    });
    if (request.signal.aborted) return;
    Object.assign(registerForm, { phone: "", nickname: "", password: "", confirmPassword: "", verificationCode: "" });
    loginForm.account = phone;
    loginForm.password = "";
    registering.value = false;
    ElMessage.success("注册成功，请登录");
    void refreshCaptcha();
  } catch (error) {
    if (!request.signal.aborted) ElMessage.error(error instanceof Error ? error.message : "注册失败");
  } finally {
    if (loginRequest === request) submitting.value = false;
  }
}

function onPasswordReset(phone: string) {
  loginForm.account = phone;
  loginForm.password = "";
  void refreshCaptcha();
}

onMounted(() => {
  void refreshCaptcha();
});

onBeforeUnmount(() => {
  captchaRequest?.abort();
  loginRequest?.abort();
});
</script>

<style lang="scss" scoped>
.signIn {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 100dvh;
  background: var(--el-bg-color);
  color: var(--el-text-color-primary);

  .signInPanel {
    width: min(360px, calc(100% - 48px));
    margin: auto;
    padding: 32px 0;
  }

  .signInHeader {
    margin-bottom: 16px;

    .brand {
      .signInLogo {
        display: block;
        width: 145px;
        height: auto;
        object-fit: contain;
      }
    }

    h1 {
      margin: 30px 0 8px;
      font-size: 27px;
      font-weight: 700;
      line-height: 1.3;
    }
  }

  .signInForm {
    display: grid;
    gap: 16px;

    :deep(.el-form-item) { margin-bottom: 0; }
    :deep(.el-form-item__label) { height: auto; margin-bottom: 7px; font-size: 14px; line-height: 20px; }
    :deep(.el-input__wrapper) { min-height: 42px; border-radius: 8px; background: var(--el-fill-color-blank); }

    .verificationRow {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 128px;
      gap: 12px;
      width: 100%;

      .captchaButton {
        height: 42px;
        margin: 0;
        padding: 0;
        border-radius: 8px;
        overflow: hidden;

        &.captchaLoaded {
          background: #fff;

          :deep(> span) { width: 100%; height: 100%; }
        }

        img { display: block; width: 100%; height: 100%; object-fit: contain; }
      }

      :deep(.smsCodeButton) { width: 100%; height: 42px; margin: 0; border-radius: 8px; }
    }

    .submitButton {
      width: 100%;
      height: 44px;
      margin: 4px 0 0;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 600;
    }
  }

  .signInLinks {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20px;

    .textLink {
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--el-color-primary);
      font-size: 14px;
      font-family: inherit;
      cursor: pointer;

      &:hover { opacity: 0.85; }
      &:disabled { opacity: 0.6; cursor: wait; }
      &:only-child { margin-inline: auto; }
    }
  }
}
</style>
