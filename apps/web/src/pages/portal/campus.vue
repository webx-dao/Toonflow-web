<template>
  <main class="inner-main campus-page">
    <section class="campus-hero">
      <div>
        <div class="eyebrow light"><span></span> CAMPUS AI LAB</div>
        <h1>把 AI 创作能力<br />带进每一所合作高校</h1>
        <p>校企双方可共同建立实验室运营机制，围绕课程教学、项目实训、师资培训、学生竞赛、毕业设计、科研课题和社会服务开展工作。</p>
        <div class="inner-actions">
          <router-link class="light-button large" :to="{ name: 'portal-contact' }">申请共建实验室</router-link>
        </div>
      </div>
    </section>

    <section class="page-section white">
      <div class="page-heading">
        <div class="eyebrow"><span></span> PARTNER LABS</div>
        <h2>双轮驱动   共建共管实验室</h2>
        <p>以项目育人,沉淀教学新成果</p>
      </div>
      <div class="campus-gallery">
        <article class="campus-photo campus-photo-1"><span>四川传媒学院</span><div><b>AI影像与数字创意实验室</b></div></article>
        <article class="campus-photo campus-photo-2"><span>四川传媒学院</span><div><b>数字创意共创中心</b></div></article>
        <article class="campus-photo campus-photo-3"><span>四川传媒学院</span><div><b>AI影视项目实训基地</b></div></article>
      </div>
    </section>

    <section class="page-section atmosphere-section">
      <div class="page-heading center">
        <div class="eyebrow"><span></span> LEARNING IN ACTION</div>
        <h2>从课堂到岗位  打通就业新通道</h2>
        <p>实验室通过真实项目训练、企业导师指导和作品集建设，帮助学生提前理解岗位需求，提升就业能力和岗位适配度。</p>
      </div>
      <div class="atmosphere-grid">
        <article><div class="atmosphere-photo atmosphere-1"></div><h3>企业导师工作坊</h3><p>由一线导演、技术负责人和内容团队进行方法培训与项目复盘。</p></article>
        <article><div class="atmosphere-photo atmosphere-2"></div><h3>学生团队共创</h3><p>按导演、编剧、视觉、剪辑等角色协作完成真实周期的项目交付。</p></article>
        <article><div class="atmosphere-photo atmosphere-3"></div><h3>项目路演与评审</h3><p>邀请校内教师和企业方共同评审，形成可记录的客户反馈与项目履历。</p></article>
      </div>
    </section>

    <section class="page-section white">
      <div class="page-heading">
        <div class="eyebrow"><span></span> PROJECT CASES</div>
        <h2>实验室项目案例</h2>
        <p>案例类型来自实验室建设方案，正式上线时替换为真实项目名称、成片、合作单位和学生团队信息。</p>
      </div>
      <div class="case-grid">
        <article><div class="case-cover case-1"><span>案例素材待替换</span></div><small>AI 影像</small><h3>城市文旅宣传片</h3><p>从策划、AI 分镜到视听生成与后期制作，形成完整文旅内容交付。</p><b>企业命题 · 学生团队 · 双导师</b></article>
        <article><div class="case-cover case-2"><span>案例素材待替换</span></div><small>数字文创</small><h3>非遗数字角色与虚拟展厅</h3><p>结合传统文化素材完成角色设定、空间视觉和互动内容原型。</p><b>文化数字化 · 场景验证</b></article>
        <article><div class="case-cover case-3"><span>案例素材待替换</span></div><small>品牌共创</small><h3>品牌视觉与短视频内容</h3><p>围绕品牌真实需求开展视觉焕新、短视频生产和传播素材共创。</p><b>真实反馈 · 成果转化</b></article>
      </div>
    </section>

    <section class="page-section campus-resources">
      <div class="page-heading center">
        <div class="eyebrow light"><span></span> LAB RESOURCES</div>
        <h2>线下实验室提供什么</h2>
      </div>
      <div class="resource-grid">
        <div><i>▣</i><b>专业设备与机房</b><span>创作工作站、摄影灯光、录音与虚拟制作环境</span></div>
        <div><i>⌘</i><b>校园算力底座</b><span>本地高性能工作站与统一模型 API 配额</span></div>
        <div><i>◎</i><b>双师型师资</b><span>校内教师与企业实战导师共同指导</span></div>
        <div><i>◇</i><b>项目与转化</b><span>企业命题、竞赛、毕业设计和商业项目</span></div>
      </div>
    </section>

    <section class="page-cta">
      <div><h2>选择线下实验室专业方案</h2><p>获取高算力、校内设备、企业导师与项目支持。</p></div>
      <router-link class="dark-button large" :to="{ name: 'portal-pricing' }">前往会员中心 →</router-link>
    </section>
  </main>
</template>

<script setup lang="ts">
defineOptions({ name: "PortalCampus" });
</script>
