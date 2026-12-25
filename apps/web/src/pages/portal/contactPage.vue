<template>
  <main class="inner-main contact-page">
    <section class="contact-hero wave-surface">
      <siteWaveDecoration compact />
      <div>
        <div class="eyebrow light">
          <span /> {{ enterprise ? 'ENTERPRISE COOPERATION' : 'CO-BUILD THE LAB' }}
        </div>
        <h1 v-if="pricingCategory">{{ pricingCategory === 'private' ? '私有化部署咨询' : pricingCategory === 'api' ? 'API 服务咨询' : '企业会员咨询' }}</h1>
        <h1 v-else-if="enterprise">企业内容与 IP 合作</h1>
        <h1 v-else>
          共建高校 AI 创作
          <br />
          与成果转化实验室
        </h1>
        <p v-if="pricingCategory">填写团队与需求信息，整理{{ pricingCategory === 'private' ? '私有化部署' : pricingCategory === 'api' ? '接口接入' : '企业会员' }}咨询草稿。</p>
        <p v-else-if="enterprise">围绕商业短剧、文旅内容与原创 IP，整理您的项目需求和合作方向。</p>
        <p v-else>
          校企双方共同建立长期运营机制，把课程教学、项目实训、师资建设、联合研发和社会服务连接起来。
        </p>
      </div>
      <div v-if="!enterprise" class="contact-hero-tag">
        <span>校企共建</span>
        <i>×</i>
        <span>共管共研</span>
        <i>×</i>
        <span>成果共享</span>
      </div>
    </section>

    <section v-if="!enterprise" class="page-section white">
      <div class="page-heading center">
        <div class="eyebrow">
          <span /> COOPERATION MODEL
        </div>
        <h2>共建共管的实验室运营机制</h2>
        <p>不是一次性交付设备，而是围绕学校专业建设形成持续更新、持续产出和持续转化的合作关系。</p>
      </div>
      <div class="cooperation-grid">
        <article>
          <b>01</b>
          <h3>项目进入课堂</h3>
          <p>将企业真实项目、交付周期和验收标准转化为课程任务与实训内容。</p>
        </article>
        <article>
          <b>02</b>
          <h3>学生实践育人</h3>
          <p>组织学生参与项目实训、竞赛、毕业设计和创新创业项目。</p>
        </article>
        <article>
          <b>03</b>
          <h3>双师型师资</h3>
          <p>开展教师研修、技术讲座和行业工作坊，引入企业导师现场指导。</p>
        </article>
        <article>
          <b>04</b>
          <h3>联合研发成果</h3>
          <p>共同申报课题、开发教学工具，沉淀案例、作品和知识产权成果。</p>
        </article>
        <article>
          <b>05</b>
          <h3>服务地方产业</h3>
          <p>面向文旅机构、数字内容企业和院校输出数字化创意与技术服务。</p>
        </article>
      </div>
    </section>

    <section v-if="!enterprise" class="page-section cooperation-results">
      <div class="page-heading">
        <div class="eyebrow">
          <span /> EXPECTED VALUE
        </div>
        <h2>学校将获得什么</h2>
      </div>
      <div class="value-grid">
        <div>
          <span>教学</span>
          <b>提升教学质量</b>
          <p>真实项目和数字化工具进入课堂，使教学内容贴近产业发展。</p>
        </div>
        <div>
          <span>人才</span>
          <b>提升学生就业能力</b>
          <p>通过项目制学习和作品集建设，增强岗位适应与团队交付能力。</p>
        </div>
        <div>
          <span>科研</span>
          <b>提升成果转化能力</b>
          <p>推动教学工具、科研课题、案例成果和知识产权落地。</p>
        </div>
        <div>
          <span>社会</span>
          <b>提升社会服务能力</b>
          <p>通过实验室平台服务地方产业、文旅机构和数字内容企业。</p>
        </div>
      </div>
    </section>

    <section class="contact-section">
      <div class="contact-copy">
        <div class="eyebrow light">
          <span /> CONTACT US
        </div>
        <h2 v-if="enterprise">整理合作需求</h2>
        <h2 v-else>
          获取实验室
          <br />
          共建方案
        </h2>
        <p v-if="enterprise">填写项目信息，生成可复制的合作需求，供线下沟通使用。</p>
        <p v-else>请留下院校与合作需求，我们将进一步沟通专业方向、空间条件、设备配置和运营计划。</p>
        <div v-if="!enterprise" class="contact-points">
          <span>实验室建设咨询</span>
          <span>AI 创作平台接入</span>
          <span>企业项目与导师合作</span>
          <span>成果转化与联合研发</span>
        </div>
      </div>
      <form class="contact-form" @submit.prevent="handleSubmit">
        <label>
          {{ enterprise ? '企业或机构名称' : '院校名称' }}
          <input
            v-model="form.school"
            required
            name="school"
            :placeholder="enterprise ? '请输入企业或机构名称' : '请输入学校或学院名称'"
          />
        </label>
        <div class="field-row">
          <label>
            联系人
            <input
              v-model="form.name"
              required
              name="name"
              placeholder="请输入姓名"
            />
          </label>
          <label>
            联系电话
            <input
              v-model="form.phone"
              required
              name="phone"
              type="tel"
              placeholder="请输入手机号"
            />
          </label>
        </div>
        <label>
          合作方向
          <select v-model="form.direction" name="direction">
            <template v-if="pricingCategory">
              <option>私有化部署与算力托管</option>
              <option>API 接入与调用</option>
              <option>企业会员服务</option>
              <option>团队创作协作</option>
            </template>
            <template v-else-if="enterprise">
              <option>商业短剧与品牌内容</option>
              <option>文旅融媒体</option>
              <option>原创 IP 开发</option>
              <option>海外内容协作</option>
            </template>
            <template v-else>
            <option>共建 AI 创作实验室</option>
            <option>接入线上创作平台</option>
            <option>校企课程与师资合作</option>
            <option>真实项目与成果转化</option>
            </template>
          </select>
        </label>
        <label>
          需求说明
          <textarea
            v-model="form.message"
            name="message"
            :placeholder="enterprise ? '请简述项目目标、交付内容和预计周期' : '请简述学校专业方向、合作计划或期待支持的内容'"
          />
        </label>
        <button class="primary-button full" type="submit">
          {{ enterprise ? '生成合作需求' : '提交合作咨询' }}
        </button>
        <template v-if="enterprise && draft">
          <label>合作需求草稿
            <textarea :value="draft" readonly rows="7" />
          </label>
          <button class="primary-button full" type="button" @click="copyDraft">复制合作需求</button>
          <p>草稿仅在当前页面生成，尚未发送。</p>
        </template>
      </form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';

const props = defineProps<{
  showToast: (msg: string) => void;
  enterprise?: boolean;
  pricingCategory?: 'api' | 'private' | 'enterprise';
}>();

const draft = ref('');

const defaultDirection = () => props.pricingCategory === 'private' ? '私有化部署与算力托管' : props.pricingCategory === 'api' ? 'API 接入与调用' : props.pricingCategory === 'enterprise' ? '企业会员服务' : props.enterprise ? '商业短剧与品牌内容' : '共建 AI 创作实验室';
const form = reactive({
  school: '',
  name: '',
  phone: '',
  direction: defaultDirection(),
  message: '',
});

watch(() => [props.enterprise, props.pricingCategory], () => {
  form.direction = defaultDirection();
  draft.value = '';
});

const handleSubmit = () => {
  if (props.enterprise) {
    draft.value = `企业合作需求\n企业或机构：${form.school}\n联系人：${form.name}\n联系电话：${form.phone}\n合作方向：${form.direction}\n需求说明：${form.message || '待补充'}`;
    return;
  }
  form.school = '';
  form.name = '';
  form.phone = '';
  form.direction = '共建 AI 创作实验室';
  form.message = '';
  props.showToast('合作需求已提交，正式上线后将由合作团队跟进');
};

const copyDraft = async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    props.showToast('合作需求已复制');
  } catch {
    props.showToast('请选中下方内容手动复制');
  }
};
</script>
