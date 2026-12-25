<template>
  <Teleport to="body">
    <div class="consult-backdrop" @click.self="emit('close')">
      <section ref="dialog" class="consult-dialog" role="dialog" aria-modal="true" aria-labelledby="consult-title">
        <header class="consult-header">
          <div><div class="consult-kicker"><i /> ENTERPRISE CONSULTATION</div><h2 id="consult-title">咨询部署方案</h2></div>
          <button class="consult-close" type="button" aria-label="关闭咨询窗口" @click="emit('close')">×</button>
        </header>
        <div v-if="!draft" class="consult-body">
          <p class="consult-notice"><span aria-hidden="true">i</span> 请填写企业及需求信息，便于规划部署、算力与运维服务。</p>
          <form class="consult-form" @submit.prevent="prepare">
            <div class="consult-grid">
              <label>联系人 <b>*</b><input ref="firstField" v-model="form.contact" required autocomplete="name" placeholder="请输入联系人姓名" /></label>
              <label>电子邮箱 <b>*</b><input v-model="form.email" required type="email" autocomplete="email" placeholder="请输入联系邮箱" /></label>
              <label>联系电话 / 微信号 <b>*</b><input v-model="form.phone" required placeholder="请输入联系电话或微信号" /></label>
              <label>元镜账号 ID <small>选填</small><input v-model="form.account" placeholder="如有账号，可填写账号 ID" /></label>
              <label>公司名称 <b>*</b><input v-model="form.company" required autocomplete="organization" placeholder="请输入公司或机构名称" /></label>
              <label>公司官网 / 产品链接 <b>*</b><input v-model="form.website" required placeholder="请输入链接，如无可填“无”" /></label>
              <label class="wide">所属行业 <b>*</b>
                <select v-model="form.industry" required><option disabled value="">请选择所属行业</option><option v-for="item in industries" :key="item">{{ item }}</option></select>
              </label>
            </div>
            <fieldset><legend>用户类型 <b>*</b></legend><div class="choices">
              <label v-for="item in userTypes" :key="item"><input v-model="form.userType" type="radio" name="consult-user-type" :value="item" />{{ item }}</label>
            </div></fieldset>
            <fieldset><legend>能力需求 <b>*</b></legend><div class="choices">
              <label v-for="item in capabilities" :key="item"><input v-model="form.capabilities" type="checkbox" :value="item" />{{ item }}</label>
            </div></fieldset>
            <fieldset><legend>需求类型 <b>*</b></legend><div class="choices">
              <label v-for="item in needs" :key="item"><input v-model="form.needs" type="checkbox" :value="item" />{{ item }}</label>
            </div></fieldset>
            <label class="details-label">补充说明 <small>选填</small><textarea v-model="form.details" rows="3" placeholder="例如部署环境、团队规模、算力需求与计划时间" /></label>
            <p v-if="error" class="consult-error" role="alert">{{ error }}</p>
            <div class="consult-actions"><button type="button" class="consult-secondary" @click="emit('close')">取消</button><button class="consult-primary" type="submit">生成咨询信息</button></div>
          </form>
        </div>
        <div v-else class="consult-body draft-body">
          <p class="consult-notice">咨询信息已整理。当前尚未接入提交服务，可复制内容用于后续沟通。</p>
          <textarea ref="draftField" :value="draft" readonly rows="12" aria-label="咨询信息" />
          <div class="consult-actions"><button class="consult-secondary" type="button" @click="draft = ''">返回修改</button><button class="consult-primary" type="button" @click="copy">复制咨询信息</button></div>
          <p v-if="copyStatus" class="copy-status" role="status">{{ copyStatus }}</p>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';

const emit = defineEmits<{ close: [] }>();
const dialog = ref<HTMLElement | null>(null);
const firstField = ref<HTMLInputElement | null>(null);
const draftField = ref<HTMLTextAreaElement | null>(null);
const draft = ref('');
const error = ref('');
const copyStatus = ref('');
const form = reactive({
  contact: '', email: '', phone: '', account: '', company: '', website: '',
  industry: '', userType: '私有化部署', capabilities: [] as string[],
  needs: [] as string[], details: '',
});
const industries = ['影视与传媒', '文化旅游', '广告与营销', '教育与科研', '游戏与数字内容', '互联网与科技', '企业数字化', '其他'];
const userTypes = ['私有化部署', '企业会员', '创作者与团队会员', 'API 接入', '代理合作', 'Agent 调用'];
const capabilities = ['视频生成', '图像生成', '情绪分析', '算力托管'];
const needs = ['部署方案', '商务条款', '产品与技术', '账单与付款', '商务合作', '其他'];
let previousFocus: Element | null = null;
let previousOverflow = '';

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
  }
  if (event.key !== 'Tab' || !dialog.value) return;
  const items = Array.from(dialog.value.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'))
    .filter(el => el.getClientRects().length > 0);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
};

onMounted(() => {
  previousFocus = document.activeElement;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', handleKeydown);
  firstField.value?.focus();
});
onBeforeUnmount(() => {
  document.body.style.overflow = previousOverflow;
  document.removeEventListener('keydown', handleKeydown);
  if (previousFocus instanceof HTMLElement) previousFocus.focus();
});

const prepare = async () => {
  error.value = '';
  if (!form.capabilities.length || !form.needs.length) {
    error.value = '请至少选择一项能力需求和一项需求类型。';
    return;
  }
  draft.value = [
    '元镜视界 · 私有化部署咨询',
    `联系人：${form.contact.trim()}`, `电子邮箱：${form.email.trim()}`,
    `联系电话/微信号：${form.phone.trim()}`, `元镜账号 ID：${form.account.trim() || '未填写'}`,
    `公司名称：${form.company.trim()}`, `公司官网/产品链接：${form.website.trim()}`,
    `所属行业：${form.industry}`, `用户类型：${form.userType}`,
    `能力需求：${form.capabilities.join('、')}`, `需求类型：${form.needs.join('、')}`,
    `补充说明：${form.details.trim() || '无'}`,
  ].join('\n');
  copyStatus.value = '';
  await nextTick();
  draftField.value?.focus();
};
const copy = async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    copyStatus.value = '咨询信息已复制。';
  } catch {
    draftField.value?.select();
    copyStatus.value = '请手动复制已选中的内容。';
  }
};
</script>

<style scoped>
.consult-backdrop { position: fixed; inset: 0; z-index: 1200; display: grid; place-items: center; padding: 16px; background: #16273080; backdrop-filter: blur(4px); }
.consult-dialog { width: min(850px, 100%); max-height: min(90dvh, 920px); display: flex; flex-direction: column; overflow: hidden; border: 1px solid #c1dddd; border-radius: 22px; background: #f5f9f8; color: #233640; box-shadow: 0 24px 70px #123b4940; }
.consult-header { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 22px 28px; border-bottom: 1px solid #c8dfdb; background: linear-gradient(115deg, #d9efea, #e8f4f4); }
.consult-kicker { display: flex; align-items: center; gap: 8px; color: #087f83; font-size: 11px; font-weight: 750; letter-spacing: .12em; }
.consult-kicker i { width: 8px; height: 8px; border-radius: 50%; background: #29aaa1; box-shadow: 0 0 0 4px #29aaa126; }
.consult-header h2 { margin: 7px 0 0; font-size: 26px; line-height: 1.25; font-weight: 750; }
.consult-close { width: 36px; height: 36px; border: 0; border-radius: 50%; color: #48636b; background: #cce3df; font-size: 24px; line-height: 1; cursor: pointer; }
.consult-body { overflow-y: auto; padding: 22px 28px 26px; }
.consult-notice { display: flex; align-items: center; gap: 10px; margin: 0 0 20px; padding: 12px 14px; border-radius: 10px; color: #41656b; background: #e2efec; font-size: 14px; line-height: 1.6; }
.consult-notice span { display: grid; place-items: center; flex: 0 0 19px; height: 19px; border-radius: 50%; background: #168f8a; color: white; font-weight: 700; }
.consult-form { display: grid; gap: 17px; }
.consult-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 15px 18px; }
.consult-grid label, .details-label { display: block; font-size: 15px; font-weight: 650; }
.wide { grid-column: 1 / -1; }
b { color: #c64f48; }
small { color: #688087; font-size: 12px; font-weight: 400; }
.consult-dialog input:not([type="radio"]):not([type="checkbox"]), .consult-dialog select, .consult-dialog textarea { box-sizing: border-box; width: 100%; border: 1px solid #bfd4d4; border-radius: 10px; background: #fbfdfc; color: #253941; font: inherit; font-size: 15px; font-weight: 400; }
.consult-dialog input:not([type="radio"]):not([type="checkbox"]), .consult-dialog select { display: block; height: 44px; margin-top: 7px; padding: 0 12px; }
.consult-dialog textarea { display: block; margin-top: 7px; padding: 11px 12px; resize: vertical; }
.consult-dialog input::placeholder, .consult-dialog textarea::placeholder { color: #849498; }
.consult-dialog fieldset { min-width: 0; padding: 0; margin: 0; border: 0; }
.consult-dialog legend { margin-bottom: 9px; font-size: 15px; font-weight: 650; }
.choices { display: flex; flex-wrap: wrap; gap: 10px 19px; }
.choices label { display: inline-flex; align-items: center; gap: 6px; color: #40565d; font-size: 14px; cursor: pointer; }
.choices input { margin: 0; width: 17px; height: 17px; accent-color: #159e95; }
.consult-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 10px; padding-top: 2px; }
.consult-actions button { min-height: 42px; padding: 0 20px; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; }
.consult-primary { border: 1px solid transparent; background: linear-gradient(110deg, #079fc7, #38ad86); color: white; }
.consult-secondary { border: 1px solid #b8d5d3; color: #42656a; background: #f5f9f8; }
.consult-dialog :focus-visible { outline: 2px solid #0b9b9b; outline-offset: 2px; }
.consult-error { margin: 0; color: #a83d35; font-size: 14px; }
.draft-body .consult-actions { margin-top: 16px; }
.copy-status { color: #087f83; font-size: 14px; }
@media (max-width: 600px) {
  .consult-backdrop { padding: 8px; }
  .consult-dialog { max-height: 94dvh; border-radius: 16px; }
  .consult-header, .consult-body { padding: 16px; }
  .consult-grid { grid-template-columns: 1fr; gap: 12px; }
}
</style>
