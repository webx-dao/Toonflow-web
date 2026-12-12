<template>
  <div>
    <div v-show="!lab.workspace" id="marketing-view" class="reference-marketing">
      <PortalHeader active="home" login-mode="modal" @register="lab.onAction('register')" />
      <main>
        <section class="ref-hero" id="home">
          <div class="ref-hero-grid"></div>
          <div class="ref-hero-inner">
            <div class="ref-hero-copy reveal">
              <h1>AI全链<br />成果转化实验室</h1>
              <p>面向影视传媒与艺术设计高校，以低成本算力、AIGC 工作流、真实产业项目和成果转化通道，构建“校内练兵、市场买单”的新型产教协作体。</p>
              <div class="ref-hero-actions">
                <button class="ref-solid-button" type="button" @click="openStudioLogin">进入实验室 <span>↗</span></button>
                <a class="ref-outline-button" href="https://metamirror.me/" target="_blank" rel="noopener noreferrer">关于我们 <span>↗</span></a>
              </div>
            </div>
            <img class="ref-hero-object reveal delay-1" loading="eager" decoding="async" fetchpriority="high" :src="portalAsset('hero-glass-object.webp')" alt="蓝色玻璃质感 AI 视觉" />
          </div>
        </section>

        <section class="ref-blue-panel ref-overview" id="intro">
          <div class="ref-model-logos" aria-label="主流模型能力">
            <img v-for="logo in logos" :key="logo.alt" loading="lazy" decoding="async" :src="portalAsset(logo.file)" :alt="logo.alt" />
          </div>
          <div class="ref-section-head ref-light-head reveal">
            <h2>以人为本的AI产教协作体<br />双驱实现就业多样性</h2>
            <p>打通高校年轻创意产能与真实市场需求的传输链路，推动高校人才与创新成果共同走向市场，将单纯的教学实训升级为面向AI产业的人工智能应用中试平台。</p>
          </div>
          <div class="ref-intro-cards">
            <article class="reveal delay-1"><b>高校端</b><h3>教学与技术同步</h3><p>统一管理模型、算力、项目与账号权限，让教学内容持续对接产业流程。</p></article>
            <article class="reveal delay-2"><b>学生端</b><h3>能力可被证明</h3><p>通过真实周期、修改意见和客户反馈，形成可展示、可验证的项目履历。</p></article>
            <article class="reveal delay-3"><b>企业端</b><h3>低成本协同创新</h3><p>在高校验证 AIGC 工作流、发现复合型人才，降低技术试错和团队建设成本。</p></article>
          </div>
        </section>

        <section class="ref-section ref-capabilities" id="capabilities">
          <div class="ref-section-head reveal">
            <h2>实验室四大核心能力</h2>
            <p>以软件平台为底座，以校内空间为载体，以真实项目为牵引，形成可持续运营的成果转化机制。</p>
          </div>
          <div class="ref-capability-layout">
            <div class="ref-capability-tabs reveal" role="tablist" aria-label="实验室四大核心能力">
              <button
                v-for="(item, index) in capabilities"
                :key="item.title"
                class="ref-capability-tab"
                :class="{ active: capabilityIndex === index }"
                type="button"
                role="tab"
                :aria-selected="capabilityIndex === index"
                @click="capabilityIndex = index"
              >
                <span class="ref-capability-dot" aria-hidden="true"></span>
                <span class="ref-capability-text">
                  <span class="ref-capability-title">{{ item.title }}</span>
                  <span class="ref-capability-desc">{{ item.desc }}</span>
                </span>
              </button>
            </div>
            <div class="ref-capability-visual reveal delay-1">
              <img
                v-for="(item, index) in capabilities"
                v-show="seenCapabilities.includes(index)"
                :key="item.image"
                loading="lazy"
                decoding="async"
                :class="{ active: capabilityIndex === index }"
                :src="seenCapabilities.includes(index) ? portalAsset(item.image) : undefined"
                :alt="item.alt"
                :aria-hidden="capabilityIndex !== index"
              />
              <button type="button" @click="lab.onAction('workspace')">查看更多 <span>→</span></button>
            </div>
          </div>
        </section>

        <section class="ref-section ref-spaces" id="projects">
          <div class="ref-center-head reveal"><h2>一座实验室 两个创作空间</h2></div>
          <img class="ref-ribbon-visual reveal" loading="lazy" decoding="async" :src="portalAsset('space-ribbon-visual.webp')" alt="双空间流线视觉" />
          <div class="ref-space-switch reveal delay-1">
            <button type="button" @click="lab.onAction('offline-lab')">校内实体实验室</button>
            <button type="button" @click="lab.onAction('workspace')">元镜AI创作引擎</button>
          </div>
          <p class="ref-space-copy reveal delay-2">为影视行业全链路发展提供数字化转型支撑，助力打造具有区域特色的“AI + 影视”产业标杆。</p>
        </section>

        <section class="ref-blue-panel ref-market">
          <div class="ref-section-head ref-light-head reveal">
            <h2>从实验室到应用场</h2>
            <p>围绕学校课程、实训、竞赛、毕业设计与科研课题，形成“需求提出—联合研发—场景验证—成果转化—持续迭代”的闭环。</p>
          </div>
          <div class="ref-market-layout">
            <div class="ref-market-icons reveal">
              <img
                v-for="(item, index) in markets"
                v-show="seenMarkets.includes(index)"
                :key="item.image"
                loading="lazy"
                decoding="async"
                :class="{ active: marketIndex === index }"
                :src="seenMarkets.includes(index) ? portalAsset(item.image) : undefined"
                :alt="item.alt"
                :aria-hidden="marketIndex !== index"
              />
            </div>
            <div class="ref-market-slider reveal delay-1" aria-live="polite">
              <article v-for="(item, index) in markets" :key="item.title" class="ref-market-copy" :class="{ active: marketIndex === index }" :aria-hidden="marketIndex !== index">
                <h3>{{ item.title }}</h3>
                <p>{{ item.body }}</p>
                <div class="ref-market-stats">
                  <div v-for="stat in item.stats" :key="stat.label"><b>{{ stat.value }}</b><span>{{ stat.label }}</span></div>
                </div>
              </article>
            </div>
            <div class="ref-market-arrows">
              <button type="button" aria-label="上一项" @click="shiftMarket(-1)">↑</button>
              <button type="button" aria-label="下一项" @click="shiftMarket(1)">↓</button>
            </div>
          </div>
        </section>

        <section class="ref-section ref-plan" id="pricing">
          <div class="ref-center-head reveal"><h2>选择适合你的实验室方案</h2></div>
          <div class="ref-plan-actions reveal delay-1">
            <button type="button" @click="lab.onAction('offline-lab')">校内实体实验室</button>
            <button type="button" @click="lab.onAction('workspace')">元镜AI创作引擎</button>
          </div>
        </section>
        <PortalFooter />
      </main>
    </div>

    <section v-show="lab.workspace" class="app-view" aria-label="实验室线上创作平台">
      <aside class="app-sidebar">
        <a class="brand app-brand" href="#" @click.prevent><span class="brand-mark"><i></i><i></i></span><span>元镜 <b>AI</b></span></a>
        <nav>
          <button v-for="item in panels" :key="item.id" type="button" :class="{ active: lab.panel === item.id }" @click="lab.panel = item.id">
            <span>{{ item.icon }}</span>{{ item.label }}
          </button>
        </nav>
        <div class="sidebar-bottom">
          <button type="button" @click="lab.onAction('back-home')"><span>⌂</span>返回官网</button>
          <button type="button"><span>?</span>帮助中心</button>
        </div>
      </aside>
      <div class="app-main">
        <header class="app-header">
          <div><h2>{{ lab.panelTitle }}</h2><p>实验室 AI 创作平台</p></div>
          <div class="account-box">
            <div class="credit-pill">
              <span>⌁</span>
              <div><small>可用积分</small><b>{{ lab.creditsText }}</b></div>
              <button type="button" @click="lab.onAction('buy')">充值</button>
            </div>
            <button class="user-avatar" type="button" title="个人中心">林</button>
          </div>
        </header>

        <div class="app-content panel" :class="{ active: lab.panel === 'create' }">
          <div class="tool-tabs">
            <button v-for="item in tools" :key="item.name" type="button" :class="{ active: lab.tool === item.name }" @click="lab.tool = item.name">
              <span>{{ item.icon }}</span>{{ item.name }}
            </button>
          </div>
          <div class="studio-layout">
            <div class="creation-form">
              <div class="form-head">
                <div><h3>{{ lab.tool }}</h3><p>描述你想创作的画面，AI 将为你完成视觉表达。</p></div>
                <button class="history-btn" type="button">历史记录</button>
              </div>
              <label>创作描述 <span>灵感助手</span></label>
              <div class="prompt-input">
                <textarea v-model="lab.prompt" :placeholder="lab.toolPlaceholder"></textarea>
                <div>
                  <button type="button" @click="lab.randomPrompt()">换个灵感</button>
                  <small><b>{{ lab.promptCount }}</b> / 500</small>
                </div>
              </div>
              <label>选择模型</label>
              <div class="model-select-grid">
                <button type="button" :class="{ active: lab.selectedModel === 0 }" @click="lab.selectedModel = 0"><i class="model-purple">YJ</i><span><b>元镜 Vision</b><small>综合效果最佳</small></span><em>推荐</em></button>
                <button type="button" :class="{ active: lab.selectedModel === 1 }" @click="lab.selectedModel = 1"><i class="model-blue">KL</i><span><b>可灵 2.1</b><small>光影表现出色</small></span></button>
                <button type="button" :class="{ active: lab.selectedModel === 2 }" @click="lab.selectedModel = 2"><i class="model-orange">JM</i><span><b>即梦 3.0</b><small>中文理解优秀</small></span></button>
              </div>
              <div class="settings-row">
                <div><label>画面比例</label><select><option>16:9 横屏</option><option>9:16 竖屏</option><option>1:1 方形</option><option>4:3 经典</option></select></div>
                <div><label>生成数量</label><select><option>2 张</option><option>1 张</option><option>4 张</option></select></div>
                <div><label>创意强度</label><select><option>均衡</option><option>精准</option><option>自由</option></select></div>
              </div>
              <button class="generate-button" type="button" :disabled="lab.generating" @click="lab.generate()">
                <span>✦</span> {{ lab.resultMode === "done" ? "再次生成" : lab.generating ? "AI 正在创作..." : "立即生成" }}
                <small>{{ lab.generating ? "预计需要 3 秒" : "预计消耗 12 积分" }}</small>
              </button>
            </div>
            <div class="result-area">
              <div class="result-head"><h3>生成结果</h3><span>{{ lab.resultStatus }}</span></div>
              <div class="result-grid">
                <div v-if="lab.resultMode === 'empty'" class="empty-result"><div>✦</div><b>你的作品将在这里呈现</b><span>输入创作描述，开启第一次生成</span></div>
                <div v-else-if="lab.resultMode === 'loading'" class="empty-result"><div>✦</div><b>正在理解创作描述</b><span>模型调度与画面生成中...</span></div>
                <template v-else>
                  <div class="generated-art one"><div class="art-actions"><button type="button" title="收藏">♡</button><button type="button" title="下载">↓</button></div></div>
                  <div class="generated-art two"><div class="art-actions"><button type="button" title="收藏">♡</button><button type="button" title="下载">↓</button></div></div>
                </template>
              </div>
            </div>
          </div>
        </div>

        <div class="app-content panel" :class="{ active: lab.panel === 'works' }">
          <div class="workspace-page-head">
            <div><h3>我的作品</h3><p>管理创作版本，并提交老师点评或发起团队共创。</p></div>
            <button class="primary-button" type="button" @click="lab.panel = 'create'">＋ 新建作品</button>
          </div>
          <div class="work-list">
            <article class="work-card">
              <div class="work-cover cover-one"><span>AI 短片</span></div>
              <div class="work-info"><small>更新于今天 14:30</small><h4>云端城市概念短片</h4><p>分镜 12 · 素材 28 · 团队成员 3</p><div class="work-status review">王老师点评中</div></div>
              <div class="work-actions">
                <button type="button" @click="lab.onAction('invite-teacher')">提交老师点评</button>
                <button type="button" @click="lab.onAction('invite-classmate')">邀请同学共创</button>
              </div>
            </article>
            <article class="work-card">
              <div class="work-cover cover-two"><span>视觉设计</span></div>
              <div class="work-info"><small>更新于昨天 19:12</small><h4>非遗数字角色设定</h4><p>图像 16 · 版本 5 · 个人作品</p><div class="work-status done">已收到 2 条点评</div></div>
              <div class="work-actions">
                <button type="button" @click="lab.onAction('invite-teacher')">再次提交点评</button>
                <button type="button" @click="lab.onAction('invite-classmate')">邀请同学共创</button>
              </div>
            </article>
          </div>
        </div>

        <div class="app-content panel" :class="{ active: lab.panel === 'teacher' }">
          <div class="workspace-page-head">
            <div><h3>老师点评</h3><p>邀请校内教师或项目导师查看作品、批注版本并给出评价。</p></div>
            <button class="primary-button" type="button" @click="lab.onAction('invite-teacher')">邀请老师 →</button>
          </div>
          <div class="collab-grid">
            <article class="review-panel">
              <div class="review-author"><i>王</i><div><b>王晓明老师</b><span>数字媒体艺术系 · 已认证教师</span></div><em>刚刚</em></div>
              <p>“整体视觉方向已经成立。建议第 3 至第 5 镜头加强人物动机，并统一冷暖色关系。”</p>
              <div class="review-tags"><span>#叙事节奏</span><span>#色彩统一</span><span>#镜头调整</span></div>
              <button type="button">查看对应版本 →</button>
            </article>
            <article class="invite-explain">
              <span>◫</span>
              <h4>让指导随时发生</h4>
              <p>老师无需安装软件，通过邀请链接即可查看指定作品版本、逐帧批注并留下评价。</p>
              <ul><li>控制作品查看权限</li><li>保留每次修改与点评记录</li><li>支持校内教师和企业导师</li></ul>
            </article>
          </div>
        </div>

        <div class="app-content panel" :class="{ active: lab.panel === 'team' }">
          <div class="workspace-page-head">
            <div><h3>团队共创</h3><p>邀请同学加入作品，分配导演、设计、剪辑等角色并共享素材。</p></div>
            <button class="primary-button" type="button" @click="lab.onAction('invite-classmate')">邀请同学 →</button>
          </div>
          <div class="team-board">
            <div class="team-project">
              <div class="team-project-title"><span class="team-cover"></span><div><small>当前团队项目</small><h4>云端城市概念短片</h4></div><em>3 / 6 人</em></div>
              <div class="member-row"><i>林</i><div><b>林同学（我）</b><span>导演 / 发起人</span></div><em>在线</em></div>
              <div class="member-row"><i>陈</i><div><b>陈雨</b><span>视觉设计</span></div><em>10 分钟前</em></div>
              <div class="member-row"><i>周</i><div><b>周辰</b><span>剪辑与声音</span></div><em>昨天</em></div>
              <button type="button" @click="lab.onAction('invite-classmate')">＋ 添加团队成员</button>
            </div>
            <div class="activity-panel">
              <h4>协作动态</h4>
              <p><b>陈雨</b> 上传了 6 张角色概念图 <span>12:30</span></p>
              <p><b>林同学</b> 更新了第 3 版分镜 <span>11:45</span></p>
              <p><b>周辰</b> 对镜头 08 添加了评论 <span>昨天</span></p>
            </div>
          </div>
        </div>

        <div class="app-content panel" :class="{ active: lab.panel === 'projects' }">
          <div class="placeholder-panel"><span>◇</span><h3>校企共研与商业项目</h3><p>认证学生可参与真实命题、成果孵化与团队招募。</p></div>
        </div>
        <div class="app-content panel" :class="{ active: lab.panel === 'membership' }">
          <div class="placeholder-panel">
            <span>◉</span>
            <h3>会员中心</h3>
            <p>管理套餐、积分明细和订单记录。</p>
            <button class="primary-button" type="button" @click="lab.onAction('buy')">升级会员</button>
          </div>
        </div>
      </div>
    </section>

    <LabModals :lab="lab" />
    <div class="toast" :class="{ show: lab.toastOn }">{{ lab.toast }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from "vue";

import { portalAsset } from "./asset";
import { openStudioLogin } from "./router";
import { useLabSession, type LabPanel } from "./useLabSession";
import PortalHeader from "./components/PortalHeader.vue";
import PortalFooter from "./components/PortalFooter.vue";
import LabModals from "./components/LabModals.vue";

defineOptions({ name: "PortalHome" });

const lab = useLabSession();
const capabilityIndex = ref(0);
const marketIndex = ref(0);
const seenCapabilities = ref([0]);
const seenMarkets = ref([0]);

watch(capabilityIndex, (index) => {
  if (!seenCapabilities.value.includes(index)) seenCapabilities.value = [...seenCapabilities.value, index];
});
watch(marketIndex, (index) => {
  if (!seenMarkets.value.includes(index)) seenMarkets.value = [...seenMarkets.value, index];
});

const logos = [
  { file: "comfyuilogo.png", alt: "ComfyUI" },
  { file: "kling-logo.png", alt: "可灵 AI" },
  { file: "deepseek.png", alt: "DeepSeek" },
  { file: "tongyi-wanxiang-logo.png", alt: "通义万相" },
  { file: "jimeng-logo.png", alt: "即梦 AI" },
];

const capabilities = [
  { title: "普惠算力底座", desc: "统一接入主流大模型与算力 API，为学生和校内项目提供更低成本、更易管理的创作资源。", image: "home-capability-compute.webp", alt: "普惠算力底座视觉" },
  { title: "AIGC工作流平台", desc: "将 ComfyUI、视频生成、数字人和自动化编排整合为统一工作台，帮助学生快速完成从创意到样片的迭代。", image: "home-capability-workflow.webp", alt: "AIGC 工作流平台视觉" },
  { title: "真实项目实训", desc: "把企业真实订单拆解为可执行任务，让学生在客户反馈、导师评审和团队协作中积累可验证作品。", image: "home-capability-practice.webp", alt: "真实项目实训视觉" },
  { title: "成果转化通道", desc: "把课程案例、项目原型和成熟作品封装为成果包，形成可推广、可复用、可交易的创新资产。", image: "home-capability-transfer.webp", alt: "成果转化通道视觉" },
];

const markets = [
  {
    title: "教学场景孵化",
    image: "market-teaching-incubation.webp",
    alt: "教学场景孵化视觉",
    body: "依托“AI教学助手”与“虚拟仿真实训系统”等工具，项目计划每年围绕人工智能应用基础、AIGC内容创作等方向，联合开发3-5门专业课程。通过将企业真实项目转化为教学案例，预计每年可沉淀20-30个高质量教学案例，覆盖AIGC内容创作、数字孪生项目实践等前沿领域，确保教学内容与产业技术周级迭代速度保持同步。",
    stats: [
      { value: "3-5门", label: "专业课程" },
      { value: "20-30个", label: "高质量教学案例" },
    ],
  },
  {
    title: "项目实践验证",
    image: "market-project-practice.webp",
    alt: "项目实践验证视觉",
    body: "实验室构建了“校内练兵、市场买单”的实战机制，每年预计承接并转化20-30个真实商业需求。学生团队在企业导师指导下，利用AIGC工作流平台进行原型开发与测试，预计每年产出50-100件实践作品，并力争将学生相关岗位就业匹配度提升20%-30%，直接解决简历标签化与能力证明薄弱的痛点。",
    stats: [
      { value: "20-30个", label: "真实商业需求" },
      { value: "50-100件", label: "实践作品" },
      { value: "20%-30%", label: "岗位匹配提升" },
    ],
  },
  {
    title: "成果标准化",
    image: "market-result-standardization.webp",
    alt: "成果标准化视觉",
    body: "项目建立了从原型到成果的标准化封装流程，预计每年将5-8个成熟项目整理为可复制的“成果包”。这些成果包包含课程资源、软件工具、案例库及数据集等，并推动3-5项成果转化与推广，形成“需求提出-联合研发-场景验证-成果转化”的标准化闭环机制。",
    stats: [
      { value: "5-8个", label: "成熟成果包" },
      { value: "3-5项", label: "成果转化推广" },
    ],
  },
  {
    title: "校企联合推广",
    image: "market-school-enterprise-promotion.webp",
    alt: "校企联合推广视觉",
    body: "通过共建共管机制，每年计划向校内其他专业及兄弟院校推广10-15个成熟的项目原型与教学工具。同时，依托“AI畅想家”沙龙及行业生态圈，每年举办150+场技术与艺术交叉沙龙，链接1200+行业达人，将实验室打造为区域性的“AI+影视”产业标杆及数字技术工程师培育基地。",
    stats: [
      { value: "10-15个", label: "推广项目原型" },
      { value: "150+场", label: "跨界沙龙" },
      { value: "1200+", label: "行业达人链接" },
    ],
  },
];

const panels: { id: LabPanel; icon: string; label: string }[] = [
  { id: "create", icon: "✦", label: "线上创作" },
  { id: "works", icon: "▧", label: "我的作品" },
  { id: "teacher", icon: "◫", label: "老师点评" },
  { id: "team", icon: "◎", label: "团队共创" },
  { id: "projects", icon: "◇", label: "共研项目" },
  { id: "membership", icon: "◉", label: "会员中心" },
];

const tools = [
  { name: "图像生成", icon: "✦" },
  { name: "视频生成", icon: "▷" },
  { name: "智能分镜", icon: "▦" },
  { name: "数字人", icon: "◉" },
];

function shiftMarket(step: number) {
  marketIndex.value = (marketIndex.value + step + markets.length) % markets.length;
}

let revealObserver: IntersectionObserver | undefined;

onMounted(() => {
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll(".reference-marketing .reveal").forEach((el) => revealObserver?.observe(el));
});

onUnmounted(() => revealObserver?.disconnect());
</script>
