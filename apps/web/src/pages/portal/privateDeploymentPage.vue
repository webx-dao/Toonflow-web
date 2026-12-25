<template>
  <main class="deployment-page wave-surface">
    <siteWaveDecoration page />
    <section class="deployment-hero deployment-wrap">
      <div class="deployment-intro">
        <div class="deployment-kicker"><i /> ENTERPRISE SOLUTIONS</div>
        <h1>私有化部署<span>企业专属 AI 创作平台</span></h1>
        <p>将元镜创作引擎部署至企业服务器或私有云，结合算力托管与持续技术运维，构建贴合团队工作流的 AI 创作环境。</p>
        <div class="deployment-actions">
          <button type="button" class="deployment-primary" @click="consult">咨询部署方案 <span aria-hidden="true">↗</span></button>
          <a class="deployment-secondary" :href="guideUrl" download="元镜视界-私有化部署操作指南.pdf">下载操作文档 <span aria-hidden="true">↓</span></a>
        </div>
      </div>

      <figure class="architecture-figure">
        <div class="architecture-heading"><span><i /> 部署架构示意</span><small>DEPLOYMENT ARCHITECTURE</small></div>
        <svg class="architecture-art" viewBox="0 0 640 365" role="img" aria-labelledby="architecture-title">
          <title id="architecture-title">企业私有环境中的创作引擎与托管算力连接示意图</title>
          <defs>
            <linearGradient id="dp-platform" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5fffc"/><stop offset="1" stop-color="#a6d9d5"/></linearGradient>
            <linearGradient id="dp-front" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e8f8f5"/><stop offset="1" stop-color="#8cbfbe"/></linearGradient>
            <linearGradient id="dp-side" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#57b8b1"/><stop offset="1" stop-color="#277e83"/></linearGradient>
            <linearGradient id="dp-chip" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5ce2d0"/><stop offset="1" stop-color="#0b899e"/></linearGradient>
            <linearGradient id="dp-cloud" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6fffc"/><stop offset=".55" stop-color="#a7e6db"/><stop offset="1" stop-color="#48b6c4"/></linearGradient>
            <pattern id="dp-floor-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#4c9b9d" stroke-opacity=".23" stroke-width="1"/></pattern>
            <filter id="dp-shadow" x="-30%" y="-40%" width="170%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
          </defs>
          <g opacity=".7" transform="translate(38 235) matrix(1 .5 -1 .5 265 0)"><rect width="300" height="250" fill="url(#dp-floor-grid)"/></g>
          <ellipse cx="245" cy="306" rx="120" ry="22" fill="#348f91" opacity=".18" filter="url(#dp-shadow)"/>
          <g stroke="#6caeae" stroke-width="1.2" stroke-linejoin="round">
            <path d="m69 253 156 78 137-69-156-78Z" fill="url(#dp-platform)"/>
            <path d="m69 253 156 78v10L69 263Z" fill="url(#dp-front)"/>
            <path d="m225 331 137-69v10l-137 69Z" fill="url(#dp-side)"/>
            <path d="m107 167 131 65 68-34-131-65Z" fill="url(#dp-platform)"/>
            <path d="m107 167 131 65v74l-131-65Z" fill="url(#dp-front)"/>
            <path d="m238 232 68-34v74l-68 34Z" fill="url(#dp-side)"/>
          </g>
          <g transform="matrix(1 .5 0 1 107 167)">
            <g v-for="y in [8, 29, 50]" :key="y">
              <rect x="8" :y="y" width="115" height="16" rx="3" fill="#d8eeeb" stroke="#8bb8b7"/>
              <path :d="`M35 ${y + 6}h75 M35 ${y + 10}h55`" stroke="#81adad" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="19" :cy="y + 8" r="3" fill="#10a99d"/>
            </g>
          </g>
          <g transform="matrix(1 .5 -1 .5 175 133)">
            <rect x="27" y="12" width="70" height="43" rx="5" fill="url(#dp-chip)" stroke="#168f99"/>
            <rect x="39" y="20" width="46" height="26" rx="3" fill="#b4f7e9" stroke="#168f99"/>
            <path d="M32 25h6m-6 8h6m-6 8h6m48-16h7m-7 8h7m-7 8h7" stroke="#e0fff6" stroke-width="2"/>
          </g>
          <path class="connection-line" d="M306 236 351 214 392 234 445 207 445 177" fill="none" stroke="#078fa4" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round"/>
          <g fill="#e7fff8" stroke="#149c9e" stroke-width="2"><circle cx="306" cy="236" r="5"/><circle cx="392" cy="234" r="5"/><circle cx="445" cy="207" r="5"/></g>
          <ellipse cx="465" cy="193" rx="83" ry="13" fill="#419c9f" opacity=".18" filter="url(#dp-shadow)"/>
          <g stroke="#50a9ac" stroke-linejoin="round">
            <path d="M390 157c-18-2-27-14-24-29 2-13 12-22 26-23 3-22 21-38 44-38 20 0 36 11 43 28 17-5 35 5 39 22 18 1 30 12 30 27 0 15-13 26-31 26H401Z" fill="url(#dp-cloud)" stroke-width="1.5"/>
            <path d="M391 154c-14-3-20-13-17-24 3-11 12-18 24-18 3-23 19-37 40-37 18 0 33 11 39 28 16-6 31 4 34 19 18-1 29 9 29 21 0 12-10 20-25 20H402" fill="none" stroke="#effffb" stroke-width="2" opacity=".8"/>
            <path d="m420 136 27-14 27 14-27 14Z" fill="#d9fff3"/>
            <path d="m420 136 27 14v12l-27-14Z" fill="#75c6bc"/>
            <path d="m447 150 27-14v12l-27 14Z" fill="#299da4"/>
          </g>
          <g fill="#368d93" opacity=".8"><circle cx="338" cy="135" r="2"/><circle cx="556" cy="94" r="2"/><circle cx="376" cy="79" r="2"/></g>
          <g font-size="12" font-weight="600" fill="#286a72"><text x="101" y="357">企业私有环境</text><text x="435" y="190">托管算力</text></g>
        </svg>
        <figcaption><span><i /> 创作引擎</span><span><i /> 安全连接</span><span><i /> 算力服务</span></figcaption>
      </figure>
    </section>

    <section id="deployment-services" class="deployment-wrap deployment-services">
      <div class="deployment-section-heading"><div class="deployment-kicker"><i /> SERVICE SCOPE</div><h2>一体化部署服务</h2></div>
      <div class="service-grid">
        <article v-for="(service, index) in services" :key="service.title" class="service-card">
          <div class="service-card-top">
            <span class="service-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="service.icon" /></svg></span>
            <span class="service-index">0{{ index + 1 }}</span>
          </div>
          <h3>{{ service.title }}</h3><p>{{ service.text }}</p>
        </article>
      </div>
    </section>

    <section class="deployment-wrap deployment-process">
      <div class="deployment-section-heading"><div class="deployment-kicker"><i /> IMPLEMENTATION</div><h2>部署实施流程</h2></div>
      <div class="process-grid">
        <article v-for="(step, index) in steps" :key="step.title" class="process-step">
          <span>0{{ index + 1 }}</span><div><h3>{{ step.title }}</h3><p>{{ step.text }}</p></div>
        </article>
      </div>
    </section>

    <section class="deployment-wrap deployment-bottom">
      <div class="deployment-cta"><div><h2>为企业规划专属创作环境</h2><p>告知我们您的部署与算力需求，共同确认适合的服务方案。</p></div><button type="button" class="deployment-cta-button" @click="consult">咨询部署方案 <span aria-hidden="true">↗</span></button></div>
    </section>
    <deploymentConsultModal v-if="consultOpen" @close="consultOpen = false" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';
import deploymentConsultModal from './components/deploymentConsultModal.vue';
import type { PortalRouteName } from './portalTypes';

const props = defineProps<{
  onNavigate: (name: PortalRouteName, params?: Record<string, string>, query?: Record<string, string>) => void;
}>();

const services = [
  { title: '企业私有化部署', text: '将创作引擎部署在企业服务器或私有云环境，结合现有业务流程配置工作空间与访问权限。', icon: 'M4 5h16v6H4z M4 14h16v6H4z M7 8h.01 M7 17h.01 M11 8h6 M11 17h6' },
  { title: '算力托管服务', text: '按项目需求规划 GPU 算力与模型调用，由我们提供算力资源和持续的资源管理支持。', icon: 'M7 7h10v10H7z M10 10h4v4h-4z M9 3v4 M15 3v4 M9 17v4 M15 17v4 M3 9h4 M3 15h4 M17 9h4 M17 15h4' },
  { title: '持续技术运维', text: '提供系统维护、版本升级与技术支持，围绕运行状态与使用需求持续优化部署环境。', icon: 'M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z M8 12h3l2-4 2 7 2-3' },
];

const steps = [
  { title: '需求评估', text: '梳理团队规模、创作场景、现有 IT 环境及算力需求。' },
  { title: '部署与联调', text: '确认部署位置与网络方案，完成系统配置、权限设置和算力联调。' },
  { title: '运维与迭代', text: '按约定开展运行维护、技术支持与版本更新。' },
];

const consultOpen = ref(false);
const consult = () => { consultOpen.value = true; };
const guideUrl = import.meta.env.BASE_URL + 'docs/private-deployment-guide.pdf';
</script>

<style scoped>
.deployment-page {
  padding-top: 68px;
  color: #22343e;
  background: radial-gradient(ellipse at 80% 6%, #cfe9ee 0%, transparent 35%), radial-gradient(ellipse at 15% 32%, #d9eee8 0%, transparent 42%), #f2f6f7;
  background-size: 100% 100%;
  background-attachment: fixed;
}
.deployment-wrap { width: min(100% - clamp(40px, 9vw, 144px), 1440px); margin-inline: auto; }
.deployment-hero { display: grid; grid-template-columns: minmax(0, .91fr) minmax(0, 1.09fr); align-items: center; gap: clamp(24px, 4vw, 72px); padding-block: clamp(46px, 5vw, 84px); }
.deployment-kicker { display: flex; align-items: center; gap: 9px; color: #087f83; font-size: 12px; font-weight: 750; letter-spacing: .13em; }
.deployment-kicker i, .architecture-heading i, figcaption i { width: 9px; height: 9px; border-radius: 50%; background: #2cafa7; box-shadow: 0 0 0 4px #2cafa721; }
.deployment-intro h1 { margin: 20px 0 22px; font-size: clamp(38px, 4.1vw, 72px); font-weight: 780; line-height: 1.13; letter-spacing: -.045em; }
.deployment-intro h1 span { display: block; margin-top: 5px; background: linear-gradient(110deg, #2cae89, #08a4dd); background-clip: text; -webkit-background-clip: text; color: transparent; }
.deployment-intro > p { max-width: 620px; margin: 0; color: #4b626f; font-size: clamp(15px, 1.25vw, 20px); line-height: 1.85; }
.deployment-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
.deployment-actions button, .deployment-actions a, .deployment-cta-button { display: inline-flex; align-items: center; justify-content: center; gap: 12px; min-height: 46px; padding: 0 20px; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; text-decoration: none; transition: transform .2s ease, box-shadow .2s ease; }
.deployment-primary { color: #fff; border: 1px solid transparent; background: linear-gradient(110deg, #079fc7, #38ad86); box-shadow: 0 9px 22px #159d9c2b; }
.deployment-secondary { color: #267d7a; border: 1px solid #acd8d3; background: #f7fbfa; }
.deployment-actions button:hover, .deployment-actions a:hover, .deployment-cta-button:hover { transform: translateY(-2px); box-shadow: 0 10px 24px #167b8530; }
button:focus-visible, .deployment-actions a:focus-visible { outline: 2px solid #087f83; outline-offset: 3px; }
.architecture-figure { min-width: 0; margin: 0; overflow: hidden; border: 1px solid #b9dcd9; border-radius: 24px; background: radial-gradient(ellipse at 72% 32%, #bce9e5 0%, transparent 58%), linear-gradient(140deg, #f0f9f6, #d9eef0); box-shadow: 0 20px 46px #286a7420, inset 0 1px 0 #ffffffc9; }
.architecture-heading, figcaption { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 16px 20px; }
.architecture-heading { border-bottom: 1px solid #b8d9d7; color: #29686e; }
.architecture-heading span, figcaption span { display: inline-flex; align-items: center; gap: 9px; font-size: 13px; font-weight: 700; }
.architecture-heading i, figcaption i { width: 7px; height: 7px; box-shadow: none; }
.architecture-heading small { font-size: 9px; font-weight: 700; letter-spacing: .12em; opacity: .75; }
.architecture-art { display: block; width: 100%; height: auto; padding: 8px 8px 0; }
figcaption { justify-content: center; flex-wrap: wrap; gap: 18px; border-top: 1px solid #b8d9d7; color: #406872; }
figcaption span { font-size: 12px; font-weight: 600; }
figcaption span:nth-child(2) i { background: #08a4dd; }
figcaption span:nth-child(3) i { background: #41b586; }
.connection-line { animation: data-flow 3s linear infinite; }
@keyframes data-flow { to { stroke-dashoffset: -48; } }
.deployment-services, .deployment-process { padding-block: clamp(24px, 3vw, 50px); scroll-margin-top: 115px; }
.deployment-section-heading { margin-bottom: 22px; }
.deployment-section-heading h2, .deployment-cta h2 { margin: 9px 0 0; font-size: clamp(25px, 2.4vw, 40px); font-weight: 750; letter-spacing: -.035em; }
.service-grid, .process-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(12px, 1.5vw, 24px); }
.service-card { padding: clamp(20px, 2vw, 32px); border: 1px solid #c8dfdf; border-radius: 20px; background: #f7faf9e8; box-shadow: 0 10px 26px #244e5810; transition: border-color .2s, transform .2s; }
.service-card:hover { border-color: #55bcb3; transform: translateY(-3px); }
.service-card-top { display: flex; justify-content: space-between; align-items: center; }
.service-icon { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid #b7dfd8; border-radius: 13px; background: #e0f1ed; color: #087f83; }
.service-icon svg { width: 23px; height: 23px; }
.service-index { color: #6d878c; font-size: 13px; font-weight: 700; }
.service-card h3, .process-step h3 { margin: 16px 0 7px; font-size: clamp(18px, 1.5vw, 24px); font-weight: 750; }
.service-card p, .process-step p, .deployment-cta p { margin: 0; color: #526b75; font-size: 15px; line-height: 1.75; }
.process-grid { gap: 0; border-top: 1px solid #a9d3d0; }
.process-step { display: flex; align-items: flex-start; gap: 13px; padding: 20px 18px 0 0; }
.process-step > span { display: grid; place-items: center; flex: 0 0 34px; height: 34px; border-radius: 50%; background: #d5ece6; color: #087f83; font-size: 13px; font-weight: 750; }
.process-step h3 { margin: 2px 0 4px; }
.deployment-bottom { padding-block: 20px 60px; }
.deployment-cta { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: clamp(22px, 3vw, 46px); border-radius: 22px; background: linear-gradient(115deg, #079fc7, #2cafa7 58%, #41b586); color: #fff; }
.deployment-cta h2 { margin: 0 0 5px; }
.deployment-cta p { color: #f1fffa; }
.deployment-cta-button { flex-shrink: 0; border: 0; background: #f6fffb; color: #087c78; }
@media (max-width: 850px) {
  .deployment-page { padding-top: 60px; }
  .deployment-hero { grid-template-columns: 1fr; }
  .architecture-figure { max-width: 650px; width: 100%; }
  .service-grid, .process-grid { grid-template-columns: 1fr; }
  .process-step { padding: 16px 0; border-bottom: 1px solid #c6dfdd; }
}
@media (max-width: 520px) {
  .deployment-wrap { width: calc(100% - 32px); }
  .architecture-heading small { display: none; }
  .deployment-cta { flex-direction: column; align-items: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .connection-line { animation: none; }
  .service-card, .deployment-actions button, .deployment-actions a, .deployment-cta-button { transition: none; }
}
</style>
