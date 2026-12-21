<template>
  <main class="work-player-page">
    <section class="work-player-hero">
      <div class="work-player-meta">
        <router-link class="work-back-link" :to="{ name: 'portal-explore', query: { section: 'campus-works' } }">返回优秀高校作品</router-link>
        <div class="eyebrow"><span></span> CAMPUS SHOWCASE</div>
        <h1>{{ work.title }}</h1>
        <p>{{ work.desc }}</p>
        <div class="work-tags">
          <span v-for="tag in work.tags" :key="tag">{{ tag }}</span>
        </div>
      </div>
      <figure class="work-player-frame">
        <videoPlayer :key="work.id" :src="work.video" :poster="work.poster" :label="work.title" />
      </figure>
    </section>
    <section class="work-related">
      <div class="work-related-head">
        <div class="eyebrow"><span></span> MORE WORKS</div>
        <h2>更多高校作品</h2>
      </div>
      <div class="work-related-grid">
        <router-link v-for="item in campusWorks" :key="item.id" :class="{ active: item.id === work.id }" :to="{ name: 'portal-work', params: { id: item.id } }">
          <img loading="lazy" decoding="async" :src="item.poster" :alt="`${item.title} 预览图`" />
          <span>{{ item.category }}</span>
          <b>{{ item.title }}</b>
        </router-link>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import { useRoute } from "vue-router";
import videoPlayer from "@/components/videoPlayer.vue";

import { campusWorks, findCampusWork } from "./campusWorks";

defineOptions({ name: "PortalWorkPlayer" });

const route = useRoute();
const work = computed(() => findCampusWork(String(route.params.id || "")));

watch(
  work,
  (item) => {
    document.title = `${item.title}｜作品播放｜元镜 AI 创作实验室`;
  },
  { immediate: true },
);
</script>
