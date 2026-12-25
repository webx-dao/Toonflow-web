<template>
  <main class="inner-main work-player-page">
    <section class="work-player-hero wave-surface">
      <siteWaveDecoration compact />
      <div class="work-player-meta">
        <a
          class="work-back-link"
          :href="buildRouteHash('portal-explore')"
          @click.prevent="onNavigate('portal-explore')"
        >
          ← 返回创星工场
        </a>
        <div class="eyebrow">
          <span /> CAMPUS TV SHOW
        </div>
        <h1>{{ work.title }}</h1>
        <p>{{ work.desc }}</p>
        <div class="work-tags">
          <span v-for="tag in work.tags" :key="tag">{{ tag }}</span>
        </div>
      </div>

      <figure class="work-player-frame" style="position: relative">
        <responsiveImage
          :src="work.poster"
          :alt="`${work.title} 封面`"
          style="width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block"
        />
        <button
          type="button"
          :style="{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            border: 0,
            background: playing ? 'rgba(14, 23, 27, 0.25)' : 'rgba(14, 23, 27, 0.42)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            cursor: 'pointer',
            gap: '12px',
          }"
          @click="togglePlay"
        >
          <span
            style="
              width: 68px;
              height: 68px;
              border-radius: 50%;
              background: rgba(255, 255, 255, 0.92);
              color: #2eb0a2;
              display: grid;
              place-items: center;
              font-size: 24px;
              font-weight: 700;
            "
          >
            {{ playing ? '❚❚' : '▶' }}
          </span>
          <span style="font-size: 13px; font-weight: 600">
            {{ playing ? `预览播放中 · ${work.duration}` : `点击预览作品 · ${work.duration}` }}
          </span>
        </button>
      </figure>
    </section>

    <section class="work-related">
      <div class="work-related-head">
        <div class="eyebrow">
          <span /> MORE WORKS
        </div>
        <h2>更多优秀高校作品</h2>
      </div>
      <div class="work-related-grid">
        <a
          v-for="item in CAMPUS_WORKS"
          :key="item.id"
          :href="buildRouteHash('portal-work', { id: item.id })"
          :class="{ active: item.id === work.id }"
          @click.prevent="
            playing = false;
            onNavigate('portal-work', { id: item.id });
          "
        >
          <responsiveImage :src="item.poster" :alt="item.title" loading="lazy" decoding="async" />
          <span>{{ item.category }}</span>
          <b>{{ item.title }}</b>
        </a>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import responsiveImage from './components/responsiveImage.vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';
import { computed, ref } from 'vue';
import { CAMPUS_WORKS } from './data/portalData';
import type { PortalRouteName } from './portalTypes';
import { buildRouteHash } from './hooks/useHashRoute';

const props = defineProps<{
  workId: string;
  onNavigate: (name: PortalRouteName, params?: Record<string, string>) => void;
  showToast: (msg: string) => void;
}>();

const work = computed(
  () => CAMPUS_WORKS.find((item) => item.id === props.workId) || CAMPUS_WORKS[0]
);
const playing = ref(false);

const togglePlay = () => {
  const wasPlaying = playing.value;
  playing.value = !wasPlaying;
  props.showToast(wasPlaying ? '已暂停演示预览' : `正在播放《${work.value.title}》演示预览`);
};
</script>
