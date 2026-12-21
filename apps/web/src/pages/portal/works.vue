<template>
  <main class="inner-main">
    <section class="explore-hero">
      <div class="explore-hero-row">
        <div>
          <div class="eyebrow light"><span></span> STUDENT WORK SHOWCASE</div>
          <h1>高校学生作品展示</h1>
          <p>发现来自影视传媒与艺术设计高校的 AI 影像、视觉设计和数字创意作品。</p>
          <div class="explore-jump">
            <router-link :to="{ name: 'portal-explore' }">查看孵化项目</router-link>
            <router-link class="active" :to="{ name: 'portal-works' }">浏览学生作品</router-link>
          </div>
        </div>
        <div class="explore-count"><b>{{ works.length }}</b><span>本期展示作品</span></div>
      </div>
    </section>
    <section class="explore-content">
      <div class="showcase-heading">
        <div>
          <div class="eyebrow"><span></span> WORK SHOWCASE</div>
          <h2>学生作品展示</h2>
        </div>
        <p>浏览优秀校园创作，支持按类别筛选、点赞和分享。</p>
      </div>
      <div class="explore-toolbar">
        <div class="filter-group">
          <button v-for="item in filters" :key="item.id" class="filter-chip" :class="{ active: filter === item.id }" type="button" @click="filter = item.id">{{ item.label }}</button>
        </div>
        <div class="sort-group">
          <button v-for="item in sorts" :key="item.id" class="sort-chip" :class="{ active: sort === item.id }" type="button" @click="applySort(item.id)">{{ item.label }}</button>
        </div>
      </div>
      <div class="works-grid">
        <article v-for="work in visibleWorks" :key="work.id" class="work-community-card">
          <div class="community-cover has-image" :class="work.art">
            <img loading="lazy" decoding="async" :src="portalAsset(work.cover)" :alt="`${work.title}作品封面`" />
            <span>{{ work.tag }}</span>
          </div>
          <div class="community-body">
            <div class="school-line"><i>{{ work.schoolMark }}</i>{{ work.school }}</div>
            <h3>{{ work.title }}</h3>
            <p>{{ work.desc }}</p>
            <div class="community-meta">
              <span>{{ work.author }}</span>
              <div class="community-actions">
                <button type="button" :class="{ liked: work.liked }" @click="toggleLike(work)">♡ <span>{{ work.likes + (work.liked ? 1 : 0) }}</span></button>
                <button type="button" @click="shareWork(work)">↗ 分享</button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, inject } from "vue";

import { portalAsset } from "./asset";
import { portalToastKey } from "./toast";

defineOptions({ name: "PortalWorks" });

const showToast = inject(portalToastKey, (message: string) => message);

interface StudentWork {
  id: string;
  category: string;
  likes: number;
  date: number;
  order: number;
  art: string;
  cover: string;
  tag: string;
  schoolMark: string;
  school: string;
  title: string;
  desc: string;
  author: string;
  liked: boolean;
}

const filters = [
  { id: "all", label: "全部" },
  { id: "video", label: "影视短片" },
  { id: "design", label: "视觉设计" },
  { id: "animation", label: "动画与角色" },
  { id: "culture", label: "文旅与非遗" },
];
const sorts = [
  { id: "recommend", label: "推荐" },
  { id: "hot", label: "最热" },
  { id: "new", label: "最新" },
];

const works = ref<StudentWork[]>([
  { id: "work-1", category: "video", likes: 326, date: 8, order: 1, art: "work-art-1", cover: "student-work-cover-01.webp?v=20260703-1246", tag: "AI 影像短片", schoolMark: "传", school: "中国传媒大学", title: "云上城：未来东方叙事", desc: "以 AI 分镜与视频生成完成的城市概念短片。", author: "@镜头之外", liked: false },
  { id: "work-2", category: "design", likes: 218, date: 6, order: 2, art: "work-art-2", cover: "student-work-cover-02.webp?v=20260703-1246", tag: "视觉设计", schoolMark: "央", school: "中央美术学院", title: "生长的文字", desc: "生成式字体与动态视觉系统实验。", author: "@文字场", liked: false },
  { id: "work-3", category: "animation", likes: 441, date: 7, order: 3, art: "work-art-3", cover: "student-work-cover-03.webp?v=20260703-1246", tag: "角色与动画", schoolMark: "电", school: "北京电影学院", title: "山海新生：神兽角色志", desc: "传统神话角色的 AI 概念设定与动画测试。", author: "@造梦小组", liked: false },
  { id: "work-4", category: "culture", likes: 176, date: 5, order: 4, art: "work-art-4", cover: "student-work-cover-04.webp?v=20260703-1246", tag: "非遗数字化", schoolMark: "广", school: "广州美术学院", title: "醒狮数字图谱", desc: "以生成式视觉重构岭南醒狮纹样。", author: "@岭南像素", liked: false },
  { id: "work-5", category: "video", likes: 289, date: 4, order: 5, art: "work-art-5", cover: "student-work-cover-05.webp?v=20260703-1246", tag: "实验影像", schoolMark: "上", school: "上海视觉艺术学院", title: "潮汐之后", desc: "关于记忆与海岸城市的 AI 实验影像。", author: "@蓝色档案", liked: false },
  { id: "work-6", category: "animation", likes: 198, date: 3, order: 6, art: "work-art-6", cover: "student-work-cover-06.webp?v=20260703-1246", tag: "数字角色", schoolMark: "川", school: "四川美术学院", title: "雾都夜行者", desc: "重庆城市文化主题的数字角色与场景设计。", author: "@山城造物", liked: false },
  { id: "work-7", category: "culture", likes: 352, date: 9, order: 7, art: "work-art-7", cover: "student-work-cover-07.webp?v=20260703-1246", tag: "文旅影像", schoolMark: "南", school: "南京艺术学院", title: "金陵十二时辰", desc: "城市文化 IP 与 AI 影像叙事联合创作。", author: "@金陵映像", liked: false },
  { id: "work-8", category: "design", likes: 145, date: 10, order: 8, art: "work-art-8", cover: "student-work-cover-08.webp?v=20260703-1246", tag: "品牌视觉", schoolMark: "鲁", school: "鲁迅美术学院", title: "新东方日常", desc: "传统生活器物的 AI 品牌视觉焕新。", author: "@日常研究所", liked: false },
]);

works.value.forEach((work) => {
  work.liked = localStorage.getItem(`yuanjing-like-${work.id}`) === "true";
});

const filter = ref("all");
const sort = ref("recommend");
const visibleWorks = computed(() => works.value.filter((work) => filter.value === "all" || work.category === filter.value));

function applySort(next: string) {
  sort.value = next;
  const list = [...works.value];
  if (next === "hot") list.sort((a, b) => b.likes - a.likes);
  if (next === "new") list.sort((a, b) => b.date - a.date);
  if (next === "recommend") list.sort((a, b) => a.order - b.order);
  works.value = list;
}

function toggleLike(work: StudentWork) {
  work.liked = !work.liked;
  localStorage.setItem(`yuanjing-like-${work.id}`, String(work.liked));
  showToast(work.liked ? "已点赞该作品" : "已取消点赞");
}

async function shareWork(work: StudentWork) {
  const shareData = { title: work.title, text: `来自元镜 AI 创作实验室的高校作品：${work.title}`, url: location.href };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
      showToast("分享面板已打开");
    } else {
      await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      showToast("作品链接已复制");
    }
  } catch (error) {
    if ((error as { name?: string })?.name !== "AbortError") showToast("暂时无法分享，请稍后再试");
  }
}
</script>
