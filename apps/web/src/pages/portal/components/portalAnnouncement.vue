<template>
  <div v-if="!dismissed && current" class="portal-announcement" aria-label="站点动态"
    @mouseenter="hovering = true" @mouseleave="hovering = false" @focusin="focusWithin = true" @focusout="onFocusOut">
    <div class="announcement-inner">
      <Transition name="announcement-slide" mode="out-in">
      <div :key="current.id" class="announcement-story">
      <span v-if="countdown" class="announcement-countdown" :aria-label="countdown.ended ? '已结束' : `剩余 ${countdown.parts[0]} 天 ${countdown.parts[1]} 小时 ${countdown.parts[2]} 分 ${countdown.parts[3]} 秒`">
        <template v-if="!countdown.ended"><b v-for="(part, index) in countdown.parts" :key="index">{{ part }}</b></template>
        <template v-else>已结束</template>
      </span>
      <span :class="['announcement-news-badge', `tone-${current.tone}`]">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path v-for="path in icons[current.icon]" :key="path" :d="path" /></svg>
        {{ current.badge }}
      </span>
      <button class="announcement-title" type="button" :title="current.title" @click="openNews">{{ current.title }}</button>
      </div>
      </Transition>
      <button class="announcement-close" type="button" aria-label="关闭新闻栏" @click="dismiss"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12 M18 6 6 18" /></svg></button>
    </div>
  </div>
  <Teleport to="body">
    <dialog ref="dialog" class="portal-news-dialog" aria-labelledby="portal-news-title" @click.self="closeNews" @close="selected = null">
      <div v-if="selected" class="news-dialog-content">
        <button class="news-dialog-close" type="button" aria-label="关闭新闻详情" @click="closeNews">×</button>
        <div class="news-dialog-main">
          <span class="news-category">{{ selected.category }}</span>
          <h2 id="portal-news-title">{{ selected.title }}</h2>
          <p>{{ selected.description }}</p>
          <a v-if="selected.externalUrl" class="news-dialog-action" :href="selected.externalUrl" target="_blank" rel="noopener noreferrer">{{ selected.action }} <span aria-hidden="true">↗</span></a>
          <button v-else-if="selected.destination" class="news-dialog-action" type="button" @click="followNews">{{ selected.action }} <span aria-hidden="true">↗</span></button>
        </div>
        <aside v-if="PORTAL_NEWS.length > 1" class="news-dialog-more">
          <span>其他动态</span>
          <button v-for="item in PORTAL_NEWS.filter(item => item.id !== selected?.id)" :key="item.id" type="button" @click="selected = item">{{ item.title }}</button>
        </aside>
      </div>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { PORTAL_NEWS } from '../data/portalNews';
import type { PortalRouteName } from '../portalTypes';

const props = defineProps<{ onNavigate: (name: PortalRouteName, params?: Record<string, string>, query?: Record<string, string>) => void }>();
const storageKey = 'yuanjing-announcement-dismissed';
const dismissed = ref(false);
try { dismissed.value = sessionStorage.getItem(storageKey) === '1'; } catch { /* Storage may be unavailable. */ }
const currentIndex = ref(0);
const current = computed(() => PORTAL_NEWS[currentIndex.value]);
const dialog = ref<HTMLDialogElement | null>(null);
const selected = ref<(typeof PORTAL_NEWS)[number] | null>(null);
const icons = {
  sparkles: ['M12 3 14.4 9.6 21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z'],
  award: ['M8 3h8v5a4 4 0 0 1-8 0V3Z M8 5H4v2a4 4 0 0 0 4 4 M16 5h4v2a4 4 0 0 1-4 4 M12 12v5 M8 21h8 M9 17h6v4H9z'],
  campus: ['M3 9 12 4l9 5H3Z M5 20h14 M7 10v8 M12 10v8 M17 10v8'],
  shield: ['M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z M9 12l2 2 4-4'],
};
const now = ref(Date.now());
let clock: ReturnType<typeof setInterval> | undefined;
let rotation: ReturnType<typeof setTimeout> | undefined;
const hovering = ref(false);
const focusWithin = ref(false);
const pageVisible = ref(true);
const reducedMotion = ref(false);
let motionPreference: MediaQueryList | undefined;
const clearRotation = () => { if (rotation) clearTimeout(rotation); rotation = undefined; };
const scheduleRotation = () => {
  clearRotation();
  if (dismissed.value || selected.value || hovering.value || focusWithin.value || !pageVisible.value || reducedMotion.value || PORTAL_NEWS.length < 2) return;
  rotation = setTimeout(() => {
    currentIndex.value = (currentIndex.value + 1) % PORTAL_NEWS.length;
    scheduleRotation();
  }, 5000);
};
const syncVisibility = () => { pageVisible.value = !document.hidden; };
const syncMotion = () => { reducedMotion.value = motionPreference?.matches ?? false; };
const onFocusOut = (event: FocusEvent) => {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) focusWithin.value = false;
};
watch([hovering, focusWithin, pageVisible, reducedMotion, selected, dismissed], scheduleRotation);
onMounted(() => {
  if (PORTAL_NEWS.some(item => item.endsAt)) clock = setInterval(() => { now.value = Date.now(); }, 1000);
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  syncMotion();
  syncVisibility();
  motionPreference.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncVisibility);
  scheduleRotation();
});
onBeforeUnmount(() => {
  if (clock) clearInterval(clock);
  clearRotation();
  motionPreference?.removeEventListener('change', syncMotion);
  document.removeEventListener('visibilitychange', syncVisibility);
});
const countdown = computed(() => {
  if (!current.value?.endsAt) return null;
  const end = Date.parse(current.value.endsAt);
  if (!Number.isFinite(end)) return null;
  const seconds = Math.max(0, Math.ceil((end - now.value) / 1000));
  if (!seconds) return { ended: true, parts: [] as string[] };
  const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return { ended: false, parts: parts.map(n => String(n).padStart(2, '0')) };
});

const dismiss = () => {
  dismissed.value = true;
  try { sessionStorage.setItem(storageKey, '1'); } catch { /* Dismiss for this view. */ }
};
const openNews = async () => {
  selected.value = current.value;
  await nextTick();
  dialog.value?.showModal();
};
const closeNews = () => dialog.value?.close();
const followNews = () => {
  const destination = selected.value?.destination;
  const query = selected.value?.query;
  closeNews();
  if (destination) props.onNavigate(destination, undefined, query);
};
</script>

<style scoped>
.portal-announcement {
  position: relative;
  height: var(--portal-announcement-height, 38px);
  color: #fff;
  background: linear-gradient(90deg, #41b586 0%, #2cafa7 48%, #08a4dd 100%);
  border-bottom: 1px solid rgba(17, 101, 112, .2);
}
.announcement-story { display: flex; align-items: center; gap: 10px; flex: 0 1 auto; min-width: 0; }
.announcement-slide-enter-active, .announcement-slide-leave-active { transition: opacity .18s ease, transform .18s ease; }
.announcement-slide-enter-from { opacity: 0; transform: translateY(6px); }
.announcement-slide-leave-to { opacity: 0; transform: translateY(-6px); }
.announcement-inner {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0 clamp(44px, 5.2vw, 72px);
}
.announcement-news-badge {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 5px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}
.announcement-news-badge svg { width: 15px; height: 15px; }
.tone-blue { background: #177ba6; }
.tone-coral { background: var(--portal-highlight-gradient); }
.tone-green { background: #23816a; }
.announcement-countdown { display: inline-flex; gap: 3px; align-items: center; flex: 0 0 auto; font-size: 11px; }
.announcement-countdown b { min-width: 22px; padding: 2px 3px; border-radius: 4px; background: #29434a; color: #fff; text-align: center; font-variant-numeric: tabular-nums; }
button { font: inherit; cursor: pointer; }
.announcement-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border: 0;
  background: transparent;
  padding: 4px 0;
  color: #fff;
  text-shadow: 0 1px 2px rgba(15, 65, 76, .25);
  font-size: 14px;
  font-weight: 500;
  text-align: left;
}
.announcement-title:hover { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
.announcement-close {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 5px;
  border: 0;
  border-radius: 6px;
  color: #fff;
  background: transparent;
}
.announcement-close { position: absolute; right: clamp(10px, 3vw, 48px); }
.announcement-close:hover { background: rgba(255, 255, 255, .22); }
.announcement-close svg { width: 16px; height: 16px; }
.portal-news-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(920px, calc(100vw - 32px));
  height: fit-content;
  max-height: calc(100dvh - 32px);
  overflow: auto;
  padding: 0;
  border: 1px solid #cce6e1;
  border-radius: 20px;
  color: #253743;
  background: #f7fbfa;
  box-shadow: 0 24px 70px #173c4a33;
}
.portal-news-dialog::backdrop { background: rgba(22, 39, 48, .42); }
.news-dialog-content { position: relative; display: grid; grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr); gap: 28px; padding: 36px; }
.news-dialog-close { position: absolute; top: 12px; right: 16px; border: 0; background: transparent; color: #526474; font-size: 24px; }
.news-category { color: #168d88; font-size: 13px; font-weight: 600; }
.news-dialog-content h2 { margin: 12px 0; font-size: clamp(20px, 2vw, 26px); line-height: 1.4; }
.news-dialog-content p { margin: 0 0 22px; color: #526474; font-size: 15px; line-height: 1.8; }
.news-dialog-action { display: inline-flex; align-items: center; gap: 5px; border: 0; border-radius: 9px; padding: 10px 16px; color: #fff; background: linear-gradient(120deg,#08a4dd,#2cafa7,#41b586); font-size: 14px; font-weight: 600; text-decoration: none; }
.news-dialog-more { display: grid; align-content: start; gap: 12px; padding: 8px 8px 0 24px; border-left: 1px solid #d8e9e5; }
.news-dialog-more span { color: #526474; font-size: 13px; font-weight: 600; }
.news-dialog-more button { border: 0; padding: 4px 0; background: transparent; color: #16817b; text-align: left; font-size: 14px; line-height: 1.5; }
.news-dialog-more button:hover { text-decoration: underline; }
@media (max-width: 600px) {
  .news-dialog-content { grid-template-columns: minmax(0, 1fr); gap: 18px; padding: 28px 22px; }
  .news-dialog-more { padding: 16px 0 0; border-left: 0; border-top: 1px solid #d8e9e5; }
  .announcement-inner { gap: 6px; padding: 0 40px; }
  .announcement-story { gap: 6px; }
  .announcement-news-badge { padding: 3px 6px; font-size: 11px; }
  .announcement-news-badge svg { width: 13px; height: 13px; }
  .announcement-title { font-size: 12px; }
  .announcement-close { width: 24px; height: 28px; padding: 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .announcement-slide-enter-active, .announcement-slide-leave-active { transition: none; }
}
</style>
