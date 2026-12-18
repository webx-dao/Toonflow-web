<template>
  <main class="inner-main contact-page">
    <section class="contact-hero">
      <div>
        <div class="eyebrow light"><span></span> CO-BUILD THE LAB</div>
        <h1>共建高校 AI 创作<br />与成果转化实验室</h1>
        <p>校企双方共同建立长期运营机制，把课程教学、项目实训、师资建设、联合研发和社会服务连接起来。</p>
      </div>
      <div class="contact-hero-tag"><span>校企共建</span><i>×</i><span>共管共研</span><i>×</i><span>成果共享</span></div>
    </section>

    <section class="page-section white">
      <div class="page-heading center">
        <div class="eyebrow"><span></span> COOPERATION MODEL</div>
        <h2>共建共管的实验室运营机制</h2>
        <p>不是一次性交付设备，而是围绕学校专业建设形成持续更新、持续产出和持续转化的合作关系。</p>
      </div>
      <div class="cooperation-grid">
        <article><b>01</b><h3>项目进入课堂</h3><p>将企业真实项目、交付周期和验收标准转化为课程任务与实训内容。</p></article>
        <article><b>02</b><h3>学生实践育人</h3><p>组织学生参与项目实训、竞赛、毕业设计和创新创业项目。</p></article>
        <article><b>03</b><h3>双师型师资</h3><p>开展教师研修、技术讲座和行业工作坊，引入企业导师现场指导。</p></article>
        <article><b>04</b><h3>联合研发成果</h3><p>共同申报课题、开发教学工具，沉淀案例、作品和知识产权成果。</p></article>
        <article><b>05</b><h3>服务地方产业</h3><p>面向文旅机构、数字内容企业和院校输出数字化创意与技术服务。</p></article>
      </div>
    </section>

    <section class="page-section cooperation-results">
      <div class="page-heading">
        <div class="eyebrow"><span></span> EXPECTED VALUE</div>
        <h2>学校将获得什么</h2>
      </div>
      <div class="value-grid">
        <div><span>教学</span><b>提升教学质量</b><p>真实项目和数字化工具进入课堂，使教学内容贴近产业发展。</p></div>
        <div><span>人才</span><b>提升学生就业能力</b><p>通过项目制学习和作品集建设，增强岗位适应与团队交付能力。</p></div>
        <div><span>科研</span><b>提升成果转化能力</b><p>推动教学工具、科研课题、案例成果和知识产权落地。</p></div>
        <div><span>社会</span><b>提升社会服务能力</b><p>通过实验室平台服务地方产业、文旅机构和数字内容企业。</p></div>
      </div>
    </section>

    <section class="contact-section">
      <div class="contact-copy">
        <div class="eyebrow light"><span></span> CONTACT US</div>
        <h2>获取实验室<br />共建方案</h2>
        <p>请留下院校与合作需求，我们将进一步沟通专业方向、空间条件、设备配置和运营计划。</p>
        <div class="contact-points">
          <span>实验室建设咨询</span>
          <span>AI 创作平台接入</span>
          <span>企业项目与导师合作</span>
          <span>成果转化与联合研发</span>
        </div>
      </div>
      <form class="contact-form" @submit.prevent="submit">
        <label>院校名称<input v-model="form.school" required name="school" placeholder="请输入学校或学院名称" /></label>
        <div class="field-row">
          <label>联系人<input v-model="form.name" required name="name" placeholder="请输入姓名" /></label>
          <label>联系电话<input v-model="form.phone" required name="phone" type="tel" placeholder="请输入手机号" /></label>
        </div>
        <label>
          合作方向
          <select v-model="form.direction" name="direction">
            <option>共建 AI 创作实验室</option>
            <option>接入线上创作平台</option>
            <option>校企项目与师资合作</option>
            <option>成果转化与联合研发</option>
          </select>
        </label>
        <label>需求说明<textarea v-model="form.message" name="message" placeholder="可简要说明专业方向、现有场地和计划"></textarea></label>
        <button class="primary-button full" type="submit">提交合作需求 →</button>
        <small>当前为官网演示表单，正式上线后接入学校合作受理系统。</small>
      </form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { inject, reactive } from "vue";

import { portalToastKey } from "./toast";

defineOptions({ name: "PortalContact" });

const showToast = inject(portalToastKey, (message: string) => message);
const form = reactive({
  school: "",
  name: "",
  phone: "",
  direction: "共建 AI 创作实验室",
  message: "",
});

function submit() {
  form.school = "";
  form.name = "";
  form.phone = "";
  form.direction = "共建 AI 创作实验室";
  form.message = "";
  showToast("合作需求已提交，正式上线后将由合作团队跟进");
}
</script>
