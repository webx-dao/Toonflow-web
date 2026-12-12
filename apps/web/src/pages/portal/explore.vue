<template>
  <main class="ip-lite-main">
    <section class="ip-lite-hero">
      <div class="ip-lite-copy">
        <div class="eyebrow"><span></span> IP INCUBATION</div>
        <h1>点亮校园原创 IP，<br />打通创作生产与商业未来</h1>
        <p>围绕原创角色、虚拟偶像、文旅形象、短剧人物与品牌 IP，元镜视界提供 AI 工具、算力补贴、商业订单、版权确权和导师资源，帮助创作者把作品从概念推进到真实交付。</p>
        <div class="ip-lite-actions">
          <router-link :to="{ name: 'login' }">申请入驻孵化</router-link>
          <a href="#ip-lite-support" @click.prevent="scrollTo('ip-lite-support')">查看扶持内容</a>
        </div>
      </div>
    </section>

    <section id="ip-lite-support" class="ip-lite-section ip-lite-support">
      <div class="ip-lite-head">
        <div class="eyebrow"><span></span> SUPPORT</div>
        <h2>四类核心扶持</h2>
        <p>删繁就简，把创作者最需要的资源压缩到技术、订单、版权和成长四个入口。</p>
      </div>
      <div class="ip-lite-card-grid">
        <article v-for="item in supports" :key="item.title">
          <img loading="lazy" decoding="async" :src="portalAsset(item.image)" :alt="item.alt" />
          <div><small>{{ item.no }}</small><h3>{{ item.title }}</h3><p>{{ item.desc }}</p></div>
        </article>
      </div>
    </section>

    <section class="ip-lite-projects">
      <div class="ip-lite-project-head">
        <div>
          <div class="eyebrow light"><span></span> PROJECT POOL</div>
          <h2>IP孵化创作项目池</h2>
        </div>
        <p>不同类型、不同团队、不同题材。多种影视项目可通过自身情况选择参与，打通IP商业未来。</p>
      </div>
      <div class="ip-project-grid">
        <article v-for="project in projects" :key="project.title" class="ip-project-card">
          <div class="ip-project-cover" :class="project.cover"><span>{{ project.kind }}</span><i>{{ project.no }}</i></div>
          <div class="ip-project-body">
            <div class="ip-card-meta"><span>{{ project.status }}</span><b>{{ project.progressLabel }}</b></div>
            <h3>{{ project.title }}</h3>
            <p>{{ project.desc }}</p>
            <div class="ip-progress"><i :style="{ width: project.width }"></i></div>
            <button type="button" @click="joinProject">申请参与项目</button>
          </div>
        </article>
      </div>
      <div class="ip-lite-project-flow">
        <article><b>项目征集</b><span>学生可提交原创选题、剧本或概念作品。</span></article>
        <article><b>团队招募</b><span>按导演、编剧、视觉、声音与后期公开招募。</span></article>
        <article><b>样片打磨</b><span>提供算力、工具和导师支持完成项目样片。</span></article>
        <article><b>发布推广</b><span>优秀项目进入成果展映、平台传播与后续开发。</span></article>
      </div>
    </section>

    <section id="campus-works" class="ip-campus-works">
      <div class="ip-campus-works-head">
        <div>
          <div class="eyebrow"><span></span> CAMPUS TV SHOW</div>
          <div class="ip-campus-title-row">
            <h2>优秀高校作品</h2>
            <router-link class="ip-campus-more" :to="{ name: 'portal-works' }">查看更多</router-link>
          </div>
        </div>
        <p>汇集高校原创影像短片，覆盖虚拟偶像、国风幻想、AI 实验多元题材，一站式展映校园优质 AIGC 创作。</p>
      </div>
      <div class="ip-tv-rail">
        <article v-for="work in campusWorks" :key="work.id" class="ip-tv-card" @pointerenter="playPreview" @pointerleave="stopPreview" @focusin="playPreview" @focusout="stopPreview">
          <router-link :to="{ name: 'portal-work', params: { id: work.id } }" :aria-label="`播放 ${work.title}`">
            <div class="ip-tv-poster">
              <img loading="lazy" decoding="async" :src="work.poster" :alt="`${work.title} 视频预览图`" />
              <video muted loop playsinline preload="none" :poster="work.poster" :data-preview-src="work.video"></video>
            </div>
            <div class="ip-tv-info">
              <small>优秀高校作品 · {{ work.category }}</small>
              <h3>{{ work.title }}</h3>
              <p>{{ work.blurb }}</p>
            </div>
          </router-link>
        </article>
      </div>
    </section>

    <section class="ip-lite-section ip-lite-path">
      <div class="ip-lite-path-copy">
        <div class="eyebrow light"><span></span> PATH</div>
        <h2>从角色设定到IP变现</h2>
        <p>实验室不只提供工具，也把项目带入市场反馈。每个团队都围绕“创作验证、订单交付、成果沉淀”推进，减少无效试错。</p>
      </div>
      <div class="ip-lite-steps">
        <article><b>1</b><h3>锁定视觉 DNA</h3><p>用少量素材训练稳定风格，形成角色、分镜、短视频和数字人资产。</p></article>
        <article><b>2</b><h3>进入真实需求池</h3><p>匹配平台商单、品牌联名和文旅传播需求，在导师指导下完成交付。</p></article>
        <article><b>3</b><h3>沉淀可复制成果</h3><p>整理案例库、版权资产和项目履历，为就业、创业和后续融资提供证明。</p></article>
      </div>
    </section>

    <section class="ip-lite-loop">
      <figure>
        <img loading="lazy" decoding="async" :src="portalAsset('ip-growth-loop.webp?v=20260702-1621')" alt="校企定向培育与平台自主变现视觉" />
      </figure>
      <div>
        <div class="eyebrow"><span></span> GROWTH LOOP</div>
        <h2>校企定向培育 + 平台自主变现</h2>
        <p>优质原创 IP 完成孵化后，通过平台承接商业内容形成营收回流，反哺算力补贴、创作扶持、沙龙活动和师资培训，形成可持续的自造血孵化生态。</p>
        <div class="ip-lite-stats">
          <span><b>20-30</b>年度真实需求</span>
          <span><b>10-15</b>年度 IP 原型</span>
          <span><b>5-8</b>标准化案例库</span>
        </div>
        <router-link :to="{ name: 'login' }">提交 IP 孵化申请 <span>↗</span></router-link>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { inject } from "vue";

import { portalAsset } from "./asset";
import { campusWorks } from "./campusWorks";
import { portalToastKey } from "./toast";

defineOptions({ name: "PortalExplore" });

const showToast = inject(portalToastKey, (message: string) => message);

const supports = [
  { no: "01", title: "AI 创作工具与算力", desc: "开放角色稳定生成、AI 编剧、分镜、数字人、配音与质检能力，并配套 Token 补贴和本地 LoRA 训练。", image: "ip-support-tools-compute.webp?v=20260702-1619", alt: "AI 创作工具与算力视觉" },
  { no: "02", title: "平台商单与品牌共创", desc: "对接短剧、品牌定制、虚拟偶像短视频和文旅数字 IP 订单，让校园团队参与真实交付。", image: "ip-support-orders-brand.webp?v=20260702-1619", alt: "平台商单与品牌共创视觉" },
  { no: "03", title: "版权确权与项目履历", desc: "协助作品版权、软著、专利和区块链存证，并沉淀可验证的项目贡献画像。", image: "ip-support-copyright-profile.webp?v=20260702-1619", alt: "版权确权与项目履历视觉" },
  { no: "04", title: "导师陪跑与创业通道", desc: "引入产业导师、AI 创意沙龙和职业认证资源，成熟项目进入企业签约与园区入驻通道。", image: "ip-support-mentor-startup.webp?v=20260702-1619", alt: "导师陪跑与创业通道视觉" },
];

const projects = [
  { no: "01", cover: "ip-cover-1", kind: "都市情感短剧", status: "样片打磨中", progressLabel: "孵化进度 65%", title: "凌晨三点的母亲", desc: "已完成剧本与概念样片，正在招募剪辑、声音和视觉方向学生。", width: "65%" },
  { no: "02", cover: "ip-cover-2", kind: "现实成长题材", status: "剧本开发中", progressLabel: "孵化进度 35%", title: "逆风继承人", desc: "正在进行人物设定和分集大纲开发，开放编剧与分镜方向报名。", width: "35%" },
  { no: "03", cover: "ip-cover-3", kind: "青年轻喜剧", status: "视觉开发中", progressLabel: "孵化进度 50%", title: "云端小卖部", desc: "角色与场景风格已确定，开放 AI 影像、动画和音乐方向报名。", width: "50%" },
  { no: "04", cover: "ip-cover-4", kind: "东方幻想叙事", status: "团队招募中", progressLabel: "孵化进度 25%", title: "月河旧梦", desc: "项目完成选题评估，正在招募导演、视觉设计和后期制作成员。", width: "25%" },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function joinProject() {
  showToast("项目参与申请将在正式上线后开放");
}

function playPreview(event: Event) {
  const card = event.currentTarget as HTMLElement;
  const video = card.querySelector("video");
  card.classList.add("is-previewing");
  if (!video) return;
  const source = video.dataset.previewSrc || "";
  if (source && !video.getAttribute("src")) video.src = source;
  video.play()?.then(() => card.classList.add("is-playing")).catch(() => card.classList.remove("is-playing"));
}

function stopPreview(event: Event) {
  const card = event.currentTarget as HTMLElement;
  const video = card.querySelector("video");
  card.classList.remove("is-previewing", "is-playing");
  if (!video) return;
  video.pause();
  video.currentTime = 0;
}
</script>
