<template>
  <div ref="layer" class="engine-video-layer">
    <div class="engine-video-window" aria-hidden="true">
      <video
        v-if="active && nearViewport && (!reducedMotion || manualPlay)"
        ref="video"
        :class="{ 'is-ready': ready }"
        src="/videos/engine-mountain-loop.mp4"
        muted
        loop
        playsinline
        preload="none"
        @loadeddata="ready = true"
        @emptied="ready = false"
        @play="playing = true"
        @pause="playing = false"
        @error="ready = false; playing = false"
      />
    </div>
    <button
      v-if="active && nearViewport"
      class="engine-video-toggle"
      type="button"
      :aria-label="playing ? '暂停山水视频' : '播放山水视频'"
      @click="togglePlayback"
    >
      <svg v-if="playing" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h3v12H8zM14 6h3v12h-3z" /></svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l10 6-10 6z" /></svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps<{ active: boolean }>();
const layer = ref<HTMLElement | null>(null);
const video = ref<HTMLVideoElement | null>(null);
const nearViewport = ref(false);
const reducedMotion = ref(false);
const userPaused = ref(false);
const manualPlay = ref(false);
const playing = ref(false);
const ready = ref(false);
let observer: IntersectionObserver | undefined;
let motionQuery: MediaQueryList | undefined;

const updateMotion = () => {
  reducedMotion.value = motionQuery?.matches ?? false;
  manualPlay.value = false;
};

watch([() => props.active, nearViewport, reducedMotion, userPaused, manualPlay], async () => {
  await nextTick();
  const el = video.value;
  if (!el) { playing.value = false; ready.value = false; return; }
  if (props.active && nearViewport.value && !userPaused.value && (!reducedMotion.value || manualPlay.value)) {
    try { await el.play(); } catch { playing.value = false; }
  } else {
    el.pause();
  }
}, { flush: 'post' });

const togglePlayback = () => {
  if (playing.value) {
    userPaused.value = true;
  } else {
    manualPlay.value = true;
    userPaused.value = false;
  }
};

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  updateMotion();
  motionQuery.addEventListener('change', updateMotion);
  if ('IntersectionObserver' in window && layer.value) {
    observer = new IntersectionObserver(([entry]) => { nearViewport.value = entry.isIntersecting; }, { rootMargin: '100px' });
    observer.observe(layer.value);
  } else {
    nearViewport.value = true;
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
  motionQuery?.removeEventListener('change', updateMotion);
});
</script>

<style scoped>
.engine-video-layer { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
.engine-video-window {
  position: absolute;
  left: 53.9557%; top: 33.7264%; width: 38.2911%; height: 31.3679%;
  overflow: hidden;
  border-radius: 3.3% / 6%;
}
.engine-video-window video {
  display: block; width: 100%; height: 100%; object-fit: cover; opacity: 0;
}
.engine-video-window video.is-ready { opacity: 1; }
.engine-video-toggle {
  position: absolute; left: 89.87%; top: 78.55%; width: 2.55%; aspect-ratio: 1;
  display: grid; place-items: center; padding: 0; border: 1px solid #dce4ee;
  border-radius: 50%; background: #edf2f7; color: #354657;
  pointer-events: auto; cursor: pointer;
}
.engine-video-toggle svg { width: 68%; height: 68%; fill: currentColor; }
.engine-video-toggle:focus-visible { outline: 2px solid #168f88; outline-offset: 2px; }
</style>
