<template>
  <teleport to="body">
    <div v-if="visible" class="loadingPage" role="status" aria-label="正在加载项目">
      <div class="logoWrap" :class="{ drawn, filling }" aria-hidden="true">
        <img ref="logoElement" class="logoMark" :src="logoUrl" alt="" @animationend="onLogoAnimation" />
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
const logoUrl = `${import.meta.env.BASE_URL}portal/assets/yuanjing-logo.png`;

const props = defineProps<{ active: boolean }>();
const visible = defineModel<boolean>("visible", { default: false });
const drawn = defineModel<boolean>("drawn", { default: false });
const logoElement = ref<HTMLImageElement>();
const filling = ref(false);
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const reducedMotion = ref(motionPreference.matches);

function updateMotionPreference(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches;
}
motionPreference.addEventListener("change", updateMotionPreference);
onBeforeUnmount(() => motionPreference.removeEventListener("change", updateMotionPreference));

watch([() => props.active, reducedMotion], ([active, reducedMotion]) => {
  if (active) {
    if (!visible.value) {
      drawn.value = false;
      visible.value = true;
    }
    filling.value = false;
  }
  if (reducedMotion) {
    drawn.value = true;
    if (!active) visible.value = false;
  } else if (!active && drawn.value && visible.value) {
    filling.value = true;
  }
}, { immediate: true });

function onLogoAnimation(event: AnimationEvent) {
  if (event.target !== logoElement.value) return;
  if (filling.value) {
    finishFilling();
    return;
  }
  drawn.value = true;
  if (!props.active) filling.value = true;
}

function finishFilling() {
  if (!props.active) visible.value = false;
}
</script>

<style lang="scss" scoped>
.loadingPage {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: var(--el-bg-color);

  // 网格单独成层，用 transform 从中心缩小入场，不逐帧重绘背景尺寸。
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(var(--el-border-color) 1px, transparent 1px);
    background-position: center;
    background-size: 20px 20px;
    animation: gridZoom 1.2s cubic-bezier(0.33, 1, 0.68, 1) both;

    @media (prefers-reduced-motion: reduce) { animation: none; }
  }

  .logoWrap {
    position: absolute;
    top: 50dvh;
    left: 50vw;
    width: 220px;
    height: 50px;
    transform: translate(-50%, -50%);

    .logoMark {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      animation: logoFocus 0.7s ease-out both;
    }

    &.drawn .logoMark { animation: logoPulse 0.9s ease-in-out infinite; }
    &.filling .logoMark { animation: logoOutlineOut 0.25s ease both; }

    @media (prefers-reduced-motion: reduce) {
      .logoMark { animation: none; }
    }
  }
}

@keyframes gridZoom {
  from { opacity: 0; transform: scale(1.2); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes logoFocus {
  from { opacity: 0; filter: blur(6px); }
  to { opacity: 1; filter: blur(0); }
}

@keyframes logoOutlineOut {
  0% { opacity: 1; }
  70%, 100% { opacity: 0; }
}

@keyframes logoPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}
</style>
