<template>
  <main class="inner-main star-workshop">
    <section class="star-hero wave-surface">
      <siteWaveDecoration />
      <div class="star-hero-copy">
        <h1>创星工场<br /><em>青年创意孵化</em></h1>
        <p>依托 AI 创作能力，元镜视界携手高校与产业伙伴，汇聚青年创作者，以真实项目贯通人才培养、团队共创与成果转化。</p>
        <div class="star-actions">
          <button type="button" class="star-button star-button--primary" @click="onAction('workspace')">
            <svg class="star-button-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="8" cy="6" r="2.3" /><circle cx="16" cy="6" r="2.3" />
              <circle cx="12" cy="13" r="2.3" />
              <path d="M2.5 16v-1.4a4.1 4.1 0 0 1 4.1-4.1h1 M21.5 16v-1.4a4.1 4.1 0 0 0-4.1-4.1h-1 M7.5 21v-1a4.5 4.5 0 0 1 4.5-2.8 4.5 4.5 0 0 1 4.5 2.8v1" />
            </svg>
            加入团队
          </button>
        </div>
      </div>
      <figure class="star-hero-art">
        <responsiveImage src="/portal/assets/star-workshop-cutout-v2.webp" sizes="(max-width: 850px) 100vw, 52vw" alt="透明玻璃环绕的数字角色、场景与分镜创作组合" fetchpriority="high" decoding="async" />
      </figure>
    </section>

    <section id="star-cooperation" class="star-section">
      <div class="star-section-head">
        <div>
          <div class="star-eyebrow"><span /> CO-CREATION &amp; INCUBATION</div>
          <h2>校企共创 · 青年创意孵化</h2>
        </div>
      </div>
      <p class="star-section-intro">高校、产业与青年创作者共同参与，在项目的每个阶段连接专业培养与市场应用。</p>
      <div class="star-step-grid">
        <button v-for="(step, index) in steps" :key="step.title" type="button" class="star-step"
          :class="{ 'is-selected': stepIndex === index }" :aria-pressed="stepIndex === index" @click="stepIndex = index">
          <span class="star-step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path v-for="path in stepIcons[index]" :key="path" :d="path" />
            </svg>
          </span><strong>{{ step.title }}</strong>
        </button>
      </div>
      <div class="star-coop-detail" aria-live="polite">
        <div class="star-coop-visual" aria-hidden="true">
          <Transition name="star-stage-image" mode="out-in">
            <responsiveImage :key="stepIndex" :src="portalAsset(`star-stage-0${stepIndex + 1}.webp`)" alt="" decoding="async" />
          </Transition>
        </div>
        <div class="star-coop-summary">
          <span class="star-detail-label">阶段 0{{ stepIndex + 1 }} · 阶段成果 {{ steps[stepIndex].output }}</span>
          <h3>{{ steps[stepIndex].title }}</h3><p>{{ steps[stepIndex].desc }}</p>
        </div>
        <div class="star-coop-roles">
          <p><b>高校</b><span>{{ steps[stepIndex].school }}</span></p>
          <p><b>产业伙伴</b><span>{{ steps[stepIndex].industry }}</span></p>
          <p><b>创作者</b><span>{{ steps[stepIndex].student }}</span></p>
        </div>
      </div>
    </section>

    <section id="star-business" class="star-section">
      <div class="star-section-head">
        <div>
          <div class="star-eyebrow"><span /> APPLICATION SCENARIOS</div>
          <h2>产业应用场景</h2>
        </div>
      </div>
      <div class="star-business-grid">
        <button v-for="(business, index) in businesses" :key="business.title" type="button"
          class="star-business-card" :class="{ 'is-selected': businessIndex === index }"
          :aria-pressed="businessIndex === index" @click="businessIndex = index">
          <responsiveImage :src="portalAsset(business.image)" :alt="business.title + ' 示意图'" loading="lazy" decoding="async" />
          <span class="star-business-title">
            <strong>{{ business.title }}</strong><small>0{{ index + 1 }}</small>
          </span>
        </button>
      </div>
      <div class="star-support-detail" aria-live="polite">
        <div>
          <span class="star-detail-label">业务方向 0{{ businessIndex + 1 }}</span>
          <h3>{{ businesses[businessIndex].title }}</h3>
          <p>{{ businesses[businessIndex].desc }}</p>
        </div>
        <div class="star-business-facts">
          <p><b>交付内容</b> {{ businesses[businessIndex].deliverables }}</p>
          <p><b>合作方式</b> {{ businesses[businessIndex].cooperation }}</p>
        </div>
      </div>
    </section>

    <section id="star-projects" class="star-section">
      <div class="star-section-head">
        <div>
          <div class="star-eyebrow"><span /> ACTIVE PROJECTS</div>
          <h2>加入创作项目</h2>
        </div>
      </div>
      <div class="star-project-grid">
        <article v-for="project in IP_PROJECTS" :key="project.no" class="star-project-card">
          <div class="star-project-image">
            <responsiveImage :src="portalAsset(projectImages[project.cover])" :alt="project.title + ' 项目海报'" loading="lazy" decoding="async" />
          </div>
          <div class="star-project-body">
            <div class="star-project-meta"><span>{{ project.kind }}</span><span>{{ project.status }}</span></div>
            <h3>{{ project.title }}</h3>
            <p>{{ projectNarratives[project.no] }}</p>
            <div class="star-progress-label">{{ project.progressLabel }}</div>
            <div class="star-progress" aria-hidden="true"><i :style="{ width: project.width }" /></div>
            <button type="button" class="star-card-button" @click="openProject(project)">查看项目 <span aria-hidden="true">↗</span></button>
          </div>
        </article>
      </div>
    </section>

    <section class="star-section star-growth">
      <h2>创意、协作与成果转化一体化赋能</h2>
      <span class="star-growth-rule" aria-hidden="true" />
      <p>面向高校创作者开放项目协作，参与从创意开发到作品交付的真实创作。</p>
      <div class="star-actions">
        <button type="button" class="star-button star-button--outline" @click="onAction('register')">加入创作团队</button>
        <button type="button" class="star-button star-button--outline" @click="viewActiveProjects">查看在研项目</button>
      </div>
    </section>

    <Teleport to="body">
      <div v-if="activeProject" class="star-dialog-backdrop" @click.self="closeProject">
        <section ref="projectDialog" class="star-dialog" role="dialog" aria-modal="true" aria-labelledby="star-dialog-title">
          <button type="button" class="star-dialog-close" aria-label="关闭项目详情" @click="closeProject">×</button>
          <responsiveImage :src="portalAsset(projectImages[activeProject.cover])" :alt="activeProject.title + ' 项目海报'" />
          <div class="star-dialog-body">
            <div class="star-project-meta"><span>{{ activeProject.kind }}</span><span>{{ activeProject.status }}</span></div>
            <h2 id="star-dialog-title">{{ activeProject.title }}</h2>
            <p>{{ projectNarratives[activeProject.no] }}</p>
            <div class="star-progress-label">{{ activeProject.progressLabel }}</div>
            <div class="star-progress" aria-hidden="true"><i :style="{ width: activeProject.width }" /></div>
            <button type="button" class="star-button star-button--primary" @click="registerFromProject">注册创作者账号 <span aria-hidden="true">↗</span></button>
          </div>
        </section>
      </div>
    </Teleport>
  </main>
</template>

<script setup lang="ts">
import responsiveImage from './components/responsiveImage.vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { IP_PROJECTS, portalAsset } from './data/portalData';
import type { PortalRouteName } from './portalTypes';

const props = defineProps<{
  onNavigate: (name: PortalRouteName, params?: Record<string, string>, query?: Record<string, string>) => void;
  onAction: (action: string) => void;
  showToast: (msg: string) => void;
}>();

const businessIndex = ref(0);
const businesses = [
  { title: '商业短剧', image: 'case-cover-drama.webp', desc: '以品牌叙事与类型化内容为切入点，探索微短剧、AI 漫剧的联合开发。', deliverables: '剧本、分镜、概念样片、成片', cooperation: '品牌定制 · 联合出品' },
  { title: '文旅融媒体', image: 'case-cover-tourism.webp', desc: '以地域文化为创作基底，将非遗、历史与文旅场景融入具有辨识度的影像叙事。', deliverables: '文旅短片、非遗 IP、景区导览内容', cooperation: '内容定制 · 文创合作' },
  { title: '原创 IP 开发', image: 'campus-case-heritage-avatar.webp', desc: '围绕角色、世界观与视觉语言，沉淀具有延展性的原创数字内容资产。', deliverables: '角色设定、世界观、视觉资产、作品集', cooperation: '联合孵化 · 版权运营' },
  { title: '海外内容协作', image: 'engine-style-hk-neon-street.webp', desc: '面向跨文化传播需求，协同视觉开发、语言本地化与多版本内容适配。', deliverables: '分镜、概念设计、配音与版本适配', cooperation: '制作协作 · 发行合作' },
];
const projectImages: Record<string, string> = {
  'ip-cover-1': 'ip-project-mother-3am.webp',
  'ip-cover-2': 'ip-project-heir-against-wind.webp',
  'ip-cover-3': 'ip-project-cloud-store.webp',
  'ip-cover-4': 'ip-project-moon-river.webp',
};
const projectNarratives: Record<string, string> = {
  '01': '以都市家庭关系为叙事核心，围绕已完成的概念样片开展影像、声音与剪辑协作。',
  '02': '以青年成长与身份抉择为主题，推进人物塑造、分集叙事与视觉分镜开发。',
  '03': '以轻喜剧形式呈现青年生活，围绕角色与场景风格开展 AI 影像和动画创作。',
  '04': '以东方幻想世界为背景，探索视觉设定、导演表达与后期制作的团队协同。',
};
const steps = [
  { title: '创意发现', desc: '汇聚青年原创表达，结合产业议题识别具备应用潜力的创意。', school: '发掘创作人才与选题', industry: '提供行业视角与需求', student: '提出创意与概念方案', output: '创意提案' },
  { title: '团队共创', desc: '围绕项目目标连接不同专业能力，建立分工清晰的创作团队。', school: '组织跨专业协作', industry: '引入项目导师与标准', student: '承担角色与阶段任务', output: '团队与创作计划' },
  { title: 'AI 研创', desc: '以元镜影擎支持角色、场景与叙事开发，在持续迭代中形成概念样片。', school: '开展专业指导', industry: '参与方向与质量评审', student: '完成视觉开发与样片', output: '概念样片' },
  { title: '产业验证', desc: '将作品带入真实应用场景，以客户反馈与交付标准检验商业可行性。', school: '评价项目实践成果', industry: '验证需求与交付质量', student: '依据反馈优化作品', output: '验证与交付方案' },
  { title: '成果运营', desc: '沉淀作品与创作贡献，按项目约定推进授权、定制交付或联合运营。', school: '沉淀教学与人才成果', industry: '协同授权与项目运营', student: '积累作品与项目履历', output: '作品与授权资料' },
];
const stepIcons = [
  ['M9 18h6 M10 21h4', 'M8.5 14.5a6 6 0 1 1 7 0c-.9.7-1.5 1.6-1.5 2.5h-4c0-.9-.6-1.8-1.5-2.5Z'],
  ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z', 'M2.5 20v-1.5a6.5 6.5 0 0 1 13 0V20 M16 4.5a3.5 3.5 0 0 1 0 7 M17 13a6 6 0 0 1 4.5 5.8V20'],
  ['M7 7h10v10H7z M10 10h4v4h-4z', 'M9 3v4 M15 3v4 M9 17v4 M15 17v4 M3 9h4 M3 15h4 M17 9h4 M17 15h4'],
  ['M12 3 4.5 6v5.5c0 4.3 3.1 7.4 7.5 9.5 4.4-2.1 7.5-5.2 7.5-9.5V6L12 3Z', 'm8.5 12 2.5 2.5 4.8-5'],
  ['M8 3h8v5a4 4 0 0 1-8 0V3Z M8 5H4v2a4 4 0 0 0 4 4 M16 5h4v2a4 4 0 0 1-4 4', 'M12 12v5 M8 21h8 M9 17h6v4H9z'],
];
const stepIndex = ref(0);
const viewActiveProjects = () => {
  document.getElementById('star-projects')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
};
type Project = (typeof IP_PROJECTS)[number];
const activeProject = ref<Project | null>(null);
const projectDialog = ref<HTMLElement | null>(null);
let previousFocus: HTMLElement | null = null;
let previousOverflow = '';

const openProject = async (project: Project) => {
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  activeProject.value = project;
  await nextTick();
  projectDialog.value?.querySelector<HTMLElement>('button')?.focus();
};
const closeProject = async () => {
  activeProject.value = null;
  document.body.style.overflow = previousOverflow;
  await nextTick();
  previousFocus?.focus();
};
const registerFromProject = async () => {
  await closeProject();
  props.onAction('register');
};
const onDialogKeydown = (event: KeyboardEvent) => {
  if (!activeProject.value) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    void closeProject();
  } else if (event.key === 'Tab' && projectDialog.value) {
    const items = Array.from(projectDialog.value.querySelectorAll<HTMLElement>('button, a[href]'));
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
};
onMounted(() => window.addEventListener('keydown', onDialogKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onDialogKeydown);
  if (activeProject.value) document.body.style.overflow = previousOverflow;
});
</script>
