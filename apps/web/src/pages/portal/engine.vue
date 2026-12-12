<template>
  <nav class="engine-pager-dots" aria-label="创作引擎分页">
    <button type="button" :class="{ active: page === 0 }" :aria-current="page === 0 ? 'page' : undefined" @click="setPage(0)">
      <i class="engine-pager-num">01</i>
      <span class="engine-pager-label">创作影擎</span>
    </button>
    <button type="button" data-engine-page="1" :class="{ active: page === 1 }" :aria-current="page === 1 ? 'page' : undefined" @click="setPage(1)">
      <i class="engine-pager-num">02</i>
      <span class="engine-pager-label">情绪分析模型</span>
    </button>
  </nav>
  <main class="inner-main workflow-page engine-page engine-pager">
    <section class="engine-pager-panel" :class="{ 'is-active': page === 0 }" :hidden="page !== 0" :aria-hidden="page !== 0">
    <section class="engine-hero">
      <div class="engine-hero-grid"></div>
      <div class="engine-hero-copy">
        <div class="engine-eyebrow"><span></span> YUANJING AI CREATIVE ENGINE</div>
        <h1>元镜视界AI<br />创作影擎</h1>
        <p>影视专业全域创作平台，面向高校影视、文创与视觉设计专业，贯通创意、剧本、分镜、图像、视频与协作管理。</p>
        <div class="engine-actions">
          <router-link class="engine-primary" :to="{ name: 'portal', query: { auth: 'register' } }">学生认证后进入 <span>↗</span></router-link>
          <a class="engine-secondary" href="#engine-pipeline" @click.prevent="scrollTo('engine-pipeline')">查看能力链路 <span>↓</span></a>
        </div>
      </div>
      <div class="engine-hero-visual" aria-hidden="true">
        <img loading="eager" decoding="async" fetchpriority="high" :src="portalAsset('hero-glass-object.webp')" alt="" />
        <div class="engine-floating engine-floating-a"><b>Script</b><span>剧本拆解</span></div>
        <div class="engine-floating engine-floating-b"><b>Shot</b><span>镜头连贯</span></div>
        <div class="engine-floating engine-floating-c"><b>Asset</b><span>角色资产</span></div>
      </div>
    </section>

    <section id="engine-pipeline" class="engine-pipeline">
      <div class="engine-section-head">
        <span>AI COMIC / FILM WORKFLOW</span>
        <h2>五段式 AI 影视生产链路</h2>
        <p>打通影视短剧从创意到上线的全流程，以人工智能压缩制作周期、降低拍摄与后期成本，实现内容高效规模化产出。</p>
      </div>
      <div class="engine-comic-stage">
        <div class="engine-feature-summary" aria-live="polite">
          <div class="engine-summary-copy">
            <span>{{ current.kicker }}</span>
            <b>{{ current.title }}</b>
            <p>{{ current.desc }}</p>
            <p>{{ current.detail }}</p>
            <div class="engine-feature-tags">
              <span v-for="tag in current.tags" :key="tag">{{ tag }}</span>
            </div>
          </div>
          <div class="engine-preview-panel" :class="[`preview-${current.preview}`, { 'is-switching': switching }]">
            <div class="preview-topbar"><i></i><i></i><i></i><span>AI STORYBOARD ENGINE</span></div>
            <div class="preview-canvas">
              <div class="preview-blue-block preview-main-block"></div>
              <div class="preview-node-list">
                <span v-for="line in current.lines" :key="line.label"><b>{{ line.label }}</b><em>{{ line.value }}</em></span>
              </div>
            </div>
          </div>
        </div>
        <div class="engine-feature-row" role="tablist" aria-label="创作影擎核心能力">
          <button
            v-for="(item, index) in features"
            :key="item.title"
            class="engine-feature-card"
            :class="{ active: index === active }"
            type="button"
            role="tab"
            :aria-selected="index === active"
            @click="selectFeature(index)"
            @pointerenter="onPointerEnter($event, index)"
            @keydown="onKeydown($event, index)"
          >
            <span>{{ item.no }}</span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.summary }}</p>
          </button>
        </div>
      </div>
    </section>

    <section class="engine-style-section">
      <div class="engine-section-head">
        <span>FILM STYLE LIBRARY</span>
        <h2>影视风格列表与视觉展示</h2>
        <p>影视风格列表收录各类 AIGC 影视创作视觉风格，适配短剧、短片生成，可直接用于 AI 出图、渲染设定，快速统一影片画面质感。</p>
      </div>
      <div class="engine-style-grid">
        <article v-for="style in styles" :key="style.title" class="engine-style-card">
          <div class="style-cover" :class="style.className"></div>
          <h3>{{ style.title }}</h3>
          <p>{{ style.desc }}</p>
        </article>
      </div>
      <div class="engine-style-actions">
        <router-link class="engine-style-more" :to="{ name: 'portal-works' }">探索更多风格</router-link>
      </div>
      </section>
    </section>

    <section
      v-if="emotionReady"
      id="engine-emotion"
      class="engine-pager-panel emotion-engine"
      data-emotion-engine
      :class="{ 'is-active': page === 1 }"
      :hidden="page !== 1"
      :aria-hidden="page !== 1"
    >
      <section class="emotion-landing">
        <div class="emotion-landing-inner">
          <div class="emotion-landing-copy">
            <div class="emotion-kicker"><i></i>YUANJING AI · AUDIENCE EMOTION SYSTEM</div>
            <h1>元镜影视<br /><span>情绪分析模型</span></h1>
            <p>面向影视创作的观众情绪量化分析平台，基于多模态 AI 推演受众心理反馈，将隐性观影情绪转化为时序可测数据，辅助创作者校准叙事节奏、定位情绪峰值，评估片段共情力与传播潜力。</p>
            <div class="emotion-landing-actions">
              <a class="emotion-primary-action" href="#emotion-workspace" @click.prevent="scrollTo('emotion-workspace')">开始分析 <span>↘</span></a>
              <a class="emotion-secondary-action" href="#emotion-capabilities" @click.prevent="scrollTo('emotion-capabilities')">查看分析能力</a>
            </div>
            <div id="emotion-capabilities" class="emotion-landing-features">
              <span><b>01</b>多维情绪量化</span>
              <span><b>02</b>情绪时序建模</span>
              <span><b>03</b>共情效能评估</span>
            </div>
          </div>
          <div class="emotion-landing-visual" aria-hidden="true">
            <img :src="portalAsset('emotion-analysis-hero.png')" alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      <section id="emotion-workspace" class="emotion-workspace">
        <div class="emotion-content">
          <div class="emotion-hero-copy">
            <h2>观影情绪分析</h2>
            <p>上传影片片段，AI 预测观众情绪随时间的变化，辅助判断叙事节奏、情绪峰值与传播效果。</p>
          </div>
          <div class="emotion-film-selector">
            <strong>示例片段</strong>
            <div class="emotion-film-tabs" data-emotion-film-tabs></div>
            <label class="emotion-upload-btn"><span data-emotion-upload-label>⇧  上传片段</span><input data-emotion-upload type="file" accept="video/*" /></label>
            <button class="emotion-analysis-button" type="button" data-emotion-analyze>分析片段</button>
          </div>
          <div class="emotion-primary-grid">
            <article class="emotion-panel emotion-radar-panel">
              <div class="emotion-panel-heading">
                <div class="emotion-heading-title"><span class="emotion-heading-icon" aria-hidden="true">⌁</span><strong>情绪分布</strong></div>
              </div>
              <video data-emotion-camera-video class="emotion-camera-hidden" autoplay muted playsinline aria-hidden="true"></video>
              <div class="emotion-session-bar">
                <span class="emotion-session-status" data-emotion-status><i></i>未开始</span>
                <span class="emotion-session-camera" data-emotion-camera-info>摄像头：未授权</span>
              </div>
              <div class="emotion-sample-row">
                <span class="emotion-sample-label">已采集样本</span>
                <span class="emotion-sample-count" data-emotion-sample-count>0 / 60</span>
                <div class="emotion-sample-bar"><span data-emotion-sample-fill></span></div>
              </div>
              <div class="emotion-radar-wrap">
                <canvas data-emotion-radar aria-label="七维观众情绪预测雷达图"></canvas>
                <div class="emotion-no-face-warning" data-emotion-no-face hidden>
                  <div class="emotion-no-face-frame"></div>
                  <div class="emotion-no-face-content">
                    <div class="emotion-no-face-glyph">◌</div>
                    <p>未检测到人脸</p>
                    <small>请正对摄像头,保持光线充足</small>
                  </div>
                </div>
                <div class="emotion-radar-error" data-emotion-radar-error hidden>
                  <div class="emotion-radar-error-glyph">!</div>
                  <p data-emotion-radar-error-text>发生错误</p>
                </div>
                <div class="emotion-radar-loading" data-emotion-radar-loading hidden>
                  <div class="emotion-radar-loading-spin"></div>
                  <p>ANALYZING NEURAL DATA</p>
                </div>
              </div>
              <div class="emotion-panel-foot">
                <button class="emotion-session-button" type="button" data-emotion-session-start>开始检测</button>
                <span>主导情绪 <b data-emotion-dominant>—</b></span>
              </div>
            </article>
            <article class="emotion-video-stage">
              <div class="emotion-player-bar">
                <div class="emotion-heading-title"><span class="emotion-heading-icon" aria-hidden="true">▷</span><strong>片段预览</strong></div>
                <div class="emotion-player-meta">
                  <span class="emotion-rec-badge" data-emotion-rec-badge hidden><i></i>REC</span>
                  <span class="emotion-stage-status" data-emotion-stage-status>等待启动</span>
                </div>
              </div>
              <div class="emotion-media-surface">
                <div class="emotion-preview-visual" data-emotion-preview-visual>
                  <div class="emotion-preview-orbit"></div>
                  <div class="emotion-preview-frame"><i></i><i></i><i></i></div>
                </div>
                <video data-emotion-clip-video muted playsinline preload="none"></video>
                <button class="emotion-initiate" type="button" data-emotion-initiate>
                  <span class="emotion-initiate-label">启动人脸情绪检测</span>
                  <span class="emotion-initiate-hint">点击开始实时分析</span>
                </button>
                <div class="emotion-video-overlay"><span class="emotion-rec"><i></i>正在分析片段</span></div>
              </div>
              <div class="emotion-video-controls">
                <div class="emotion-progress" data-emotion-progress><span></span></div>
                <div class="emotion-controls-row">
                  <time data-emotion-time>00:00 / 02:00</time>
                  <strong data-emotion-title>《深空引力：星海跃迁》</strong>
                </div>
              </div>
            </article>
          </div>
          <div class="emotion-analysis-grid">
            <article class="emotion-insight-card">
              <div class="emotion-panel-heading">
                <div class="emotion-heading-title"><span class="emotion-heading-icon" aria-hidden="true">✦</span><strong>AI 导演情感透镜</strong></div>
                <button class="emotion-export-report" type="button" data-emotion-export><span aria-hidden="true">⇩</span>导出报告</button>
              </div>
              <div class="emotion-insight-body" data-emotion-insight-body>
                <div class="emotion-insight-placeholder" data-emotion-insight-placeholder>
                  <div class="emotion-insight-placeholder-glyph">✦</div>
                  <p>检测完成后将自动生成报告</p>
                  <small>需采集 ≥ 10 个有效样本</small>
                </div>
                <div class="emotion-insight-report" data-emotion-insight-report hidden>
                  <p><b>情绪报告</b> <span data-emotion-insight-summary></span></p>
                  <hr />
                  <p><b>创作建议</b> <span data-emotion-insight-advice></span></p>
                </div>
              </div>
            </article>
            <article class="emotion-wave-card">
              <div class="emotion-panel-heading">
                <div class="emotion-heading-title"><span class="emotion-heading-icon" aria-hidden="true">∿</span><strong>情绪趋势</strong></div>
              </div>
              <div class="emotion-wave-primary">
                <div class="emotion-wave-primary-row">
                  <span class="emotion-wave-label">PRIMARY EMOTION</span>
                  <b class="emotion-wave-value" data-emotion-primary-label>—</b>
                  <span class="emotion-wave-percent" data-emotion-primary-pct>__%</span>
                </div>
                <div class="emotion-wave-primary-row emotion-wave-primary-row--secondary">
                  <span class="emotion-wave-label">SECONDARY EMOTION</span>
                  <b class="emotion-wave-value" data-emotion-secondary-label>—</b>
                  <span class="emotion-wave-percent" data-emotion-secondary-pct>__%</span>
                </div>
              </div>
              <div class="emotion-wave-wrap">
                <canvas data-emotion-wave aria-label="影片时间轴观众情绪共振曲线"></canvas>
                <span class="emotion-peak" data-emotion-peak hidden>峰值<br /><b data-emotion-peak-time>00:00</b></span>
              </div>
              <div class="emotion-wave-legend" data-emotion-legend></div>
            </article>
          </div>
        </div>
      </section>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted, nextTick } from "vue";

import { portalAsset } from "./asset";

defineOptions({ name: "PortalEngine" });

const features = [
  {
    no: "01",
    kicker: "01 / SCRIPT ANALYSIS",
    title: "超长剧本工业化拆解",
    summary: "长故事转成可执行镜头任务。",
    desc: "把长篇故事拆分为场景、角色、事件、时空线索与镜头任务，让后续分镜和视频生成有清晰的结构输入。",
    detail: "系统先识别人物关系和剧情节奏，再生成可追踪的任务清单，适合课程项目、短剧项目和系列化内容生产。",
    tags: ["场景拆分", "角色抽取", "时间线", "镜头任务"],
    preview: "script",
    lines: [
      { label: "场景", value: "18 个段落" },
      { label: "角色", value: "7 组关系" },
      { label: "镜头", value: "64 条任务" },
    ],
  },
  {
    no: "02",
    kicker: "02 / PROJECT PRODUCING",
    title: "项目级制片管理",
    summary: "用看板管理剧集、任务和协作进度。",
    desc: "围绕集数、资产、成员、审核与交付节点组织进度，让教学项目和真实商业需求进入同一套制片看板。",
    detail: "每个创作环节都能对应负责人、状态和版本记录，团队可以快速确认当前堵点与下一步交付。",
    tags: ["项目看板", "多人协作", "任务状态", "版本审核"],
    preview: "project",
    lines: [
      { label: "第 12 集", value: "62% 进行中" },
      { label: "剧本", value: "已完成" },
      { label: "分镜", value: "审核中" },
      { label: "渲染", value: "排队中" },
    ],
  },
  {
    no: "03",
    kicker: "03 / ASSET LIBRARY",
    title: "资产化沉淀",
    summary: "把一次创作沉淀成可复用资产库。",
    desc: "角色、场景、道具、镜头模板、提示词与参考图统一沉淀为项目资产，支持复用、检索和团队共享。",
    detail: "创作过程不再只产出单张图或单条视频，而是形成可继续训练、复用和交付的资产包。",
    tags: ["角色库", "场景库", "提示词", "模板复用"],
    preview: "asset",
    lines: [
      { label: "角色资产", value: "24 个" },
      { label: "场景资产", value: "16 组" },
      { label: "镜头模板", value: "38 条" },
      { label: "提示词", value: "可追溯" },
    ],
  },
  {
    no: "04",
    kicker: "04 / CONSISTENCY ENGINE",
    title: "一致性引擎",
    summary: "控制角色、画风和场景的连续性。",
    desc: "围绕角色身份、服装、画风、场景和镜头语言建立一致性约束，减少连续镜头中的人物与视觉跳变。",
    detail: "适合短剧、动画、广告片等多镜头生产场景，让角色从分镜到成片都保持统一识别度。",
    tags: ["角色锁定", "风格锁定", "场景连续", "镜头约束"],
    preview: "consistency",
    lines: [
      { label: "身份锁定", value: "已开启" },
      { label: "服饰一致", value: "96%" },
      { label: "画风一致", value: "93%" },
      { label: "场景连续", value: "校验通过" },
    ],
  },
  {
    no: "05",
    kicker: "05 / SHOT CONTINUITY",
    title: "专业分镜+镜头连贯",
    summary: "把创意转成连续可拍的镜头表。",
    desc: "把景别、运镜、时长、转场和节奏组织成分镜计划，帮助视频生成更接近专业影视制作流程。",
    detail: "从文字脚本到镜头表，再到画面生成和剪辑节奏，保证每个镜头都有明确的叙事功能。",
    tags: ["景别规划", "运镜设计", "转场节奏", "镜头表"],
    preview: "shot",
    lines: [
      { label: "景别", value: "中近景" },
      { label: "运镜", value: "推轨" },
      { label: "时长", value: "4.2s" },
      { label: "转场", value: "动作匹配" },
    ],
  },
];

const styles = [
  { className: "style-cyber", title: "赛博朋克霓虹", desc: "高反差城市夜景、霓虹光源、冷暖撞色。" },
  { className: "style-film", title: "电影胶片质感", desc: "颗粒、柔和高光、复古色温与宽容度。" },
  { className: "style-ink", title: "国风水墨影像", desc: "留白、淡墨层次、东方构图与诗性运动。" },
  { className: "style-anime", title: "日系动画电影", desc: "清透天空、柔和人物光、手绘背景氛围。" },
  { className: "style-hk", title: "港风霓虹街景", desc: "潮湿街道、招牌光影、胶片年代感。" },
  { className: "style-noir", title: "黑白犯罪片", desc: "硬光阴影、低调布光、强烈人物轮廓。" },
  { className: "style-fantasy", title: "史诗奇幻", desc: "宏大场景、体积光、古典服饰与史诗构图。" },
  { className: "style-space", title: "科幻太空", desc: "深空蓝黑、舱内冷光、未来工业细节。" },
];

const active = ref(0);
const page = ref(0);
const emotionReady = ref(false);
const switching = ref(false);
const current = computed(() => features[active.value]);
let switchTimer = 0;

function loadScript(src: string) {
  const existing = document.querySelector(`script[data-portal-src="${src}"]`) as HTMLScriptElement | null;
  if (existing?.dataset.loaded === "1") return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const script = existing || document.createElement("script");
    const done = () => {
      script.dataset.loaded = "1";
      resolve();
    };
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", () => reject(new Error(src)), { once: true });
    if (!existing) {
      script.dataset.portalSrc = src;
      script.src = src;
      script.async = false;
      document.body.appendChild(script);
    }
  });
}

function ensureEmotionCss() {
  const base = import.meta.env.BASE_URL || "./";
  if (document.getElementById("portal-css-emotion-engine.css")) return;
  const link = document.createElement("link");
  link.id = "portal-css-emotion-engine.css";
  link.rel = "stylesheet";
  link.href = `${base}portal/emotion-engine.css`;
  document.head.appendChild(link);
}

async function bootEmotionEngine() {
  const base = import.meta.env.BASE_URL || "./";
  ensureEmotionCss();
  await loadScript(`${base}portal/emotion-engine.js`);
  (window as Window & { mountEmotionEngine?: () => void }).mountEmotionEngine?.();
}

ensureEmotionCss();

function setPage(index: number) {
  page.value = index;
  window.scrollTo({ top: 0 });
  if (index !== 1) return;
  emotionReady.value = true;
  nextTick(() => {
    bootEmotionEngine()
      .then(() => window.dispatchEvent(new Event("emotion-engine-redraw")))
      .catch(() => undefined);
  });
}

function selectFeature(index: number) {
  if (index === active.value) return;
  active.value = index;
  switching.value = true;
  window.clearTimeout(switchTimer);
  switchTimer = window.setTimeout(() => {
    switching.value = false;
  }, 220);
}

function onPointerEnter(event: PointerEvent, index: number) {
  if (event.pointerType === "touch") return;
  selectFeature(index);
}

function onKeydown(event: KeyboardEvent, index: number) {
  const nextKey = event.key === "ArrowRight" || event.key === "ArrowDown";
  const prevKey = event.key === "ArrowLeft" || event.key === "ArrowUp";
  if (!nextKey && !prevKey) return;
  event.preventDefault();
  const next = nextKey ? (index + 1) % features.length : (index - 1 + features.length) % features.length;
  selectFeature(next);
  const buttons = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll("button");
  buttons?.[next]?.focus();
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

onUnmounted(() => {
  window.clearTimeout(switchTimer);
  (window as Window & { stopEmotionEngine?: () => void }).stopEmotionEngine?.();
  document.querySelector("[data-emotion-engine]")?.removeAttribute("data-emotion-mounted");
});
</script>

<style scoped>
.engine-pager-dots {
  position: fixed;
  z-index: 60;
  left: 50%;
  bottom: 32px;
  display: flex;
  transform: translateX(-50%);
}
</style>
