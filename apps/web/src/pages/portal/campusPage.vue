<template>
  <main class="inner-main campus-page">
    <section class="campus-hero wave-surface">
      <siteWaveDecoration compact />
      <div>
        <div class="eyebrow light">
          <span /> CAMPUS AI LAB
        </div>
        <h1>
          把 AI 创作能力
          <br />
          带进每一所合作高校
        </h1>
        <p>
          校企双方可共同建立实验室运营机制，围绕课程教学、项目实训、师资培训、学生竞赛、毕业设计、科研课题和社会服务开展工作。
        </p>
        <div class="inner-actions">
          <a
            class="light-button large"
            :href="buildRouteHash('portal-contact')"
            @click.prevent="onNavigate('portal-contact')"
          >
            申请共建实验室
          </a>
        </div>
      </div>
    </section>

    <section class="page-section white">
      <div class="page-heading">
        <div class="eyebrow">
          <span /> PARTNER LABS
        </div>
        <h2>双轮驱动 共建共管实验室</h2>
        <p>以项目育人，沉淀教学新成果</p>
      </div>
      <div class="campus-gallery">
        <article class="campus-photo campus-photo-1">
          <span>四川传媒学院</span>
          <div>
            <b>AI影像与数字创意实验室</b>
          </div>
        </article>
        <article class="campus-photo campus-photo-2">
          <span>四川传媒学院</span>
          <div>
            <b>数字创意共创中心</b>
          </div>
        </article>
        <article class="campus-photo campus-photo-3">
          <span>四川传媒学院</span>
          <div>
            <b>AI影视项目实训基地</b>
          </div>
        </article>
      </div>
    </section>

    <section class="page-section atmosphere-section">
      <div class="page-heading center">
        <div class="eyebrow">
          <span /> LEARNING IN ACTION
        </div>
        <h2>从课堂到岗位 打通就业新通道</h2>
        <p>
          实验室通过真实项目训练、企业导师指导和作品集建设，帮助学生提前理解岗位需求，提升就业能力和岗位适配度。
        </p>
      </div>
      <div class="atmosphere-grid">
        <article>
          <div class="atmosphere-photo atmosphere-1" />
          <h3>企业导师工作坊</h3>
          <p>由一线导演、技术负责人和内容团队进行方法培训与项目复盘。</p>
        </article>
        <article>
          <div class="atmosphere-photo atmosphere-2" />
          <h3>学生团队共创</h3>
          <p>按导演、编剧、视觉、剪辑等角色协作完成真实周期的项目交付。</p>
        </article>
        <article>
          <div class="atmosphere-photo atmosphere-3" />
          <h3>项目路演与评审</h3>
          <p>邀请校内教师和企业方共同评审，形成可记录的客户反馈与项目履历。</p>
        </article>
      </div>
    </section>

    <section class="page-section white">
      <div class="page-heading">
        <div class="eyebrow">
          <span /> PROJECT CASES
        </div>
        <h2>实验室项目案例</h2>
        <p>
          案例类型来自实验室建设方案，覆盖文旅宣传、非遗数字人和品牌视觉等多种产教实训场景。
        </p>
      </div>
      <div class="case-grid">
        <article>
          <div class="case-cover case-1" />
          <small>AI 影像</small>
          <h3>城市文旅宣传片</h3>
          <p>从策划、AI 分镜到视听生成与后期制作，形成完整文旅内容交付。</p>
          <b>企业命题 · 学生团队 · 双导师</b>
        </article>
        <article>
          <div class="case-cover case-2" />
          <small>数字文创</small>
          <h3>非遗数字人 IP</h3>
          <p>结合传统纹样、语音驱动和短视频叙事，打造可传播的校园文创形象。</p>
          <b>校企共研 · 成果转化 · 展览传播</b>
        </article>
        <article>
          <div class="case-cover case-3" />
          <small>品牌内容</small>
          <h3>新消费品牌概念片</h3>
          <p>面向真实品牌需求开展 AIGC 工作流验证，快速产出多版本视觉方案。</p>
          <b>商业订单 · 快速迭代 · 项目履历</b>
        </article>
      </div>
    </section>

    <section class="page-section campus-resources">
      <div class="page-heading center">
        <div class="eyebrow light">
          <span /> RESOURCES
        </div>
        <h2>校内实验室配套资源</h2>
      </div>
      <div class="resource-grid">
        <div>
          <i>✦</i>
          <b>算力与模型集群</b>
          <span>统一接入主流大模型与本地 ComfyUI 节点，按课程和项目灵活分配。</span>
        </div>
        <div>
          <i>▣</i>
          <b>专业影像设备</b>
          <span>配备摄影灯光、录音棚与虚拟制作基础环境，支撑实体创作交付。</span>
        </div>
        <div>
          <i>◎</i>
          <b>双师型导师库</b>
          <span>校内专业教师与企业一线导演、制作人联合辅导实训项目。</span>
        </div>
        <div>
          <i>◇</i>
          <b>成果转化通道</b>
          <span>链接行业沙龙、品牌订单与竞赛展映，推动优秀作品落地变现。</span>
        </div>
      </div>
    </section>

    <section class="page-cta">
      <div>
        <h2>开启校企共建实验室合作</h2>
        <p>留下院校与专业方向，获取定制化空间与运营方案。</p>
      </div>
      <a
        class="dark-button large"
        :href="buildRouteHash('portal-contact')"
        @click.prevent="onNavigate('portal-contact')"
      >
        立即咨询合作 →
      </a>
    </section>
  </main>
</template>

<script setup lang="ts">
import siteWaveDecoration from './components/siteWaveDecoration.vue';
import type { PortalRouteName } from './portalTypes';
import { buildRouteHash } from './hooks/useHashRoute';

defineProps<{
  onNavigate: (name: PortalRouteName) => void;
}>();
</script>
