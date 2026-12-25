<template>
  <div ref="decoration" :class="['site-wave-decoration', { 'is-page': page, 'is-compact': compact, 'is-paused': !inView || !pageVisible }]" aria-hidden="true">
    <svg viewBox="0 0 1440 700" preserveAspectRatio="none" focusable="false">
      <defs>
        <linearGradient :id="`${id}-ribbon`" x1="0" y1="0" x2="1" y2=".15">
          <stop stop-color="#248d98" stop-opacity=".27" />
          <stop offset=".35" stop-color="#39a8a5" stop-opacity=".19" />
          <stop offset=".65" stop-color="#168fa7" stop-opacity=".12" />
          <stop offset="1" stop-color="#218d9c" stop-opacity=".3" />
        </linearGradient>
        <linearGradient :id="`${id}-current`" x1="0" y1="0" x2="1" y2="0">
          <stop stop-color="#279c9c" stop-opacity=".13" />
          <stop offset=".48" stop-color="#258fa5" stop-opacity=".22" />
          <stop offset="1" stop-color="#42a989" stop-opacity=".2" />
        </linearGradient>
      </defs>
      <g class="wave-ribbon" :stroke="`url(#${id}-ribbon)`">
        <path v-for="(path, i) in ribbons" :key="i" :d="path" />
      </g>
      <g class="wave-current" :stroke="`url(#${id}-current)`">
        <path v-for="(path, i) in currents" :key="i" :d="path" />
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue';

withDefaults(defineProps<{ page?: boolean; compact?: boolean }>(), { page: false, compact: false });

const id = useId();
const decoration = ref<HTMLElement | null>(null);
const inView = ref(true);
const pageVisible = ref(true);
let observer: IntersectionObserver | undefined;

// The changing spacing lets each set of curves turn and cross like a ribbon.
const ribbons = Array.from({ length: 32 }, (_, i) => {
  const t = i / 31;
  return `M -100 ${100 + 155 * t} C 200 ${-10 + 120 * t}, 450 ${110 + 105 * t}, 730 ${330 - 74 * t} S 1150 ${650 - 125 * t}, 1540 ${525 - 195 * t}`;
});
const currents = Array.from({ length: 24 }, (_, i) => {
  const t = i / 23;
  return `M -100 ${340 + 100 * t} C 210 ${210 + 110 * t}, 445 ${235 + 105 * t}, 735 ${465 + 110 * t} S 1150 ${240 - 105 * t}, 1540 ${180 - 110 * t}`;
});

const onVisibility = () => { pageVisible.value = !document.hidden; };
onMounted(() => {
  onVisibility();
  document.addEventListener('visibilitychange', onVisibility);
  if ('IntersectionObserver' in window && decoration.value) {
    observer = new IntersectionObserver(([entry]) => { inView.value = entry.isIntersecting; });
    observer.observe(decoration.value);
  }
});
onBeforeUnmount(() => {
  observer?.disconnect();
  document.removeEventListener('visibilitychange', onVisibility);
});
</script>

<style scoped>
.site-wave-decoration {
  --header-height: calc(68px + var(--portal-announcement-height, 38px));
  --page-offset: 78px;
  position: absolute;
  inset: 0 0 auto;
  height: min(100%, calc(100svh - var(--header-height)));
  overflow: hidden;
  pointer-events: none;
  z-index: -1;
  mask-image: linear-gradient(to bottom, transparent, #000 12%, #000 86%, transparent);
}
.site-wave-decoration.is-compact { --header-height: 68px; }
.site-wave-decoration.is-page {
  top: var(--page-offset);
  height: min(calc(100% - var(--page-offset)), calc(100svh - var(--header-height)));
}
svg { display: block; width: 100%; height: 100%; overflow: visible; }
g { fill: none; stroke-width: 1; transform-box: fill-box; transform-origin: center; }
path { vector-effect: non-scaling-stroke; }
.wave-ribbon { animation: ribbon-drift 20s ease-in-out infinite alternate; }
.wave-current { animation: current-drift 16s ease-in-out infinite alternate; }
.is-paused g { animation-play-state: paused; }
@keyframes ribbon-drift {
  from { transform: translate(-1.5%, -2%) scaleY(.96); }
  to { transform: translate(1.5%, 3%) scaleY(1.05); }
}
@keyframes current-drift {
  from { transform: translate(1%, 3%) scaleY(1.04); }
  to { transform: translate(-1.5%, -3%) scaleY(.95); }
}
@media (max-width: 850px) {
  .site-wave-decoration { --header-height: calc(60px + var(--portal-announcement-height, 38px)); --page-offset: 68px; }
  .site-wave-decoration.is-compact { --header-height: 60px; }
  svg { opacity: .7; }
}
@media (prefers-reduced-motion: reduce) {
  g { animation: none; }
}
</style>
