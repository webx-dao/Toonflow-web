<template>
  <main class="inner-main engine-page">
    <!-- Shared persistent Hero with seamless crossfade between both platforms -->
    <section class="engine-hero engine-hero--shared wave-surface">
      <siteWaveDecoration />
      <div class="engine-hero-grid" />
      <div class="engine-hero-copy">
        <div class="engine-copy-stack">
          <div
            :class="['engine-copy-slide', { 'is-active': pageIdx === 0 }]"
            :aria-hidden="pageIdx !== 0"
          >
            <h1>
              <span class="engine-brand-line">
                META-MIRR
                <span class="engine-o-node" aria-label="O" role="img">
                  <svg viewBox="0 0 48 48" width="1em" height="1em" aria-hidden="true">
                    <circle
                      cx="24"
                      cy="24"
                      r="19.5"
                      fill="rgba(216, 245, 242, 0.92)"
                      stroke="#259d91"
                      stroke-width="8"
                    />
                    <rect x="22.2" y="16.4" width="3.6" height="15.2" rx="1.8" fill="#1f9287" />
                    <rect x="16.4" y="22.2" width="15.2" height="3.6" rx="1.8" fill="#1f9287" />
                  </svg>
                </span>
                R
              </span>
              <br />
              <span class="engine-title-beta">
                <span class="engine-gradient-text">创作影擎</span>
                <sup class="engine-tm-tag" aria-label="商标">TM</sup>
              </span>
            </h1>
            <p>
              服务高校师生的一站式 AI 创作平台，汇聚顶尖模型与工具库，以画布串联创意、分镜、图像、视频与协作全流程，从生成到剪辑全链路覆盖，一站式交付从创意到成片的作品。
            </p>
          </div>

          <div
            :class="['engine-copy-slide', { 'is-active': pageIdx === 1 }]"
            :aria-hidden="pageIdx !== 1"
          >
            <h1>
              <span class="engine-brand-line">
                META-MIRR
                <span class="engine-o-node" aria-label="O" role="img">
                  <svg viewBox="0 0 48 48" width="1em" height="1em" aria-hidden="true">
                    <circle
                      cx="24"
                      cy="24"
                      r="19.5"
                      fill="rgba(216, 245, 242, 0.92)"
                      stroke="#259d91"
                      stroke-width="8"
                    />
                    <circle cx="18.6" cy="20.6" r="2.2" fill="#1f9287" />
                    <circle cx="29.4" cy="20.6" r="2.2" fill="#1f9287" />
                    <path
                      d="M16.8 27.2 Q24 35.2 31.2 27.2"
                      fill="none"
                      stroke="#1f9287"
                      stroke-width="3.2"
                      stroke-linecap="round"
                    />
                  </svg>
                </span>
                R
              </span>
              <br />
              <span class="engine-title-beta">
                <span class="engine-gradient-text">情绪分析</span>
                <sup class="engine-beta-tag" aria-label="测试版">BETA</sup>
              </span>
            </h1>
            <p>
              面向影视创作的观众情绪量化分析平台，基于多模态 AI 推演受众心理反馈，将隐性观影情绪转化为时序可测数据，辅助创作者校准叙事节奏、定位情绪峰值，评估片段共情力与传播潜力。
            </p>
          </div>
        </div>

        <div class="engine-hero-actions engine-hero-actions--switch" role="tablist" aria-label="切换引擎">
          <button
            type="button"
            role="tab"
            :aria-selected="pageIdx === 0"
            :class="['engine-switch-btn', { 'is-active': pageIdx === 0 }]"
            @click="onAction('enter-engine')"
          >
            创作引擎
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="pageIdx === 1"
            :class="['engine-switch-btn', { 'is-active': pageIdx === 1 }]"
            @click="switchPage(1)"
          >
            情绪分析引擎
          </button>
        </div>
      </div>

      <div class="engine-hero-visual engine-hero-visual--workflow">
        <div class="engine-visual-stack">
          <div
            :class="['engine-hero-ribbon', { 'is-emotion': pageIdx === 1 }]"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 1264 848"
              preserveAspectRatio="xMidYMid meet"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <!-- Wide soft base wash using site & logo palette -->
                <linearGradient id="ribbonBaseGrad" x1="10%" y1="16%" x2="90%" y2="84%">
                  <stop offset="0%" stop-color="#08a4dd" stop-opacity="0.54" />
                  <stop offset="44%" stop-color="#2cafa7" stop-opacity="0.50" />
                  <stop offset="76%" stop-color="#2eb0a2" stop-opacity="0.46" />
                  <stop offset="100%" stop-color="#41b586" stop-opacity="0.52" />
                </linearGradient>

                <!-- Soft diagonal silk fold in teal-to-blue -->
                <linearGradient id="ribbonFoldGrad" x1="14%" y1="10%" x2="76%" y2="92%">
                  <stop offset="0%" stop-color="#08a4dd" stop-opacity="0.58" />
                  <stop offset="42%" stop-color="#2cafa7" stop-opacity="0.34" />
                  <stop offset="76%" stop-color="#41b586" stop-opacity="0.10" />
                  <stop offset="100%" stop-color="#41b586" stop-opacity="0" />
                </linearGradient>

                <!-- Lower-right luminous teal-emerald crest -->
                <radialGradient id="ribbonAquaGrad" cx="62%" cy="58%" r="52%">
                  <stop offset="0%" stop-color="#2eb0a2" stop-opacity="0.62" />
                  <stop offset="46%" stop-color="#41b586" stop-opacity="0.40" />
                  <stop offset="82%" stop-color="#08a4dd" stop-opacity="0.12" />
                  <stop offset="100%" stop-color="#08a4dd" stop-opacity="0" />
                </radialGradient>

                <!-- Soft upper-left sky-blue silk highlight -->
                <linearGradient id="ribbonRidgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#08a4dd" stop-opacity="0.60" />
                  <stop offset="48%" stop-color="#2cafa7" stop-opacity="0.26" />
                  <stop offset="100%" stop-color="#41b586" stop-opacity="0" />
                </linearGradient>

                <!-- Feathered elliptical mask keeping glow inside the right-side diagram box -->
                <radialGradient id="ribbonSafeMaskGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="36%" stop-color="#ffffff" stop-opacity="1" />
                  <stop offset="68%" stop-color="#ffffff" stop-opacity="0.58" />
                  <stop offset="94%" stop-color="#ffffff" stop-opacity="0" />
                </radialGradient>
                <mask id="ribbonSafeMask">
                  <rect x="0" y="0" width="1264" height="848" fill="url(#ribbonSafeMaskGrad)" />
                </mask>

                <filter id="ribbonBlurWide" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="46" />
                </filter>
                <filter id="ribbonBlurSoft" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="30" />
                </filter>
                <filter id="ribbonBlurCrisp" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="16" />
                </filter>
              </defs>

              <g mask="url(#ribbonSafeMask)">
                <!-- Layer 1: sweeping wide diagonal aurora body -->
                <path
                  class="ribbon-layer ribbon-layer--base"
                  d="M170 230 C276 106, 540 108, 700 256 C842 388, 962 406, 1076 488 C1176 560, 1146 688, 998 716 C836 746, 658 628, 476 622 C302 616, 180 546, 134 416 C106 332, 124 288, 170 230 Z"
                  fill="url(#ribbonBaseGrad)"
                  filter="url(#ribbonBlurWide)"
                />

                <!-- Layer 2: softly folded upper-left silk ridge -->
                <path
                  class="ribbon-layer ribbon-layer--fold"
                  d="M164 238 C236 142, 472 126, 650 274 C768 372, 892 422, 1006 458 C882 496, 718 508, 552 490 C376 470, 226 428, 162 316 C144 286, 144 264, 164 238 Z"
                  fill="url(#ribbonFoldGrad)"
                  filter="url(#ribbonBlurSoft)"
                />

                <!-- Layer 3: flowing lower-right teal-emerald wave plume -->
                <path
                  class="ribbon-layer ribbon-layer--aqua"
                  d="M562 420 C704 348, 932 356, 1076 474 C1180 560, 1144 686, 1008 714 C854 744, 672 670, 536 578 C472 534, 486 458, 562 420 Z"
                  fill="url(#ribbonAquaGrad)"
                  filter="url(#ribbonBlurWide)"
                />

                <!-- Layer 4: velvety upper-left highlight ribbon -->
                <path
                  class="ribbon-layer ribbon-layer--ridge"
                  d="M166 240 C222 158, 368 138, 506 202 C394 196, 270 218, 200 294 C182 312, 168 352, 178 390 C146 348, 138 286, 166 240 Z"
                  fill="url(#ribbonRidgeGrad)"
                  filter="url(#ribbonBlurCrisp)"
                />
              </g>
            </svg>
          </div>
          <!-- Slide 0: 创作影擎™ dynamic node-graph -->
          <div
            :class="['engine-visual-slide', { 'is-active': pageIdx === 0 }]"
            :aria-hidden="pageIdx !== 0"
          >
            <svg
              class="engine-flow-svg"
              viewBox="0 0 1264 848"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="eng0GradBlueCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#08a4dd" />
                  <stop offset="100%" stop-color="#1cb0be" />
                </linearGradient>
                <linearGradient id="eng0GradBlueTeal" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#08a4dd" />
                  <stop offset="55%" stop-color="#2cafa7" />
                  <stop offset="100%" stop-color="#41b586" />
                </linearGradient>
                <linearGradient id="eng0GradGreenTeal" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#41b586" />
                  <stop offset="100%" stop-color="#2cafa7" />
                </linearGradient>

                <path id="eng0-path-1" d="M 305.5 287 C 356 287, 356 233.5, 407.5 233.5" />
                <path id="eng0-path-2" d="M 305.5 287 C 348 398, 472 441.5, 663.5 441.5" />
                <path id="eng0-path-3" d="M 301.5 528 C 482 528, 504 441.5, 663.5 441.5" />
              </defs>

              <use href="#eng0-path-1" class="s3-wire-base" stroke="url(#eng0GradBlueCyan)" />
              <use href="#eng0-path-2" class="s3-wire-base" stroke="url(#eng0GradBlueTeal)" />
              <use href="#eng0-path-3" class="s3-wire-base" stroke="url(#eng0GradGreenTeal)" />

              <use href="#eng0-path-1" class="s3-wire-flow s3-flow-a" stroke="url(#eng0GradBlueCyan)" />
              <use href="#eng0-path-2" class="s3-wire-flow s3-flow-b" stroke="url(#eng0GradBlueTeal)" />
              <use href="#eng0-path-3" class="s3-wire-flow s3-flow-c" stroke="url(#eng0GradGreenTeal)" />

              <g class="s3-beads">
                <circle r="4.5" fill="#08a4dd" opacity="0.28">
                  <animateMotion dur="2.6s" repeatCount="indefinite" begin="0s">
                    <mpath href="#eng0-path-1" />
                  </animateMotion>
                </circle>
                <circle r="3" fill="#08a4dd">
                  <animateMotion dur="2.6s" repeatCount="indefinite" begin="0s">
                    <mpath href="#eng0-path-1" />
                  </animateMotion>
                </circle>

                <circle r="4.5" fill="#2cafa7" opacity="0.28">
                  <animateMotion dur="3.4s" repeatCount="indefinite" begin="0.4s">
                    <mpath href="#eng0-path-2" />
                  </animateMotion>
                </circle>
                <circle r="3" fill="#2cafa7">
                  <animateMotion dur="3.4s" repeatCount="indefinite" begin="0.4s">
                    <mpath href="#eng0-path-2" />
                  </animateMotion>
                </circle>

                <circle r="4.5" fill="#41b586" opacity="0.28">
                  <animateMotion dur="3.1s" repeatCount="indefinite" begin="0.9s">
                    <mpath href="#eng0-path-3" />
                  </animateMotion>
                </circle>
                <circle r="3" fill="#41b586">
                  <animateMotion dur="3.1s" repeatCount="indefinite" begin="0.9s">
                    <mpath href="#eng0-path-3" />
                  </animateMotion>
                </circle>
              </g>
            </svg>
            <responsiveImage
              loading="eager"
              decoding="async"
              src="/assets/aistudio/Code_Generated_Image__9__eec6a440.webp"
              alt="AI 创作影擎工作流节点视觉：Prompt、图像生成、音频与视频生成"
            />
            <engineHeroVideo :active="pageIdx === 0" />
          </div>

          <!-- Slide 1: 情绪分析 BETA dynamic node-graph -->
          <div
            :class="['engine-visual-slide', { 'is-active': pageIdx === 1 }]"
            :aria-hidden="pageIdx !== 1"
          >
            <svg
              class="engine-flow-svg"
              viewBox="0 0 1264 848"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="eng1GradBlueCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#08a4dd" />
                  <stop offset="100%" stop-color="#1cb0be" />
                </linearGradient>
                <linearGradient id="eng1GradCyanTeal" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#1cb0be" />
                  <stop offset="100%" stop-color="#2cafa7" />
                </linearGradient>
                <linearGradient id="eng1GradGreenTeal" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#41b586" />
                  <stop offset="100%" stop-color="#2cafa7" />
                </linearGradient>

                <path id="eng1-path-1" d="M 301.5 287 C 354 287, 354 233.5, 407.5 233.5" />
                <path id="eng1-path-2" d="M 617.5 234 C 652 234, 632 431.5, 667.5 431.5" />
                <path id="eng1-path-3" d="M 305.5 530 C 484 530, 506 431.5, 667.5 431.5" />
              </defs>

              <use href="#eng1-path-1" class="s3-wire-base" stroke="url(#eng1GradBlueCyan)" />
              <use href="#eng1-path-2" class="s3-wire-base" stroke="url(#eng1GradCyanTeal)" />
              <use href="#eng1-path-3" class="s3-wire-base" stroke="url(#eng1GradGreenTeal)" />

              <use href="#eng1-path-1" class="s3-wire-flow s3-flow-a" stroke="url(#eng1GradBlueCyan)" />
              <use href="#eng1-path-2" class="s3-wire-flow s3-flow-d" stroke="url(#eng1GradCyanTeal)" />
              <use href="#eng1-path-3" class="s3-wire-flow s3-flow-c" stroke="url(#eng1GradGreenTeal)" />

              <g class="s3-beads">
                <circle r="4.5" fill="#08a4dd" opacity="0.28">
                  <animateMotion dur="2.6s" repeatCount="indefinite" begin="0s">
                    <mpath href="#eng1-path-1" />
                  </animateMotion>
                </circle>
                <circle r="3" fill="#08a4dd">
                  <animateMotion dur="2.6s" repeatCount="indefinite" begin="0s">
                    <mpath href="#eng1-path-1" />
                  </animateMotion>
                </circle>

                <circle r="4.5" fill="#2cafa7" opacity="0.28">
                  <animateMotion dur="2.9s" repeatCount="indefinite" begin="0.5s">
                    <mpath href="#eng1-path-2" />
                  </animateMotion>
                </circle>
                <circle r="3" fill="#2cafa7">
                  <animateMotion dur="2.9s" repeatCount="indefinite" begin="0.5s">
                    <mpath href="#eng1-path-2" />
                  </animateMotion>
                </circle>

                <circle r="4.5" fill="#41b586" opacity="0.28">
                  <animateMotion dur="3.3s" repeatCount="indefinite" begin="0.8s">
                    <mpath href="#eng1-path-3" />
                  </animateMotion>
                </circle>
                <circle r="3" fill="#41b586">
                  <animateMotion dur="3.3s" repeatCount="indefinite" begin="0.8s">
                    <mpath href="#eng1-path-3" />
                  </animateMotion>
                </circle>
              </g>
            </svg>
            <responsiveImage
              loading="eager"
              decoding="async"
              src="/assets/aistudio/Code_Generated_Image__7__bd564859.webp"
              alt="情绪分析模型工作流节点视觉：放映片段、观众监测、多模态信号与观众情绪量化分析"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Page 2: Creation Engine Studio Hub -->
    <section class="engine-toolkit-section" id="creation-toolkit">
      <div class="engine-toolkit-wrap">
        <div class="engine-toolkit-head">
          <div class="engine-section-head-left">
            <span class="engine-toolkit-eyebrow">META-MIRROR<br />STUDIO HUB</span>
            <h2>创作工具矩阵</h2>
          </div>
          <div v-if="toolkitMax > 0" class="toolkit-controls" aria-label="工具卡片翻页">
            <span>左右滑动查看更多</span>
            <button type="button" aria-label="上一列工具" aria-controls="toolkit-viewport" :disabled="toolkitPosition === 0" @click="moveToolkit(-1)">‹</button>
            <button type="button" aria-label="下一列工具" aria-controls="toolkit-viewport" :disabled="toolkitPosition >= toolkitMax" @click="moveToolkit(1)">›</button>
          </div>
        </div>

        <div class="engine-hub-grid">
          <!-- Left featured hero carousel -->
          <div class="engine-hub-carousel">
            <responsiveImage
              v-for="(slide, idx) in TOOLKIT_SLIDES"
              :key="slide.title"
              :src="slide.image"
              :alt="slide.title"
              :class="['engine-hub-slide-img', { 'is-active': featuredIdx === idx }]"
              loading="eager"
              decoding="async"
            />
            <div class="engine-hub-scrim" aria-hidden="true" />
            <div class="engine-hub-body">
              <div class="engine-hub-copy" :key="TOOLKIT_SLIDES[featuredIdx].title">
                <span class="engine-hub-tag">{{ TOOLKIT_SLIDES[featuredIdx].tag }}</span>
                <h3>{{ TOOLKIT_SLIDES[featuredIdx].title }}</h3>
                <p>{{ TOOLKIT_SLIDES[featuredIdx].desc }}</p>
              </div>
              <div class="engine-hub-nav" aria-label="切换推荐引擎">
                <button
                  type="button"
                  class="engine-hub-icon-btn"
                  aria-label="上一张"
                  @click="stepFeatured(-1)"
                >
                  ‹
                </button>
                <button
                  type="button"
                  class="engine-hub-icon-btn"
                  aria-label="下一张"
                  @click="stepFeatured(1)"
                >
                  ›
                </button>
              </div>
            </div>
          </div>

          <!-- Right 2x5 feature matrix -->
          <div
            id="toolkit-viewport"
            ref="toolkitViewport"
            :class="['engine-hub-cards', { 'is-dragging': toolkitDragging }]"
            @scroll.passive="updateToolkitScroll"
            @pointerdown="startToolkitDrag"
            @pointermove="moveToolkitDrag"
            @pointerup="endToolkitDrag"
            @pointercancel="endToolkitDrag"
            @lostpointercapture="endToolkitDrag"
            @pointerleave="!toolkitDragging && endToolkitDrag()"
            @click.capture="guardToolkitClick"
          >
            <button
              v-for="card in toolkitCards"
              :key="card.title"
              type="button"
              class="engine-hub-card"
              @click="openFeatureModal(card)"
            >
              <span class="engine-hub-thumb">
                <responsiveImage
                  loading="lazy"
                  decoding="async"
                  :src="card.image"
                  :alt="card.title"
                />
              </span>
              <span class="engine-hub-info">
                <span class="engine-hub-title-row">
                  <strong>{{ card.title }}</strong>
                  <em v-if="card.isNew" class="engine-hub-new">New</em>
                </span>
                <span class="engine-hub-sub">{{ card.sub }} ›</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Feature Detail Modal -->
      <Teleport to="body">
        <div
          v-if="activeFeature"
          class="engine-hub-modal-backdrop"
          role="dialog"
          aria-modal="true"
          :aria-label="activeFeature.title"
          @click.self="closeFeatureModal"
        >
          <div class="engine-hub-modal">
            <responsiveImage
              class="engine-hub-modal-img"
              :src="activeFeature.image"
              :alt="activeFeature.title"
            />
            <div class="engine-hub-modal-body">
              <div class="engine-hub-modal-head">
                <h3>{{ activeFeature.title }}</h3>
                <em v-if="activeFeature.isNew" class="engine-hub-new">New</em>
              </div>
              <p>{{ activeFeature.detail }}</p>
              <div class="engine-hub-modal-foot">
                <button
                  type="button"
                  class="engine-hub-btn"
                  @click="closeFeatureModal"
                >
                  关闭
                </button>
                <button
                  type="button"
                  class="engine-hub-btn engine-hub-btn--primary"
                  @click="useActiveFeature"
                >
                  立即使用该能力
                </button>
              </div>
            </div>
          </div>
        </div>
      </Teleport>
    </section>

    <!-- Page 3: Featured Works -->
    <section class="engine-style-section engine-style-section--full" id="style-library">
      <div class="engine-style-wrap">
        <div class="engine-section-head engine-section-head--works">
          <div class="engine-section-head-left">
            <span>FEATURED<br />WORKS</span>
            <h2>精选作品</h2>
          </div>

          <form class="engine-works-search" role="search" @submit.prevent="handleWorksSearch">
            <input
              ref="worksSearchInputRef"
              v-model="worksQuery"
              type="search"
              aria-label="搜索精选作品"
            />
            <button
              v-if="worksQuery"
              type="button"
              class="engine-works-clear"
              aria-label="清空搜索"
              @click="resetWorksSearch"
            >
              ×
            </button>
            <button
              type="submit"
              class="engine-works-search-btn"
              aria-label="搜索"
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="9" r="5.5" />
                <path d="M13.5 13.5L17 17" />
              </svg>
              <span>搜索</span>
            </button>
          </form>
        </div>

        <div v-if="filteredFeaturedWorks.length" class="engine-style-grid">
          <article
            v-for="work in filteredFeaturedWorks"
            :key="work.id"
            class="engine-style-card engine-work-card"
            @click="props.showToast(`正在预览「${work.title}」`)"
          >
            <div class="style-cover engine-work-cover">
              <responsiveImage
                loading="lazy"
                decoding="async"
                :src="portalAsset(work.cover)"
                :alt="work.title"
              />
            </div>
            <div class="engine-work-meta">
              <span class="engine-work-author">{{ work.author }}</span>
            </div>
            <h3>{{ work.title }}</h3>
            <p>{{ work.desc }}</p>
          </article>
        </div>

        <div v-else class="engine-works-empty">
          <p>未找到与“{{ worksQuery }}”相关的精选作品</p>
          <button type="button" @click="resetWorksSearch">重置搜索</button>
        </div>

        <div class="engine-style-actions">
          <button
            type="button"
            class="engine-style-more"
            @click="handleExploreStyles"
          >
            探索更多作品
          </button>
        </div>
      </div>
    </section>

    <!-- Page 4: Lab Project Cases -->
    <section class="engine-style-section engine-style-section--full engine-style-section--single-row" id="project-cases">
      <div class="engine-style-wrap">
        <div class="engine-section-head engine-section-head--works">
          <div class="engine-section-head-left">
            <span>PROJECT<br />CASES</span>
            <h2>实验室项目案例</h2>
          </div>
        </div>

        <div class="engine-style-grid">
          <article
            v-for="item in ENGINE_PROJECT_CASES"
            :key="item.id"
            class="engine-style-card engine-work-card"
            @click="props.showToast(`正在查看案例「${item.title}」`)"
          >
            <div class="style-cover engine-work-cover">
              <responsiveImage
                loading="lazy"
                decoding="async"
                :src="portalAsset(item.image)"
                :alt="item.alt"
              />
            </div>
            <div class="engine-work-meta">
              <span class="engine-work-author">{{ item.meta }}</span>
            </div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </article>
        </div>

        <div class="engine-style-actions">
          <button
            type="button"
            class="engine-style-more"
            @click="handleExploreCases"
          >
            探索更多案例
          </button>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import responsiveImage from './components/responsiveImage.vue';
import engineHeroVideo from './components/engineHeroVideo.vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { INITIAL_STUDENT_WORKS, portalAsset } from './data/portalData';
import type { PortalRouteName } from './portalTypes';

const props = defineProps<{
  onNavigate: (name: PortalRouteName, params?: Record<string, string>, query?: Record<string, string>) => void;
  onAction: (action: string) => void;
  showToast: (msg: string) => void;
}>();

const pageIdx = ref<0 | 1>(0);
let switchTimer: number | null = null;

const restartAutoSwitch = () => {
  if (switchTimer) window.clearInterval(switchTimer);
  switchTimer = window.setInterval(() => {
    pageIdx.value = pageIdx.value === 0 ? 1 : 0;
  }, 8000);
};

watch(pageIdx, () => {
  restartAutoSwitch();
}, { immediate: true });

onBeforeUnmount(() => {
  if (switchTimer) window.clearInterval(switchTimer);
  if (hubTimer) window.clearInterval(hubTimer);
  window.removeEventListener('keydown', onHubKeydown);
});

const switchPage = (idx: 0 | 1) => {
  pageIdx.value = idx;
};

const handleExploreStyles = () => {
  props.showToast('更多精选作品正在持续更新中');
};

const worksQuery = ref('');
const worksSearchInputRef = ref<HTMLInputElement | null>(null);

const filteredFeaturedWorks = computed(() => {
  const q = worksQuery.value.trim().toLowerCase();
  if (!q) return INITIAL_STUDENT_WORKS;
  return INITIAL_STUDENT_WORKS.filter((item) =>
    [item.title, item.desc, item.author, item.school]
      .join(' ')
      .toLowerCase()
      .includes(q),
  );
});

const handleWorksSearch = () => {
  worksSearchInputRef.value?.focus();
};

const resetWorksSearch = () => {
  worksQuery.value = '';
  worksSearchInputRef.value?.focus();
};

const ENGINE_PROJECT_CASES = [
  {
    "id": "case-tourism",
    "image": "case-cover-tourism.webp",
    "alt": "青灰色水乡古镇与石桥夜景",
    "title": "水巷寻境",
    "desc": "以水乡古镇为主题，串联场景设计、航拍构图与 AI 视听制作，呈现文旅形象短片。",
    "meta": "文旅影像"
  },
  {
    "id": "case-commercial",
    "image": "case-cover-commercial.webp",
    "alt": "水面石台上的玻璃香水瓶商业广告画面",
    "title": "澄光之境",
    "desc": "围绕香氛产品设计视觉概念，运用材质渲染、光影合成与动态镜头制作商业广告。",
    "meta": "商业广告"
  },
  {
    "id": "case-drama",
    "image": "case-cover-drama.webp",
    "alt": "城市暮色中两位角色对话的短剧镜头",
    "title": "暮色来信",
    "desc": "以都市人物关系为线索，完成剧本拆解、角色设定和连续分镜，形成短剧片段。",
    "meta": "剧情短剧"
  },
  {
    "id": "case-vfx",
    "image": "case-cover-vfx.webp",
    "alt": "虚拟山水与发光龙形元素融入影视拍摄场景",
    "title": "云境造影",
    "desc": "将虚拟山水与发光粒子融入实拍场景，展示跟踪合成、数字环境和视觉特效流程。",
    "meta": "影视特效"
  }
];

const handleExploreCases = () => {
  props.showToast('更多实验室项目案例正在持续更新中');
};

interface ToolkitFeature {
  title: string;
  sub: string;
  isNew: boolean;
  image: string;
  detail: string;
}

const TOOLKIT_SLIDES = [
  {
    tag: '全新接入',
    title: '元镜影擎™ 4.0',
    desc: '多模态影视级视频生成引擎',
    image: '/assets/aistudio/cover-v4-hero-engine.webp',
  },
  {
    tag: '核心模型',
    title: '情绪分析模型 2.0',
    desc: '受众心理推演与节奏校准',
    image: '/assets/aistudio/cover-v4-hero-emotion.webp',
  },
  {
    tag: '智能中枢',
    title: '元镜 Agent™',
    desc: '从脚本拆解到交付全流程编排',
    image: '/assets/aistudio/cover-v4-hero-agent.webp',
  },
];

const TOOLKIT_CARDS: ToolkitFeature[] = [
  {
    title: '短剧工作室',
    sub: '短剧全流程创作',
    isNew: false,
    image: '/assets/aistudio/cover-v4-studio.webp',
    detail: '打通剧本、分镜、角色一致性锁定与成片合成，支持团队协作与多集工业化交付。',
  },
  {
    title: '元镜画布',
    sub: '串联灵感，自由创作',
    isNew: false,
    image: '/assets/aistudio/cover-v4-canvas.webp',
    detail: '基于节点式无限画布自由编排 Prompt、图像、音频与视频工作流，灵感所见即所得。',
  },
  {
    title: '文旅短剧',
    sub: 'IP 入戏，场景赋能',
    isNew: true,
    image: '/assets/aistudio/cover-v4-tourism.webp',
    detail: '面向文旅与品牌 IP 定制剧情短片模板，快速将地域文化与产品卖点转化为传播内容。',
  },
  {
    title: '剧本选题库',
    sub: '挑选设定，开启创作',
    isNew: false,
    image: '/assets/aistudio/cover-v4-library.webp',
    detail: '在线浏览题材设定与分集大纲模板，选择创作方向并继续生成剧本。',
  },
  {
    title: '3D 导演台',
    sub: '预演构图与动作',
    isNew: false,
    image: '/assets/aistudio/cover-v4-director.webp',
    detail: '在虚拟 3D 场景中调整机位与角色走位，预演景别、运镜轨迹与光影关系。',
  },
  {
    title: '剧本拆分镜',
    sub: '逐集拆解，编排镜头',
    isNew: false,
    image: '/assets/aistudio/cover-v4-storyboard.webp',
    detail: '自动将超长剧本拆解为场景段落、角色关系与可执行分镜任务列表。',
  },
  {
    title: '角色工坊',
    sub: '智能选角，专业妆造',
    isNew: true,
    image: '/assets/aistudio/cover-v4-character.webp',
    detail: '一键锁定角色面部身份、服饰纹理与画风一致性，支持多视角资产沉淀。',
  },
  {
    title: '智能局部编辑',
    sub: '标记画面，精准修改',
    isNew: false,
    image: '/assets/aistudio/cover-v4-edit.webp',
    detail: '框选画面局部区域完成重绘、替换与光影修补，保持其余镜头完全一致。',
  },
  {
    title: '片段重拍',
    sub: '重新生成指定片段',
    isNew: false,
    image: '/assets/aistudio/cover-v4-reshoot.webp',
    detail: '针对单个镜头或时间轴区间无缝局部重拍，无需全片返工渲染。',
  },
  {
    title: '3D 渲染插件',
    sub: '支持 Blender & Maya',
    isNew: false,
    image: '/assets/aistudio/cover-v4-render.webp',
    detail: '深度衔接主流三维管线，将白模与动作预演直接驱动高质量 AI 渲染出片。',
  },
];

const toolkitColumnCount = Math.ceil(TOOLKIT_CARDS.length / 2);
const toolkitCards = Array.from({ length: toolkitColumnCount }, (_, i) =>
  [TOOLKIT_CARDS[i], TOOLKIT_CARDS[i + toolkitColumnCount]]
).flat().filter((card): card is ToolkitFeature => Boolean(card));
const toolkitViewport = ref<HTMLElement | null>(null);
const toolkitPosition = ref(0);
const toolkitMax = ref(0);
const toolkitDragging = ref(false);
let toolkitStep = 0;
let toolkitObserver: ResizeObserver | null = null;
let dragStart: { x: number; left: number; pointerId: number } | null = null;
let suppressToolkitClick = false;
let clickTimer: number | null = null;

const updateToolkitScroll = () => {
  const el = toolkitViewport.value;
  if (!el || !toolkitStep) return;
  toolkitPosition.value = Math.min(toolkitMax.value, Math.max(0, Math.round(el.scrollLeft / toolkitStep)));
};
const measureToolkit = () => {
  const el = toolkitViewport.value;
  if (!el) return;
  const cards = el.querySelectorAll<HTMLElement>('.engine-hub-card');
  toolkitStep = cards[2] ? cards[2].offsetLeft - cards[0].offsetLeft : 0;
  toolkitMax.value = toolkitStep ? Math.max(0, Math.round((el.scrollWidth - el.clientWidth) / toolkitStep)) : 0;
  updateToolkitScroll();
};
const moveToolkit = (direction: number) => {
  const el = toolkitViewport.value;
  if (!el) return;
  const next = Math.min(toolkitMax.value, Math.max(0, toolkitPosition.value + direction));
  el.scrollTo({ left: next * toolkitStep, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
const startToolkitDrag = (event: PointerEvent) => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || !toolkitViewport.value) return;
  dragStart = { x: event.clientX, left: toolkitViewport.value.scrollLeft, pointerId: event.pointerId };
};
const moveToolkitDrag = (event: PointerEvent) => {
  const el = toolkitViewport.value;
  if (!el || !dragStart) return;
  const dx = event.clientX - dragStart.x;
  if (!toolkitDragging.value && Math.abs(dx) < 6) return;
  if (!toolkitDragging.value) {
    toolkitDragging.value = true;
    el.setPointerCapture(dragStart.pointerId);
  }
  event.preventDefault();
  el.scrollLeft = dragStart.left - dx;
};
const endToolkitDrag = () => {
  if (toolkitDragging.value) {
    suppressToolkitClick = true;
    if (clickTimer !== null) window.clearTimeout(clickTimer);
    clickTimer = window.setTimeout(() => { suppressToolkitClick = false; }, 0);
  }
  toolkitDragging.value = false;
  dragStart = null;
};
const guardToolkitClick = (event: MouseEvent) => {
  if (suppressToolkitClick) { event.preventDefault(); event.stopPropagation(); }
};
onMounted(() => {
  measureToolkit();
  if (typeof ResizeObserver !== 'undefined' && toolkitViewport.value) {
    toolkitObserver = new ResizeObserver(measureToolkit);
    toolkitObserver.observe(toolkitViewport.value);
  } else window.addEventListener('resize', measureToolkit);
});
onBeforeUnmount(() => {
  toolkitObserver?.disconnect();
  window.removeEventListener('resize', measureToolkit);
  if (clickTimer !== null) window.clearTimeout(clickTimer);
});

const featuredIdx = ref(0);
const activeFeature = ref<ToolkitFeature | null>(null);
let hubTimer: number | null = null;

const restartHubAutoSlide = () => {
  if (hubTimer) window.clearInterval(hubTimer);
  hubTimer = window.setInterval(() => {
    featuredIdx.value = (featuredIdx.value + 1) % TOOLKIT_SLIDES.length;
  }, 5200);
};

const stepFeatured = (delta: number) => {
  const len = TOOLKIT_SLIDES.length;
  featuredIdx.value = (featuredIdx.value + delta + len) % len;
  restartHubAutoSlide();
};

const openFeatureModal = (feature: ToolkitFeature) => {
  activeFeature.value = feature;
};

const closeFeatureModal = () => {
  activeFeature.value = null;
};

const useActiveFeature = () => {
  if (!activeFeature.value) return;
  const title = activeFeature.value.title;
  activeFeature.value = null;
  props.showToast(`即将进入「${title}」创作模块`);
};

const onHubKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && activeFeature.value) {
    closeFeatureModal();
  }
};

onMounted(() => {
  restartHubAutoSlide();
  window.addEventListener('keydown', onHubKeydown);
});
</script>
