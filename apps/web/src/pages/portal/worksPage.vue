<template>
  <main class="inner-main">
    <section class="explore-hero wave-surface">
      <siteWaveDecoration compact />
      <div class="explore-hero-row">
        <div>
          <div class="eyebrow light">
            <span /> STUDENT WORKS
          </div>
          <h1>学生作品展示</h1>
          <p>汇集合作高校的 AI 影像、角色动画、视觉设计与非遗数字创作成果。</p>
        </div>
        <div class="explore-count">
          <b>{{ works.length }}</b>
          <span>当前展示作品</span>
        </div>
      </div>
    </section>

    <section class="explore-content">
      <div class="explore-toolbar">
        <div class="filter-group" role="tablist" aria-label="作品分类筛选">
          <button
            v-for="cat in CATEGORIES"
            :key="cat.id"
            type="button"
            :class="['filter-chip', { active: category === cat.id }]"
            @click="category = cat.id"
          >
            {{ cat.label }}
          </button>
        </div>
        <div class="sort-group" aria-label="作品排序">
          <button
            v-for="sort in SORTS"
            :key="sort.id"
            type="button"
            :class="['sort-chip', { active: sortBy === sort.id }]"
            @click="sortBy = sort.id"
          >
            {{ sort.label }}
          </button>
        </div>
      </div>

      <div class="works-grid">
        <article v-for="work in works" :key="work.id" class="work-community-card">
          <div :class="['community-cover', 'has-image', work.art]">
            <span>{{ work.tag }}</span>
            <responsiveImage
              loading="lazy"
              decoding="async"
              :src="portalAsset(work.cover)"
              :alt="work.title"
            />
          </div>
          <div style="padding: 16px 16px 14px">
            <div
              style="
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 12px;
                color: #626d7e;
                margin-bottom: 8px;
              "
            >
              <i
                style="
                  width: 22px;
                  height: 22px;
                  border-radius: 50%;
                  background: rgba(46, 176, 162, 0.14);
                  color: #2eb0a2;
                  display: grid;
                  place-items: center;
                  font-style: normal;
                  font-weight: 700;
                  font-size: 11px;
                "
              >
                {{ work.schoolMark }}
              </i>
              <span>{{ work.school }}</span>
            </div>
            <h3 style="margin: 0 0 6px; font-size: 16px; color: #202733">{{ work.title }}</h3>
            <p style="margin: 0 0 12px; font-size: 12px; color: #626d7e; line-height: 1.6">
              {{ work.desc }}
            </p>
            <div
              style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-top: 10px;
                border-top: 1px solid rgba(46, 176, 162, 0.12);
                font-size: 12px;
                color: #626d7e;
              "
            >
              <span>{{ work.author }}</span>
              <div style="display: flex; gap: 10px">
                <button
                  type="button"
                  :style="{
                    border: 0,
                    background: 'transparent',
                    cursor: 'pointer',
                    color: likesMap[work.id] ? '#2eb0a2' : '#626d7e',
                    fontWeight: 600,
                  }"
                  @click="toggleLike(work)"
                >
                  {{ likesMap[work.id] ? '♥' : '♡' }} {{ work.likes + (likesMap[work.id] ? 1 : 0) }}
                </button>
                <button
                  type="button"
                  style="border: 0; background: transparent; cursor: pointer; color: #626d7e"
                  @click="shareWork(work)"
                >
                  分享
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import responsiveImage from './components/responsiveImage.vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';
import { computed, reactive, ref } from 'vue';
import { INITIAL_STUDENT_WORKS, portalAsset, type StudentWork } from './data/portalData';

const props = defineProps<{
  showToast: (msg: string) => void;
}>();

const CATEGORIES = [
  { id: 'all', label: '全部作品' },
  { id: 'video', label: 'AI 影像' },
  { id: 'animation', label: '角色与动画' },
  { id: 'design', label: '视觉设计' },
  { id: 'culture', label: '非遗与文旅' },
] as const;

const SORTS = [
  { id: 'recommend', label: '推荐' },
  { id: 'hot', label: '最热' },
  { id: 'new', label: '最新' },
] as const;

const category = ref<string>('all');
const sortBy = ref<'recommend' | 'hot' | 'new'>('recommend');

const initialLikes: Record<string, boolean> = {};
INITIAL_STUDENT_WORKS.forEach((w) => {
  initialLikes[w.id] = localStorage.getItem(`yuanjing-like-${w.id}`) === 'true';
});
const likesMap = reactive<Record<string, boolean>>(initialLikes);

const works = computed(() => {
  const filtered = INITIAL_STUDENT_WORKS.filter(
    (w) => category.value === 'all' || w.category === category.value
  );
  const list = [...filtered];
  if (sortBy.value === 'hot') {
    list.sort((a, b) => b.likes - a.likes);
  } else if (sortBy.value === 'new') {
    list.sort((a, b) => b.date - a.date);
  } else {
    list.sort((a, b) => a.order - b.order);
  }
  return list;
});

const toggleLike = (work: StudentWork) => {
  const next = !likesMap[work.id];
  likesMap[work.id] = next;
  localStorage.setItem(`yuanjing-like-${work.id}`, String(next));
  props.showToast(next ? '已点赞该作品' : '已取消点赞');
};

const shareWork = async (work: StudentWork) => {
  try {
    await navigator.clipboard?.writeText(`${work.title} - ${work.school}（元镜视界学生作品）`);
  } catch {
    // Clipboard may be restricted in sandbox
  }
  props.showToast(`已复制「${work.title}」分享信息`);
};
</script>
