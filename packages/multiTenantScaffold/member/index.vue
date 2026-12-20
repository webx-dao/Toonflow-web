<template>
  <main class="userWeb">
    <section class="authContent" aria-labelledby="authTitle">
      <header class="authHeader">
        <div v-if="logoUrl" class="brand"><img :class="{ customLogo }" :src="logoUrl" :alt="siteName || '元镜视界'" /></div>
        <h1 id="authTitle">{{ admin ? translate("登录管理后台") : mode === "login" ? translate("登录") : translate("注册") }}</h1>
      </header>
      <el-alert v-if="notice" class="notice" :title="translate('站点维护中')" :description="notice" type="warning" :closable="false" showIcon />
      <el-alert v-if="sessionExpired" class="notice" :title="translate('账号登录已失效，请重新登录')" type="warning" :closable="false" showIcon />
      <el-form class="authForm"
        labelPosition="top" hideRequiredAsterisk :disabled="busy" :aria-busy="busy" novalidate @submit.prevent="submit">
        <el-form-item :label="translate('用户名')" for="userAccount" :error="userNameError" required>
          <el-input id="userAccount" ref="userNameInput" v-model="userName" name="username" autocomplete="username"
            :placeholder="translate('请输入用户名')" aria-required="true" :maxlength="64" />
        </el-form-item>
        <el-form-item :label="translate('密码')" for="userPassword" :error="passwordError" required>
          <el-input id="userPassword" ref="passwordInput" v-model="password" name="password" type="password" showPassword
            :placeholder="translate('请输入 8 至 128 位密码')"
            aria-required="true" :autocomplete="mode === 'register' ? 'new-password' : 'current-password'" :minlength="8" :maxlength="128" />
        </el-form-item>
        <el-form-item v-if="mode === 'register'" :label="translate('确认密码')" for="userPasswordConfirm" :error="confirmationError" required>
          <el-input id="userPasswordConfirm" ref="confirmationInput" v-model="passwordConfirm" type="password" showPassword
            :placeholder="translate('请再次输入密码')" autocomplete="new-password" aria-required="true" :minlength="8" :maxlength="128" />
        </el-form-item>
        <captchaField :key="mode" ref="captchaInput" :action="mode" @input="requestError = ''" />
        <el-alert v-if="requestError" class="requestError" :title="requestError" type="error" :closable="false" showIcon />
        <el-button class="submitButton" type="primary" nativeType="submit" :loading="busy" :disabled="busy || !captchaInput?.ready">{{ admin ? translate("登录管理后台") : mode === "login" ? translate("登录") : translate("注册") }}</el-button>
        <button v-if="registrationEnabled && !admin" class="switchMode" type="button" :disabled="busy" @click="switchMode(mode === 'login' ? 'register' : 'login')">
          {{ mode === "login" ? translate("没有账号？注册账号") : translate("已有账号，去登录") }}
        </button>
      </el-form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { translate } from "@toonflow/i18n/vue";
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import { ElAlert, ElButton, ElForm, ElFormItem, ElInput, type InputInstance } from "element-plus";
import captchaField from "./captchaField.vue";
import type { UserIdentity, UserRequest } from "./types";
import "element-plus/es/components/alert/style/css";
import "element-plus/es/components/button/style/css";
import "element-plus/es/components/form/style/css";
import "element-plus/es/components/form-item/style/css";
import "element-plus/es/components/input/style/css";

// 站点名称留空时显示默认名称；自定义标识按原样显示，不套用默认标识的反色处理。
// notice 是创作端维护时显示在登录表单上方的说明；管理员照常登录，成员登录后看到维护页。
// sessionExpired 表示成员是因会话失效（被禁用、密码被重置或到期）被刷回登录页的，服务端不告诉具体原因，这里只说登录已失效。
const props = defineProps<{ request: UserRequest; logoUrl?: string; siteName?: string; customLogo?: boolean; admin?: boolean; registrationEnabled: boolean; notice?: string; sessionExpired?: boolean }>();
const emit = defineEmits<{ authenticated: [user: UserIdentity] }>();
const mode = ref<"login" | "register">("login");
const userName = ref("");
const password = ref("");
const passwordConfirm = ref("");
const busy = ref(false);
const userNameError = ref("");
const passwordError = ref("");
const confirmationError = ref("");
const requestError = ref("");
const userNameInput = ref<InputInstance>();
const passwordInput = ref<InputInstance>();
const confirmationInput = ref<InputInstance>();
const captchaInput = ref<InstanceType<typeof captchaField>>();
const controller = new AbortController();

watch(() => props.registrationEnabled, enabled => {
  if (enabled || mode.value !== "register") return;
  mode.value = "login";
  password.value = passwordConfirm.value = "";
});

watch([userName, password, passwordConfirm], () => {
  userNameError.value = "";
  passwordError.value = "";
  confirmationError.value = "";
  requestError.value = "";
});

async function switchMode(value: unknown) {
  if (busy.value || !props.registrationEnabled || value === mode.value || (value !== "login" && value !== "register")) return;
  mode.value = value;
  password.value = "";
  passwordConfirm.value = "";
  userNameError.value = "";
  passwordError.value = "";
  confirmationError.value = "";
  requestError.value = "";
  await nextTick();
  userNameInput.value?.focus();
}

async function submit() {
  if (busy.value) return;
  if (mode.value === "register" && !props.registrationEnabled) return;
  const name = userName.value.trim();
  if (!name || name.length > 64) {
    userNameError.value = translate("账号长度应为 1 到 64 个字符");
    userNameInput.value?.focus();
    return;
  }
  if (/[\s\u0000-\u001f\u007f]/.test(name)) {
    userNameError.value = translate("账号不能包含空白或控制字符");
    userNameInput.value?.focus();
    return;
  }
  if (password.value.length < 8 || password.value.length > 128) {
    passwordError.value = translate("密码长度应为 8 到 128 个字符");
    passwordInput.value?.focus();
    return;
  }
  if (mode.value === "register" && password.value !== passwordConfirm.value) {
    confirmationError.value = translate("两次输入的密码不一致");
    confirmationInput.value?.focus();
    return;
  }
  const solved = captchaInput.value?.read();
  if (!solved) return;
  busy.value = true;
  requestError.value = "";
  try {
    const result = await props.request<{ user: UserIdentity }>({
      method: "POST", url: `/api/multiTenant/${mode.value}`, data: { userName: name, password: password.value, captcha: solved.captcha, captchaToken: solved.token }, signal: controller.signal,
    });
    password.value = "";
    passwordConfirm.value = "";
    emit("authenticated", result.user);
  } catch (cause) {
    if (controller.signal.aborted) return;
    requestError.value = cause instanceof Error ? cause.message : translate("账号操作失败，请重试");
    captchaInput.value?.refresh();
  } finally { busy.value = false; }
}

onBeforeUnmount(() => {
  controller.abort();
  password.value = "";
  passwordConfirm.value = "";
});
</script>

<style lang="scss" scoped>
.userWeb {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 100svh;
  background: var(--el-bg-color);
  color: var(--el-text-color-primary);
  font-family: var(--el-font-family), "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;

  .authContent {
    margin: auto;
    width: min(360px, calc(100% - 48px));
    min-width: 0;
    padding: 32px 0;
    overflow-wrap: anywhere;

    .authHeader {
      margin-bottom: 16px;

      .brand {
        img {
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

    .notice, .requestError {
      align-items: flex-start;
      :deep(.el-alert__description), :deep(.el-alert__title) { white-space: pre-line; line-height: 1.55; }
    }
    .notice { margin-bottom: 16px; }

    .authForm {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;

      :deep(.el-form-item) {
        min-width: 0;
        margin: 0;
        .el-form-item__label { height: auto; margin-bottom: 7px; font-size: 14px; line-height: 20px; }
        .el-input__wrapper { min-height: 42px; border-radius: 8px; background: var(--el-fill-color-blank); }
        .el-input__inner {
          font-family: inherit;
          &:-webkit-autofill {
            box-shadow: 0 0 0 100px var(--el-fill-color-blank) inset;
            -webkit-text-fill-color: var(--el-text-color-primary);
            caret-color: var(--el-text-color-primary);
          }
        }
        .el-form-item__error { position: static; padding-top: 6px; line-height: 1.5; }
      }

      .submitButton {
        width: 100%;
        height: 44px;
        margin: 4px 0 0;
        border-radius: 8px;
        font-size: 15px;
        font-weight: 600;
      }

      .switchMode {
        display: block;
        margin: 4px auto 0;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--el-color-primary);
        font-size: 14px;
        font-family: inherit;
        cursor: pointer;

        &:disabled { opacity: 0.6; cursor: wait; }
      }
    }
  }
}
</style>
