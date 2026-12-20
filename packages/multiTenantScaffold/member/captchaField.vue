<template>
  <el-form-item class="captchaField" :label="translate('图形验证码')" for="loginCaptcha" :error="error" required>
    <div class="captchaRow">
      <el-input id="loginCaptcha" ref="input" v-model="captcha" autocomplete="off" :spellcheck="false" :maxlength="4"
        :placeholder="translate('请输入 4 个字母')" :readonly="!ready" aria-required="true" @input="onInput" />
      <el-button class="captchaButton" nativeType="button" :loading="!!image && !ready" :aria-label="translate('刷新图形验证码')"
        :title="translate('刷新图形验证码')" @click="refresh">
        <img v-if="image" v-show="ready" :src="image" referrerpolicy="same-origin" :alt="translate('图形验证码')"
          @load="ready = true" @error="image = ''; error = translate('获取图形验证码失败')" />
        <template v-else>{{ translate("获取验证码") }}</template>
      </el-button>
    </div>
  </el-form-item>
</template>

<script setup lang="ts">
import { translate } from "@toonflow/i18n/vue";
import { ref } from "vue";
import { ElButton, ElFormItem, ElInput, type InputInstance } from "element-plus";
import { adminEntryPath } from "../admin/routes";

const props = defineProps<{ action: "login" | "register" }>();
const emit = defineEmits<{ input: [] }>();
const input = ref<InputInstance>();
const captcha = ref("");
const image = ref("");
const ready = ref(false);
const error = ref("");
// 加密答案票据，随验证码图片一起从响应头返回。提交时带给服务端，彻底不依赖 Cookie（CDN 可能剥离 Set-Cookie）。
const token = ref("");

async function refresh() {
  ready.value = false;
  captcha.value = error.value = "";
  token.value = "";
  const url = `${adminEntryPath()}/api/multiTenant/captcha?action=${props.action}&v=${Date.now()}`;
  try {
    const response = await fetch(url, { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    token.value = response.headers.get("X-Captcha-Token") ?? "";
    // 把 SVG 直接内联显示，保证图片与票据来自同一次响应；即便没有票据头，Cookie 通道仍可工作。
    image.value = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await response.text())}`;
  } catch {
    // 极端降级：fetch 不可用时退回传统 <img src>，由 Cookie 通道完成校验。
    image.value = url;
    token.value = "";
  }
}

function onInput() {
  error.value = "";
  emit("input");
}

function read() {
  if (!ready.value) return;
  if (!/^[a-zA-Z]{4}$/.test(captcha.value)) {
    error.value = translate("请输入 4 个英文字母，不区分大小写");
    input.value?.focus();
    return;
  }
  return { captcha: captcha.value, token: token.value };
}

refresh();
defineExpose({ ready, read, refresh });
</script>

<style lang="scss" scoped>
.captchaField {
  .captchaRow {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 120px;
    gap: 10px;
    width: 100%;

    .captchaButton {
      height: 40px;
      padding: 0;
      overflow: hidden;
      img { display: block; width: 120px; height: 40px; background: white; }
    }
  }
  :deep(.el-form-item__error) { position: static; padding-top: 6px; line-height: 1.5; }
}
</style>
