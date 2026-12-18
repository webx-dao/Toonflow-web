<template>
  <main class="inner-main">
    <section class="inner-hero">
      <div class="inner-hero-copy">
        <div class="eyebrow"><span></span> ABOUT THE LAB</div>
        <h1>为高校建立<br /><em>AI 创作与产业连接阵地</em></h1>
        <p>元镜 AI 创作实验室面向影视传媒与艺术设计高校，以线上创作平台和线下校内实验室为双空间，连接学生、教师、学校与产业项目。</p>
        <div class="inner-actions">
          <router-link class="primary-button large" :to="{ name: 'login' }">学生认证并进入 →</router-link>
          <router-link class="outline-button large" :to="{ name: 'portal-campus' }">了解线下实验室</router-link>
        </div>
      </div>
      <div class="inner-visual">
        <small>LAB POSITIONING</small>
        <h3>高校 AI 创作与成果转化基础设施</h3>
        <p>学生能创作，老师能指导，学校能沉淀成果，企业能参与共研。</p>
        <div class="visual-flow"><span>教学实训</span><i>→</i><span>作品创作</span><i>→</i><span>项目共研</span><i>→</i><span>成果转化</span></div>
      </div>
    </section>
    <section class="page-section">
      <div class="page-heading center">
        <div class="eyebrow"><span></span> WHY NOW</div>
        <h2>为什么建设这座实验室</h2>
        <p>生成式 AI 正在重塑内容生产，高校需要一套长期可运营的教学、创作与产业协同基础设施。</p>
      </div>
      <div class="feature-grid">
        <article class="feature-card"><span>01 · 学生</span><h3>降低持续创作门槛</h3><p>解决模型工具分散、算力成本高和专业反馈不足，让学生能够不断试错并完成作品。</p><b>普惠算力 · 统一平台</b></article>
        <article class="feature-card"><span>02 · 教师</span><h3>形成在线指导闭环</h3><p>老师可随时查看学生作品版本、留下批注和评价，把 AI 创作纳入课程过程管理。</p><b>作品提交 · 点评记录</b></article>
        <article class="feature-card"><span>03 · 学校</span><h3>连接产业真实需求</h3><p>通过企业导师、真实命题和共研项目，让教学成果进入竞赛、展览及商业转化场景。</p><b>校企共研 · 成果沉淀</b></article>
      </div>
    </section>
    <section class="page-section white split-section">
      <div>
        <div class="eyebrow"><span></span> DUAL SPACE</div>
        <div class="page-heading">
          <h2>线上与线下共同组成完整实验室</h2>
          <p>线上解决随时创作与师生协作，线下提供设备、算力、导师、团队和项目资源。两边使用统一学生身份和作品档案。</p>
        </div>
        <div class="metric-row">
          <div><b>20+</b><span>主流 AI 模型</span></div>
          <div><b>40%</b><span>同类算力参考成本</span></div>
          <div><b>全链路</b><span>从教学到成果转化</span></div>
        </div>
      </div>
      <div class="split-card">
        <small>LAB SYSTEM</small>
        <h3>一座实验室，两个创作空间</h3>
        <div class="benefit-list">
          <div><i>✦</i><b>线上创作平台</b><span>模型 · 算力 · 点评 · 共创</span></div>
          <div><i>⌂</i><b>线下校内实验室</b><span>设备 · 机房 · 导师 · 项目</span></div>
          <div><i>◇</i><b>统一成果档案</b><span>课程 · 作品 · 团队 · 转化</span></div>
        </div>
      </div>
    </section>
    <section class="page-cta">
      <div><h2>完成学生认证，进入实验室</h2><p>认证学校和学生身份后，获得对应校园权益。</p></div>
      <router-link class="dark-button large" :to="{ name: 'login' }">开始认证 →</router-link>
    </section>
  </main>
</template>

<script setup lang="ts">
defineOptions({ name: "PortalAbout" });
</script>
