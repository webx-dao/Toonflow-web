<template>
  <main class="signIn">
    <section class="signInCard" aria-label="登录">
      <header class="signInHeader">
        <img class="signInLogo" :src="logoUrl" alt="元镜视界" />
      </header>
      <el-button v-if="loggedIn" class="enterStudio" type="primary" plain @click="enterStudio">已登录，进入短视频</el-button>
      <el-form class="signInForm" labelPosition="top" :disabled="submitting" @submit.prevent="submitLogin">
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
        <div class="signInActions">
          <el-button link type="primary" @click="forgotPasswordVisible = true">忘记密码</el-button>
          <el-button class="submitButton" type="primary" nativeType="submit" :loading="submitting" :disabled="!loginReady">登录</el-button>
        </div>
      </el-form>
      <button class="backPortal" type="button" @click="openPortal">返回官网首页</button>
    </section>
    <forgotPasswordDialog v-model="forgotPasswordVisible" :phone="loginForm.account" @reset="onPasswordReset" />
  </main>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { IconRefresh } from "@tabler/icons-vue";
import type { Captcha, Login } from "@toonflow/server/channel";
import http from "@/lib/http";
import { saveSettings, toonflowAccountToken } from "@/stores/settings";
const forgotPasswordDialog = defineAsyncComponent(() => import("@/components/settings/panels/account/forgotPasswordDialog.vue"));

const logoUrl = `${import.meta.env.BASE_URL}portal/assets/yuanjing-logo.png`;
const router = useRouter();
const loginForm = reactive({ account: "", password: "", captcha: "" });
const captchaImage = ref("");
const originalCaptcha = ref("");
const captchaLoading = ref(false);
const submitting = ref(false);
const forgotPasswordVisible = ref(false);
let captchaRequest: AbortController | undefined;
let loginRequest: AbortController | undefined;
const loginReady = computed(() => !!loginForm.account.trim() && !!loginForm.password && !!loginForm.captcha.trim()
  && !!originalCaptcha.value && !captchaLoading.value && !submitting.value);
const loggedIn = computed(() => !!toonflowAccountToken.value);

function enterStudio() {
  void router.replace("/home");
}

function openPortal() {
  window.location.hash = "#/portal";
  window.location.reload();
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
    const result = await http<Captcha>({ method: "GET", url: "/api/channel/user/getCaptcha", signal: request.signal });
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
  place-items: center;
  min-height: 100dvh;
  padding: 24px;
  background: var(--el-bg-color);

  .signInCard {
    width: min(440px, 100%);
    padding: 32px 28px 24px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: calc(var(--ui-radius) * 1.25);
    background: var(--el-bg-color-overlay);
  }

  .signInHeader {
    display: flex;
    justify-content: center;
    margin-bottom: 24px;

    .signInLogo {
      display: block;
      width: 148px;
      height: 34px;
      object-fit: contain;
    }
  }

  .enterStudio {
    width: 100%;
    margin-bottom: 16px;
  }

  .signInForm {
    display: grid;
    gap: 16px;

    :deep(.el-form-item) { margin-bottom: 0; }
    :deep(.el-form-item__label) { height: auto; margin-bottom: 6px; font-size: 12px; line-height: 18px; }

    .verificationRow {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 116px;
      gap: 8px;
      width: 100%;

      .captchaButton {
        height: 36px;
        margin: 0;
        padding: 0;
        overflow: hidden;

        &.captchaLoaded {
          background: #fff;

          :deep(> span) { width: 100%; height: 100%; }
        }

        img { display: block; width: 100%; height: 100%; object-fit: contain; }
      }
    }

    .signInActions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .submitButton { min-width: 112px; height: 36px; margin: 0; }
  }

  .backPortal {
    margin-top: 20px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--el-text-color-secondary);
    font-size: 13px;
    cursor: pointer;

    &:hover { color: var(--el-color-primary); }
  }
}
</style>
