<template>
  <main
    :class="['signIn', { signInOverlay: overlay }]"
    :role="overlay ? 'dialog' : undefined"
    :aria-modal="overlay ? true : undefined"
    aria-labelledby="signInTitle"
    @click.self="overlay && closeAuth()"
    @keydown.esc="overlay && closeAuth()"
  >
    <section class="accountAuthPanel" aria-labelledby="signInTitle">
      <button class="accountAuthClose" type="button" :aria-label="overlay ? '关闭' : '返回官网'" @click="closeAuth">×</button>
      <img class="accountAuthLogo" :src="logoUrl" alt="元镜视界 META-MIRROR" />
      <h1 id="signInTitle">{{ registering ? "注册" : "登录" }}</h1>
      <form v-if="!registering" @submit.prevent="submitLogin">
        <label>手机号或邮箱
          <input v-model="loginForm.account" autocomplete="username" placeholder="请输入手机号或邮箱" :disabled="submitting" />
        </label>
        <label>密码
          <span class="passwordRow">
            <input v-model="loginForm.password" :type="loginPasswordVisible ? 'text' : 'password'" autocomplete="current-password" placeholder="请输入密码" :disabled="submitting" />
            <button class="passwordToggle" type="button" :aria-label="loginPasswordVisible ? '隐藏密码' : '显示密码'" :aria-pressed="loginPasswordVisible" :disabled="submitting" @click="loginPasswordVisible = !loginPasswordVisible">
              <icon-eye-off v-if="loginPasswordVisible" :size="18" />
              <icon-eye v-else :size="18" />
            </button>
          </span>
        </label>
        <label>图形验证码
          <span class="captchaRow">
            <input v-model="loginForm.captcha" autocomplete="off" placeholder="请输入计算结果" aria-label="图形验证码" :disabled="submitting" />
            <button class="captchaImage" type="button" aria-label="刷新图形验证码" title="点击刷新验证码" :disabled="submitting || captchaLoading" @click="refreshCaptcha">
              <img v-if="captchaImage" :src="captchaImage" alt="图形验证码" />
              <span v-else>{{ captchaLoading ? "加载中…" : "获取验证码" }}</span>
            </button>
          </span>
        </label>
        <p v-if="formError" class="accountAuthError" role="alert">{{ formError }}</p>
        <button class="accountAuthSubmit" type="submit" :disabled="!loginReady">{{ submitting ? "处理中…" : "登录" }}</button>
      </form>
      <form v-else @submit.prevent="submitRegister">
        <label>手机号
          <input v-model="registerForm.phone" autocomplete="tel" placeholder="请输入手机号" :disabled="submitting" />
        </label>
        <label>昵称
          <input v-model="registerForm.nickname" autocomplete="nickname" placeholder="请输入昵称" :disabled="submitting" />
        </label>
        <label>密码
          <input v-model="registerForm.password" type="password" autocomplete="new-password" placeholder="请输入密码" :disabled="submitting" />
        </label>
        <label>确认密码
          <input v-model="registerForm.confirmPassword" type="password" autocomplete="new-password" placeholder="请再次输入密码" :disabled="submitting" />
        </label>
        <label>短信验证码
          <span class="captchaRow smsRow">
            <input v-model="registerForm.verificationCode" autocomplete="one-time-code" placeholder="请输入短信验证码" aria-label="短信验证码" :disabled="submitting" />
            <smsCodeButton :phone="registerForm.phone" :disabled="submitting" :visible="true" />
          </span>
        </label>
        <p v-if="registerForm.confirmPassword && registerForm.confirmPassword !== registerForm.password" class="accountAuthError" role="alert">两次输入的密码不一致</p>
        <p v-else-if="formError" class="accountAuthError" role="alert">{{ formError }}</p>
        <button class="accountAuthSubmit" type="submit" :disabled="!registerReady">{{ submitting ? "处理中…" : "注册" }}</button>
      </form>
      <div class="accountAuthSwitch">
        <button v-if="!registering" type="button" :disabled="submitting" @click="forgotPasswordVisible = true">忘记密码</button>
        <button type="button" :disabled="submitting" @click="switchMode">{{ registering ? "已有账号，去登录" : "没有账号，去注册" }}</button>
      </div>
    </section>
    <forgotPasswordDialog v-model="forgotPasswordVisible" :phone="loginForm.account" @reset="onPasswordReset" />
  </main>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { IconEye, IconEyeOff } from "@tabler/icons-vue";
import type { Captcha, Login } from "@toonflow/contracts/channel";
import http from "@/lib/http";
import { loadSettings, saveSettings, toonflowAccountToken } from "@/stores/settings";
import smsCodeButton from "@/components/settings/panels/account/smsCodeButton.vue";
const forgotPasswordDialog = defineAsyncComponent(() => import("@/components/settings/panels/account/forgotPasswordDialog.vue"));

const props = withDefaults(defineProps<{ overlay?: boolean; startRegister?: boolean }>(), { overlay: false, startRegister: false });
const emit = defineEmits<{ close: [] }>();
const overlay = computed(() => props.overlay);
const logoUrl = `${import.meta.env.BASE_URL}portal/assets/yuanjing-logo.png`;
const router = useRouter();
const registering = ref(props.startRegister);
const settingsLoaded = ref(false);
const loginForm = reactive({ account: "", password: "", captcha: "" });
const registerForm = reactive({ phone: "", nickname: "", password: "", confirmPassword: "", verificationCode: "" });
const captchaImage = ref("");
const originalCaptcha = ref("");
const captchaLoading = ref(false);
const submitting = ref(false);
const formError = ref("");
const forgotPasswordVisible = ref(false);
const loginPasswordVisible = ref(false);
let captchaRequest: AbortController | undefined;
let loginRequest: AbortController | undefined;
const loginReady = computed(() => settingsLoaded.value && !!loginForm.account.trim() && !!loginForm.password && !!loginForm.captcha.trim()
  && !!originalCaptcha.value && !captchaLoading.value && !submitting.value);
const registerReady = computed(() => settingsLoaded.value && !!registerForm.phone.trim() && !!registerForm.nickname.trim() && !!registerForm.password
  && registerForm.password === registerForm.confirmPassword && !!registerForm.verificationCode.trim() && !submitting.value);

function enterHome() {
  // 门户和创作端是两套应用。门户里的 vue-router 改 hash 不会触发 hashchange，页面会停在空白的 #/home，必须整页重载才会挂上创作端。
  if (overlay.value || document.documentElement.dataset.boot === "portal") {
    if (location.hash === "#/home") location.reload();
    else window.location.hash = "#/home";
    return;
  }
  void router.replace("/home");
}

watch(toonflowAccountToken, token => {
  if (token) enterHome();
}, { immediate: true });

function goPortal() {
  window.location.hash = "#/portal";
}

function closeAuth() {
  if (overlay.value) {
    emit("close");
    return;
  }
  goPortal();
}

function switchMode() {
  registering.value = !registering.value;
  formError.value = "";
  loginForm.password = "";
  loginPasswordVisible.value = false;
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
    if (!request.signal.aborted) {
      formError.value = error instanceof Error ? error.message : "获取图形验证码失败";
      ElMessage.error(formError.value);
    }
  } finally {
    if (captchaRequest === request) captchaLoading.value = false;
  }
}

async function submitLogin() {
  if (!loginReady.value) return;
  const request = new AbortController();
  loginRequest = request;
  submitting.value = true;
  formError.value = "";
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
    enterHome();
  } catch (error) {
    if (!request.signal.aborted) {
      formError.value = error instanceof Error ? error.message : "登录失败";
      ElMessage.error(formError.value);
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
  formError.value = "";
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
    if (!request.signal.aborted) {
      formError.value = error instanceof Error ? error.message : "注册失败";
      ElMessage.error(formError.value);
    }
  } finally {
    if (loginRequest === request) submitting.value = false;
  }
}

function onPasswordReset(phone: string) {
  loginForm.account = phone;
  loginForm.password = "";
  formError.value = "";
  void refreshCaptcha();
}

onMounted(async () => {
  if (overlay.value) document.body.classList.add("signInOverlayOpen");
  try {
    await loadSettings();
    settingsLoaded.value = true;
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "读取设置失败";
  }
  if (!registering.value) void refreshCaptcha();
});

onBeforeUnmount(() => {
  document.body.classList.remove("signInOverlayOpen");
  captchaRequest?.abort();
  loginRequest?.abort();
});
</script>

<style lang="scss" scoped>
:global(body.signInOverlayOpen) { overflow: hidden; }

.signIn {
  display: grid;
  place-items: center;
  min-height: 100dvh;
  padding: 16px;
  background: rgba(22, 39, 48, 0.48);
  backdrop-filter: blur(5px);
  color: #22343e;
  color-scheme: light;

  &.signInOverlay {
    position: fixed;
    inset: 0;
    z-index: 1200;
  }

  .accountAuthPanel {
    position: relative;
    box-sizing: border-box;
    width: min(100%, 490px);
    max-height: calc(100dvh - 32px);
    overflow: auto;
    padding: clamp(24px, 5vw, 38px);
    border: 1px solid #cce1e1;
    border-radius: 22px;
    background:
      radial-gradient(ellipse at 90% 85%, #bce3ec35, transparent 65%),
      radial-gradient(ellipse at 0% 0%, #d3ebe5, transparent 72%),
      #f1f7f5;
    box-shadow: 0 24px 75px #173c4a38;
  }

  .accountAuthLogo {
    display: block;
    width: 180px;
    height: auto;
    margin: 0 auto 30px;
  }

  .accountAuthClose {
    position: absolute;
    top: 16px;
    right: 18px;
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 50%;
    background: #dcece8;
    color: #536975;
    font-size: 25px;
    cursor: pointer;

    &:hover {
      background: #c9e3dd;
      color: #225d5a;
    }
  }

  h1 {
    margin: 0 0 22px;
    color: #22343e;
    font-size: 32px;
    font-weight: 700;
    line-height: 1.2;
  }

  form,
  label {
    display: grid;
  }

  form {
    gap: 17px;
  }

  label {
    gap: 8px;
    color: #354b56;
    font-size: 16px;
    font-weight: 650;
    line-height: 1.4;
  }

  input {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    height: 48px;
    padding: 0 13px;
    border: 1px solid #c4d9da;
    border-radius: 10px;
    outline: none;
    background: #f8fbfa;
    color: #22343e;
    font: inherit;
    font-size: 15px;
    font-weight: 400;

    &::placeholder { color: #788b93; }
    &:focus {
      border-color: #2cafa7;
      box-shadow: 0 0 0 2px #2cafa72b;
    }
    &:disabled { opacity: 0.7; }
  }

  .passwordRow {
    position: relative;
    display: block;

    input { padding-right: 44px; }

    .passwordToggle {
      position: absolute;
      top: 50%;
      right: 8px;
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: #536975;
      cursor: pointer;
      transform: translateY(-50%);

      &:hover { color: #225d5a; }
      &:disabled {
        opacity: 0.6;
        cursor: wait;
      }
    }
  }

  .captchaRow {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 116px;
    gap: 10px;
  }

  .smsRow {
    grid-template-columns: minmax(0, 1fr) 128px;
  }

  .captchaImage {
    height: 48px;
    overflow: hidden;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: #e4edf6;
    color: #25466d;
    cursor: pointer;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  .smsRow :deep(.smsCodeButton) {
    width: 100%;
    height: 48px;
    margin: 0;
    padding: 0 8px;
    border: 1px solid #c4d9da;
    border-radius: 10px;
    background: #f8fbfa;
    color: #087f83;
    font-size: 13px;
    font-weight: 650;
  }

  .accountAuthSubmit {
    min-height: 50px;
    margin-top: 3px;
    border: 0;
    border-radius: 11px;
    background: linear-gradient(110deg, #08a4dd, #2cafa7, #41b586);
    color: #fff;
    font-size: 17px;
    font-weight: 700;
    cursor: pointer;

    &:hover { filter: brightness(1.05); }
    &:disabled {
      opacity: 0.7;
      cursor: wait;
    }
  }

  .accountAuthError {
    margin: 0;
    color: #b43c36;
    font-size: 13px;
  }

  .accountAuthSwitch {
    display: flex;
    justify-content: center;
    gap: 18px;
    margin-top: 20px;

    button {
      padding: 4px;
      border: 0;
      background: transparent;
      color: #087f83;
      font-size: 15px;
      font-family: inherit;
      cursor: pointer;

      &:hover { text-decoration: underline; }
      &:disabled {
        opacity: 0.6;
        cursor: wait;
      }
    }
  }

  button:focus-visible {
    outline: 2px solid #168d88;
    outline-offset: 3px;
  }
}

@media (max-width: 420px) {
  .signIn {
    .accountAuthPanel { padding: 24px 20px; }
    .captchaRow { grid-template-columns: minmax(0, 1fr) 100px; }
    .smsRow { grid-template-columns: minmax(0, 1fr) 112px; }
  }
}
</style>
