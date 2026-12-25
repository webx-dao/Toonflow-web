<template>
  <div id="marketing-view" class="reference-marketing">
    <portalHeader
      active="home"
      showAnnouncements
      :onNavigate="onNavigate"
      :onLogin="() => onAction('login')"
    />

    <main>
      <!-- Section 1: Hero -->
      <section class="ref-hero wave-surface" id="home">
        <siteWaveDecoration />
        <div class="ref-hero-grid" />
        <div class="ref-hero-particle-layer">
          <responsiveImage
            class="ref-hero-object"
            loading="eager"
            decoding="async"
            fetchpriority="high"
            sizes="(max-width: 700px) 100vw, 50vw"
            src="/assets/aistudio/_____-__-web_686dc39b.webp"
            alt="四位学生围绕 AI 创作协作触控桌实时编辑分镜、情绪曲线与节点工作流"
          />
        </div>
        <div class="ref-hero-inner">
          <div class="ref-hero-copy reveal visible">
            <h1>
              双域协同架构
              <br />
              <span class="ref-hero-gradient-line">虚实一体的 AI 创作底座</span>
            </h1>
            <p>
              以线上线下协同赋能，连接高校、创作者与产业伙伴，依托 AI 创作平台与联合实验室，将真实产业项目融入教学与实训，贯通人才培养、项目实践与商业转化，打造 AI 时代的产教融合新生态。
            </p>
            <div class="ref-hero-actions">
              <button
                class="ref-outline-button"
                type="button"
                @click="scrollToSection('campus-lab')"
              >
                探索 AI 实验室
              </button>
              <button
                class="ref-solid-button"
                type="button"
                @click="onNavigate('portal-engine')"
              >
                进入创作引擎
              </button>
            </div>
          </div>
          <div class="ref-hero-visual" aria-hidden="true" />
        </div>
      </section>

      <!-- Section 2: Offline Campus Lab + Legacy Capability Accordion -->
      <section class="home-s2" id="campus-lab">
        <div class="home-s2-inner">
          <div class="home-s2-visual reveal">
            <responsiveImage
              class="home-s2-photo"
              loading="lazy"
              decoding="async"
              src="/assets/aistudio/_____-web_adece389.webp"
              alt="高校创作者坐在发光元镜标志立方体上，背后悬浮元镜创作台及 Prompt、Image、Audio、Film 节点"
            />
          </div>

          <div class="home-s2-right reveal delay-1">
            <div class="home-s2-copy">
              <h2>
                深化产教融合
                <br />
                <span class="ref-hero-gradient-line">共筑 AI 创作协同新范式</span>
              </h2>
              <p>
                校企共同建设课程、师资与实训项目，支持学科竞赛和科研成果转化，让教学与产业需求持续衔接。
              </p>
            </div>

            <div class="home-s2-tabs" role="tablist" aria-label="实验室四大核心能力">
              <button
                v-for="(cap, idx) in HOME_CAPABILITIES"
                :key="cap.title"
                :class="['home-s2-tab', { 'is-active': activeCap === idx }]"
                type="button"
                role="tab"
                :aria-selected="activeCap === idx"
                @click="activeCap = idx"
              >
                <span class="home-s2-tab-icon" aria-hidden="true">
                  <!-- 0: 普惠算力底座 (CPU / Compute Chip) -->
                  <svg v-if="idx === 0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="6" y="6" width="12" height="12" rx="2.5" />
                    <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
                    <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                  </svg>
                  <!-- 1: AIGC工作流平台 (Connected Workflow Nodes) -->
                  <svg v-else-if="idx === 1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="6" cy="6" r="2.8" />
                    <circle cx="18" cy="6" r="2.8" />
                    <circle cx="12" cy="18" r="2.8" />
                    <path d="M8.8 6h6.4M7.4 8.5l3.2 7M16.6 8.5l-3.2 7" />
                  </svg>
                  <!-- 2: 真实项目实训 (Project Briefcase) -->
                  <svg v-else-if="idx === 2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="7" width="18" height="13" rx="2.5" />
                    <path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M3 12.5h18" />
                  </svg>
                  <!-- 3: 成果转化通道 (Growth / Transfer Spark Arrow) -->
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 17l5.5-5.5 3.5 3.5L20 8" />
                    <path d="M14.5 8H20v5.5" />
                  </svg>
                </span>
                <span class="home-s2-tab-body">
                  <span class="home-s2-tab-title">{{ cap.title }}</span>
                  <span v-if="activeCap === idx" class="home-s2-tab-desc">{{ cap.desc }}</span>
                </span>
                <span class="home-s2-tab-arrow" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6 8l4 4 4-4" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: Online Lab Multi-Platform + Gradient Logo Bar -->
      <section class="home-s3" id="online-lab">
        <div class="home-s3-inner">
          <div class="home-s3-head reveal">
            <h2>
              云端创新平台
              <br />
              <span class="ref-hero-gradient-line">贯通多模态全链路能力</span>
            </h2>
            <p>
              在同一平台管理模型、算力、实训项目和师生权限，将产业项目与 AIGC 工作流引入课堂，积累可复用的教学资产。
            </p>
          </div>

          <div class="home-s3-workflow reveal delay-1">
            <button
              type="button"
              class="home-s3-workflow-stage"
              aria-label="进入元镜创作台体验多平台协作工作流"
              @click="onAction('workspace')"
            >
              <!-- Layer 0: Dynamic SVG Bezier connection lines & flowing energy pulses -->
              <svg
                class="home-s3-flow-svg home-s3-flow-lines"
                viewBox="0 0 1600 860"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="s3GradBlueCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#08a4dd" />
                    <stop offset="100%" stop-color="#1cb0be" />
                  </linearGradient>
                  <linearGradient id="s3GradBlueTeal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#08a4dd" />
                    <stop offset="55%" stop-color="#2cafa7" />
                    <stop offset="100%" stop-color="#41b586" />
                  </linearGradient>
                  <linearGradient id="s3GradTealGreen" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#2cafa7" />
                    <stop offset="100%" stop-color="#41b586" />
                  </linearGradient>
                  <linearGradient id="s3GradTopBlue" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#08a4dd" />
                    <stop offset="100%" stop-color="#15a8cf" />
                  </linearGradient>
                  <linearGradient id="s3GradTopGreen" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#41b586" />
                    <stop offset="100%" stop-color="#2cafa7" />
                  </linearGradient>

                  <path id="s3-path-1" d="M 284 490 C 314 490, 314 452, 344 452" />
                  <path id="s3-path-2" d="M 284 490 C 334 504, 336 704, 476 732" />
                  <path id="s3-path-3" d="M 288 666 C 362 666, 392 728, 476 732" />
                  <path id="s3-path-4" d="M 496 452 C 556 452, 598 480, 660 480" />
                  <path id="s3-path-5" d="M 832 480 C 884 480, 902 500, 960 500" />
                  <path id="s3-path-6" d="M 660 732 C 790 732, 830 560, 960 560" />
                  <path id="s3-path-7" d="M 1063 215 C 1063 288, 1138 286, 1148 364" />
                  <path id="s3-path-8" d="M 1387 231 C 1387 298, 1268 292, 1258 364" />
                </defs>

                <!-- Static subtle base wires -->
                <use href="#s3-path-1" class="s3-wire-base" stroke="url(#s3GradBlueCyan)" />
                <use href="#s3-path-2" class="s3-wire-base" stroke="url(#s3GradBlueTeal)" />
                <use href="#s3-path-3" class="s3-wire-base" stroke="url(#s3GradTealGreen)" />
                <use href="#s3-path-4" class="s3-wire-base" stroke="url(#s3GradBlueCyan)" />
                <use href="#s3-path-5" class="s3-wire-base" stroke="url(#s3GradTealGreen)" />
                <use href="#s3-path-6" class="s3-wire-base" stroke="url(#s3GradTealGreen)" />
                <use href="#s3-path-7" class="s3-wire-base" stroke="url(#s3GradTopBlue)" />
                <use href="#s3-path-8" class="s3-wire-base" stroke="url(#s3GradTopGreen)" />

                <!-- Animated flowing energy dashes -->
                <use href="#s3-path-1" class="s3-wire-flow s3-flow-a" stroke="url(#s3GradBlueCyan)" />
                <use href="#s3-path-2" class="s3-wire-flow s3-flow-b" stroke="url(#s3GradBlueTeal)" />
                <use href="#s3-path-3" class="s3-wire-flow s3-flow-c" stroke="url(#s3GradTealGreen)" />
                <use href="#s3-path-4" class="s3-wire-flow s3-flow-d" stroke="url(#s3GradBlueCyan)" />
                <use href="#s3-path-5" class="s3-wire-flow s3-flow-a" stroke="url(#s3GradTealGreen)" />
                <use href="#s3-path-6" class="s3-wire-flow s3-flow-b" stroke="url(#s3GradTealGreen)" />
                <use href="#s3-path-7" class="s3-wire-flow s3-flow-c" stroke="url(#s3GradTopBlue)" />
                <use href="#s3-path-8" class="s3-wire-flow s3-flow-d" stroke="url(#s3GradTopGreen)" />

                <!-- Gliding luminous data beads along each curve -->
                <g class="s3-beads">
                  <circle r="4.5" fill="#08a4dd" opacity="0.28">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin="0s">
                      <mpath href="#s3-path-1" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#08a4dd">
                    <animateMotion dur="2.8s" repeatCount="indefinite" begin="0s">
                      <mpath href="#s3-path-1" />
                    </animateMotion>
                  </circle>

                  <circle r="4.5" fill="#2cafa7" opacity="0.28">
                    <animateMotion dur="3.6s" repeatCount="indefinite" begin="0.4s">
                      <mpath href="#s3-path-2" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#2cafa7">
                    <animateMotion dur="3.6s" repeatCount="indefinite" begin="0.4s">
                      <mpath href="#s3-path-2" />
                    </animateMotion>
                  </circle>

                  <circle r="4.5" fill="#41b586" opacity="0.28">
                    <animateMotion dur="3.0s" repeatCount="indefinite" begin="0.9s">
                      <mpath href="#s3-path-3" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#41b586">
                    <animateMotion dur="3.0s" repeatCount="indefinite" begin="0.9s">
                      <mpath href="#s3-path-3" />
                    </animateMotion>
                  </circle>

                  <circle r="4.5" fill="#1cb0be" opacity="0.28">
                    <animateMotion dur="2.9s" repeatCount="indefinite" begin="0.3s">
                      <mpath href="#s3-path-4" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#1cb0be">
                    <animateMotion dur="2.9s" repeatCount="indefinite" begin="0.3s">
                      <mpath href="#s3-path-4" />
                    </animateMotion>
                  </circle>

                  <circle r="4.5" fill="#2cafa7" opacity="0.28">
                    <animateMotion dur="2.6s" repeatCount="indefinite" begin="1.1s">
                      <mpath href="#s3-path-5" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#2cafa7">
                    <animateMotion dur="2.6s" repeatCount="indefinite" begin="1.1s">
                      <mpath href="#s3-path-5" />
                    </animateMotion>
                  </circle>

                  <circle r="4.5" fill="#41b586" opacity="0.28">
                    <animateMotion dur="3.4s" repeatCount="indefinite" begin="0.6s">
                      <mpath href="#s3-path-6" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#41b586">
                    <animateMotion dur="3.4s" repeatCount="indefinite" begin="0.6s">
                      <mpath href="#s3-path-6" />
                    </animateMotion>
                  </circle>

                  <circle r="4.5" fill="#08a4dd" opacity="0.28">
                    <animateMotion dur="2.7s" repeatCount="indefinite" begin="0.2s">
                      <mpath href="#s3-path-7" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#08a4dd">
                    <animateMotion dur="2.7s" repeatCount="indefinite" begin="0.2s">
                      <mpath href="#s3-path-7" />
                    </animateMotion>
                  </circle>

                  <circle r="4.5" fill="#41b586" opacity="0.28">
                    <animateMotion dur="2.9s" repeatCount="indefinite" begin="0.8s">
                      <mpath href="#s3-path-8" />
                    </animateMotion>
                  </circle>
                  <circle r="3" fill="#41b586">
                    <animateMotion dur="2.9s" repeatCount="indefinite" begin="0.8s">
                      <mpath href="#s3-path-8" />
                    </animateMotion>
                  </circle>
                </g>
              </svg>

              <!-- Layer 1: Clean transparent node cards PNG -->
              <responsiveImage
                class="home-s3-workflow-img"
                loading="lazy"
                decoding="async"
                src="/assets/aistudio/Code_Generated_Image__8__fc8b8949.webp"
                alt="元镜多平台创作工作流节点示意图：Prompt、Audio、Image、Film 与元镜创作台联动"
              />

              <!-- Layer 2: Matching circular + port badges at edge connection points -->
              <svg
                class="home-s3-flow-svg home-s3-flow-ports"
                viewBox="0 0 1600 860"
                fill="none"
                aria-hidden="true"
              >
                <g class="s3-port" transform="translate(476 732)">
                  <circle class="s3-port-ring" r="10" fill="none" stroke="#2cafa7" />
                  <circle r="9" fill="#ffffff" stroke="#25a99e" stroke-width="2" />
                  <path d="M-3.5 0H3.5M0 -3.5V3.5" stroke="#25a99e" stroke-width="1.8" stroke-linecap="round" />
                </g>
                <g class="s3-port" transform="translate(960 560)">
                  <circle class="s3-port-ring" r="10" fill="none" stroke="#41b586" />
                  <circle r="9" fill="#ffffff" stroke="#30ad8e" stroke-width="2" />
                  <path d="M-3.5 0H3.5M0 -3.5V3.5" stroke="#30ad8e" stroke-width="1.8" stroke-linecap="round" />
                </g>
                <g class="s3-port" transform="translate(1063 215)">
                  <circle class="s3-port-ring" r="10" fill="none" stroke="#08a4dd" />
                  <circle r="9" fill="#ffffff" stroke="#0aa5d4" stroke-width="2" />
                  <path d="M-3.5 0H3.5M0 -3.5V3.5" stroke="#0aa5d4" stroke-width="1.8" stroke-linecap="round" />
                </g>
                <g class="s3-port" transform="translate(1148 364)">
                  <circle class="s3-port-ring" r="10" fill="none" stroke="#08a4dd" />
                  <circle r="9" fill="#ffffff" stroke="#15a8cf" stroke-width="2" />
                  <path d="M-3.5 0H3.5M0 -3.5V3.5" stroke="#15a8cf" stroke-width="1.8" stroke-linecap="round" />
                </g>
                <g class="s3-port" transform="translate(1387 231)">
                  <circle class="s3-port-ring" r="10" fill="none" stroke="#41b586" />
                  <circle r="9" fill="#ffffff" stroke="#33af8c" stroke-width="2" />
                  <path d="M-3.5 0H3.5M0 -3.5V3.5" stroke="#33af8c" stroke-width="1.8" stroke-linecap="round" />
                </g>
                <g class="s3-port" transform="translate(1258 364)">
                  <circle class="s3-port-ring" r="10" fill="none" stroke="#41b586" />
                  <circle r="9" fill="#ffffff" stroke="#2ead95" stroke-width="2" />
                  <path d="M-3.5 0H3.5M0 -3.5V3.5" stroke="#2ead95" stroke-width="1.8" stroke-linecap="round" />
                </g>
              </svg>
            </button>
          </div>
        </div>

        <div class="home-s3-logobar" aria-label="已接入主流大模型">
          <div class="home-s3-logobar-inner">
            <responsiveImage
              v-for="logo in MODEL_LOGOS"
              :key="logo.alt"
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
              :class="{ 'is-comfy': logo.alt === 'ComfyUI' }"
              :src="portalAsset(logo.file)"
              :alt="logo.alt"
            />
          </div>
        </div>
      </section>

      <!-- Section 4: 5-Step AI Workflow Stage -->
      <section class="home-s4" id="workflow-stage">
        <div class="home-s4-inner reveal">
          <div class="home-s4-detail">
            <div :key="currentStep.no" class="home-s4-detail-copy">
              <span class="home-s4-kicker">{{ currentStep.kicker }}</span>
              <h3>{{ currentStep.title }}</h3>
              <p>{{ currentStep.desc }}</p>
              <p>{{ currentStep.detail }}</p>
              <div class="home-s4-tags">
                <span v-for="tag in currentStep.tags" :key="tag">{{ tag }}</span>
              </div>
            </div>

            <div class="home-s4-preview">
              <responsiveImage
                v-for="(step, idx) in ENGINE_PIPELINE_STEPS"
                :key="step.preview"
                :class="['home-s4-preview-img', { 'is-active': idx === stepIdx }]"
                loading="lazy"
                decoding="async"
                :src="getPreviewImage(step.preview)"
                :alt="step.title"
                :aria-hidden="idx !== stepIdx"
              />
            </div>
          </div>

          <div class="home-s4-row" role="tablist" aria-label="五段式 AI 影视生产链路">
            <button
              v-for="(step, idx) in ENGINE_PIPELINE_STEPS"
              :key="step.title"
              :class="['home-s4-card', { 'is-active': idx === stepIdx }]"
              type="button"
              role="tab"
              :aria-selected="idx === stepIdx"
              @click="selectStep(idx)"
            >
              <span class="home-s4-card-icon" aria-hidden="true">
                <!-- 01 超长剧本工业化拆解：剧本文档 -->
                <svg
                  v-if="step.preview === 'script'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M8 13h8" />
                  <path d="M8 17h5" />
                  <path d="M8 9h2" />
                </svg>
                <!-- 02 项目级制片管理：任务看板 -->
                <svg
                  v-else-if="step.preview === 'project'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="3" y="4" width="4.5" height="12" rx="1.2" />
                  <rect x="9.75" y="4" width="4.5" height="8" rx="1.2" />
                  <rect x="16.5" y="4" width="4.5" height="16" rx="1.2" />
                </svg>
                <!-- 03 资产化沉淀：图层资产库 -->
                <svg
                  v-else-if="step.preview === 'asset'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 3l9 4.5-9 4.5-9-4.5z" />
                  <path d="M3 12l9 4.5 9-4.5" />
                  <path d="M3 16.5l9 4.5 9-4.5" />
                </svg>
                <!-- 04 一致性引擎：锚点校验盾牌 -->
                <svg
                  v-else-if="step.preview === 'consistency'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 3l7.5 3.2v5.3c0 4.8-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.7-7.5-9.5V6.2z" />
                  <path d="M8.8 12.2l2.2 2.2 4.4-4.6" />
                </svg>
                <!-- 05 专业分镜+镜头连贯：胶片分镜 -->
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="2.5" y="5" width="19" height="14" rx="2.2" />
                  <path d="M7.5 5v14" />
                  <path d="M16.5 5v14" />
                  <path d="M2.5 9.5h5" />
                  <path d="M2.5 14.5h5" />
                  <path d="M16.5 9.5h5" />
                  <path d="M16.5 14.5h5" />
                  <path d="M10.8 9.8l3.6 2.2-3.6 2.2z" />
                </svg>
              </span>
              <h4>{{ step.title }}</h4>
              <p>{{ step.summary }}</p>
            </button>
          </div>
        </div>
      </section>

      <!-- Section 5: From Classroom to Career -->
      <section class="home-s5" id="classroom-career">
        <div class="home-s5-inner">
          <div class="home-s5-head reveal">
            <h2>
              贯通育人链路
              <br />
              <span class="ref-hero-gradient-line">赋能高质量产业就业</span>
            </h2>
            <p>
              通过真实商业项目、企业导师指导和作品集整理，帮助学生了解岗位要求，积累可展示的创作与协作经验。
            </p>
          </div>

          <div class="home-s5-grid reveal delay-1">
            <article v-for="card in CAREER_CARDS" :key="card.title" class="home-s5-card">
              <div class="home-s5-media">
                <responsiveImage
                  loading="lazy"
                  decoding="async"
                  :src="portalAsset(card.image)"
                  :alt="card.alt"
                />
              </div>
              <h3>{{ card.title }}</h3>
              <p>{{ card.desc }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 6: Plan CTA -->
      <section class="home-s6" id="pricing">
        <div class="home-s6-inner reveal">
          <h2>构建面向未来的 AI 创作体系</h2>
          <div class="home-s6-actions">
            <button type="button" @click="onAction('offline-lab')">
              实体实验室共建
            </button>
            <button type="button" @click="onAction('workspace')">
              云端创作引擎
            </button>
          </div>
        </div>
      </section>

      <portalFooter unified :onNavigate="onNavigate" />
    </main>
  </div>
</template>

<script setup lang="ts">
import responsiveImage from './components/responsiveImage.vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { scrollToElement } from './hooks/useSiteMotion';
import {
  ENGINE_PIPELINE_STEPS,
  HOME_CAPABILITIES,
  MODEL_LOGOS,
  portalAsset,
} from './data/portalData';
import type { PortalRouteName } from './portalTypes';
import portalHeader from './components/portalHeader.vue';
import portalFooter from './components/portalFooter.vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';

defineProps<{
  onNavigate: (name: PortalRouteName, params?: Record<string, string>, query?: Record<string, string>) => void;
  onAction: (action: string, planKey?: string) => void;
}>();

const activeCap = ref(0);
const stepIdx = ref(2); // Default to "03 资产化沉淀" matching schematic

const PREVIEW_IMAGES: Record<string, string> = {
  script: '/assets/aistudio/_______9638cf24.webp',
  project: '/assets/aistudio/________b31a3198.webp',
  asset: '/assets/aistudio/__________4eff04bc.webp',
  consistency: '/assets/aistudio/______2fe0f9b6.webp',
  shot: '/assets/aistudio/_____________86d9a74c.webp',
};

const currentStep = computed(() => ENGINE_PIPELINE_STEPS[stepIdx.value]);
const getPreviewImage = (preview: string) =>
  PREVIEW_IMAGES[preview] || PREVIEW_IMAGES.asset;

const selectStep = (next: number) => {
  stepIdx.value = next;
};

const CAREER_CARDS = [
  {
    image: 'home-s5-workshop.webp',
    alt: '企业导师工作坊现场',
    title: '企业导师工作坊',
    desc: '由一线导演、技术负责人和内容团队进行方法培训与项目复盘。',
  },
  {
    image: 'home-s5-cocreation.webp',
    alt: '学生团队共创协作场景',
    title: '学生团队共创',
    desc: '按导演、编剧、视觉、剪辑等角色协作完成真实周期的项目交付。',
  },
  {
    image: 'home-s5-roadshow.webp',
    alt: '项目路演与评审现场',
    title: '项目路演与评审',
    desc: '邀请校内教师和企业方共同评审，形成可记录的客户反馈与项目履历。',
  },
];

const scrollToSection = (id: string) => {
  scrollToElement(id);
};

let observer: IntersectionObserver | null = null;


onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reference-marketing .reveal').forEach(el => el.classList.add('visible'));
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reference-marketing .reveal').forEach((el) => observer?.observe(el));


});

onBeforeUnmount(() => {
  observer?.disconnect();

});
</script>
