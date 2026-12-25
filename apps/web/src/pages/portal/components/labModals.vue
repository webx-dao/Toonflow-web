<template>
  <!-- 1. Lab entry choice modal -->
  <div
    :class="['modal-backdrop', { hidden: !lab.modals.lab }]"
    @click.self="lab.closeModal('lab')"
  >
    <div class="modal lab-entry-modal">
      <button
        class="modal-close"
        type="button"
        aria-label="关闭"
        @click="lab.closeModal('lab')"
      >
        ×
      </button>
      <div class="modal-brand">
        <span class="brand-mark">
          <i />
          <i />
        </span>
        <b>进入元镜 AI 创作实验室</b>
      </div>
      <h2>选择创作空间</h2>
      <p>线上与线下使用统一实验室体系，按你的创作任务选择入口。</p>
      <div class="entry-space-grid">
        <article class="entry-space online-entry">
          <div class="entry-icon">✦</div>
          <small>ONLINE</small>
          <h3>线上创作平台</h3>
          <p>调用 AI 模型与普惠算力，完成图像、视频、分镜和数字人创作。</p>
          <ul>
            <li>随时在线创作与管理作品</li>
            <li>邀请老师查看、批注与评价</li>
            <li>邀请同学加入项目共同创作</li>
          </ul>
          <button
            class="primary-button full"
            type="button"
            @click="lab.onAction('online-lab')"
          >
            进入线上创作 →
          </button>
        </article>
        <article class="entry-space offline-entry">
          <div class="entry-icon">⌂</div>
          <small>OFFLINE</small>
          <h3>线下校内实验室</h3>
          <p>到学校实验室使用场地和专业设备，在导师指导下完成实体作品。</p>
          <ul>
            <li>专业设备、机房与高算力</li>
            <li>企业导师和专业团队专项支持</li>
            <li>参与商业项目与成果转化</li>
          </ul>
          <button
            class="dark-button full"
            type="button"
            @click="lab.onAction('offline-lab')"
          >
            预约线下创作 →
          </button>
        </article>
      </div>
      <div class="entry-note">统一账号连接课程、创作、项目与成果档案</div>
    </div>
  </div>

  <!-- 2. Offline lab reservation modal -->
  <div
    :class="['modal-backdrop', 'offline-reservation-backdrop', { hidden: !lab.modals.offline }]"
    @click.self="lab.closeModal('offline')"
  >
    <div class="modal offline-modal" role="dialog" aria-modal="true" aria-labelledby="offline-reservation-title" @keydown.esc="lab.closeModal('offline')">
      <button
        class="modal-close"
        type="button"
        aria-label="关闭"
        @click="lab.closeModal('offline')"
      >
        ×
      </button>
      <div class="offline-overview">
        <div class="offline-kicker"><span /> CAMPUS LAB</div>
        <h2 id="offline-reservation-title">申请实验室共建</h2>
        <div class="offline-service-grid">
        <article>
          <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h4l2-3h4l2 3h4v12H4z M12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /></svg></span>
          <b>专业设备</b>
          <small>摄影、灯光、录音与虚拟制作</small>
        </article>
        <article>
          <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 6h12v12H6z M9 9h6v6H9z M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" /></svg></span>
          <b>高配算力</b>
          <small>校内机房与本地大模型工作站</small>
        </article>
        <article>
          <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M2 20v-2a7 7 0 0 1 14 0v2 M17 4a4 4 0 0 1 0 8m1 2a6 6 0 0 1 4 6" /></svg></span>
          <b>导师团队</b>
          <small>企业导师与专业导演联合指导</small>
        </article>
        </div>
        <div class="mentor-banner">
        <b>双导师陪跑机制</b>
        <span>支持课程作业、竞赛冲刺、毕业设计与真实商业命题交付。</span>
        </div>
      </div>
      <form class="offline-reservation-form" @submit.prevent="lab.submitOffline">
        <h3 class="offline-form-title">填写预约信息</h3>
        <label>
          学校名称
          <input
            v-model="lab.offlineForm.school"
            required
            placeholder="请输入学校全称"
          />
        </label>
        <div class="field-row">
          <label>
            联系人
            <input
              v-model="lab.offlineForm.name"
              required
              placeholder="请输入姓名"
            />
          </label>
          <label>
            手机号
            <input
              v-model="lab.offlineForm.phone"
              required
              type="tel"
              placeholder="请输入联系电话"
            />
          </label>
        </div>
        <label>
          预约需求
          <textarea
            v-model="lab.offlineForm.request"
            placeholder="请说明计划使用时间、项目类型或设备需求"
          />
        </label>
        <button class="primary-button full" type="submit">
          提交预约申请
        </button>
      </form>
    </div>
  </div>

  <!-- 4. Identity verification modal -->
  <div
    :class="['modal-backdrop', { hidden: !lab.modals.verify }]"
    @click.self="lab.closeModal('verify')"
  >
    <div class="modal verification-modal">
      <button
        class="modal-close"
        type="button"
        aria-label="关闭"
        @click="lab.closeModal('verify')"
      >
        ×
      </button>
      <div class="modal-brand">
        <span class="brand-mark">
          <i />
          <i />
        </span>
        <b>{{ lab.roleCopy.brandTitle }}</b>
      </div>
      <div class="role-switch" aria-label="选择认证身份">
        <button type="button" :class="{ active: lab.authRole === 'student' }" @click="lab.setAuthRole('student')">
          <span>学生认证</span><small>在校学生创作权益</small>
        </button>
        <button type="button" :class="{ active: lab.authRole === 'teacher' }" @click="lab.setAuthRole('teacher')">
          <span>老师认证</span><small>教师指导点评权限</small>
        </button>
      </div>
      <div class="auth-progress">
        <span>1 创建账户</span>
        <i />
        <span class="active">{{ lab.roleCopy.progress }}</span>
      </div>
      <h2>{{ lab.roleCopy.verificationTitle }}</h2>
      <p>{{ lab.roleCopy.verificationSubtitle }}</p>
      <form @submit.prevent="lab.submitVerification">
        <label>
          学校名称
          <input
            v-model="lab.verifyForm.school"
            required
            placeholder="请输入学校全称"
          />
        </label>
        <div class="field-row">
          <label>
            {{ lab.roleCopy.idLabel }}
            <input
              v-model="lab.verifyForm.identityId"
              required
              :placeholder="lab.roleCopy.idPlaceholder"
            />
          </label>
          <label>
            {{ lab.roleCopy.majorLabel }}
            <input
              v-model="lab.verifyForm.department"
              required
              :placeholder="lab.roleCopy.majorPlaceholder"
            />
          </label>
        </div>
        <div class="field-row">
          <label>
            {{ lab.roleCopy.yearLabel }}
            <select v-model="lab.verifyForm.year" required>
              <option value="">请选择</option>
              <option v-for="opt in lab.roleCopy.yearOptions" :key="opt" :value="opt">
                {{ opt }}
              </option>
            </select>
          </label>
          <label>
            认证方式
            <select v-model="lab.verifyForm.method">
              <option v-for="opt in lab.roleCopy.methodOptions" :key="opt" :value="opt">
                {{ opt }}
              </option>
            </select>
          </label>
        </div>
        <label>{{ lab.roleCopy.materialLabel }}</label>
        <button
          :class="['student-card-upload', { uploaded: lab.materialUploaded }]"
          type="button"
          @click="lab.setMaterialUploaded(true)"
        >
          <span>{{ lab.materialUploaded ? '✓' : '＋' }}</span>
          <b>{{ lab.materialUploaded ? '演示证明材料已上传' : `点击上传${lab.roleCopy.materialLabel}` }}</b>
          <small>支持 JPG / PNG，演示环境点击即可模拟上传</small>
        </button>
        <label class="agreement">
          <input v-model="agreeVerify" type="checkbox" required />
          <span>{{ lab.roleCopy.agreement }}</span>
        </label>
        <button class="primary-button full" type="submit">
          {{ lab.roleCopy.submitText }}
        </button>
      </form>
      <small class="payment-note">当前为演示认证流程，信息不会向外发送。</small>
    </div>
  </div>

  <!-- 5. Invite modal -->
  <div
    :class="['modal-backdrop', { hidden: !lab.modals.invite }]"
    @click.self="lab.closeModal('invite')"
  >
    <div class="modal invite-modal">
      <button
        class="modal-close"
        type="button"
        aria-label="关闭"
        @click="lab.closeModal('invite')"
      >
        ×
      </button>
      <div class="modal-brand">
        <span class="brand-mark">
          <i />
          <i />
        </span>
        <b>线上协作邀请</b>
      </div>
      <h2>{{ lab.inviteTarget === 'teacher' ? '邀请老师查看与点评' : '邀请同学加入共创' }}</h2>
      <p>
        {{
          lab.inviteTarget === 'teacher'
            ? '生成专属链接发送给校内教师或企业导师，即可逐帧批注。'
            : '邀请团队成员加入当前作品，共享素材库与分镜进度。'
        }}
      </p>
      <form @submit.prevent="lab.submitInvite">
        <label>
          姓名
          <input
            v-model="lab.inviteForm.name"
            required
            placeholder="请输入对方姓名"
          />
        </label>
        <label>
          手机号或邮箱
          <input
            v-model="lab.inviteForm.contact"
            required
            placeholder="用于接收邀请链接"
          />
        </label>
        <label>
          作品权限
          <select v-model="lab.inviteForm.permission">
            <option>仅查看与点评</option>
            <option>可编辑与上传素材</option>
            <option>项目管理员</option>
          </select>
        </label>
        <label>
          邀请说明
          <textarea
            v-model="lab.inviteForm.message"
            placeholder="可以简单说明作品和希望获得的帮助"
          />
        </label>
        <button class="primary-button full" type="submit">
          生成邀请链接
        </button>
      </form>
      <small class="payment-note">演示版本不会向外发送信息。</small>
    </div>
  </div>

  <!-- 6. Payment modal -->
  <div
    :class="['modal-backdrop', { hidden: !lab.modals.payment }]"
    @click.self="lab.closeModal('payment')"
  >
    <div class="modal payment-modal">
      <button
        class="modal-close"
        type="button"
        aria-label="关闭"
        @click="lab.closeModal('payment')"
      >
        ×
      </button>
      <div class="payment-head">
        <span>会员开通</span>
        <small>演示订单</small>
      </div>
      <h2>{{ lab.selectedPlanName }}</h2>
      <p>会员权益按月生效，可随时取消续费。</p>
      <div class="order-line">
        <span>会员时长</span>
        <div>
          <button
            type="button"
            :class="{ active: lab.billingCycle === 'month' }"
            @click="lab.setBillingCycle('month')"
          >
            连续包月
          </button>
          <button
            type="button"
            :class="{ active: lab.billingCycle === 'year' }"
            @click="lab.setBillingCycle('year')"
          >
            12 个月
          </button>
        </div>
      </div>
      <div class="payment-method">
        <span>支付方式</span>
        <label
          :class="{ selected: lab.payMethod === 'wechat' }"
          @click="lab.setPayMethod('wechat')"
        >
          <i class="wechat">微</i>
          微信支付
          <input
            type="radio"
            :checked="lab.payMethod === 'wechat'"
            @change="lab.setPayMethod('wechat')"
          />
        </label>
        <label
          :class="{ selected: lab.payMethod === 'alipay' }"
          @click="lab.setPayMethod('alipay')"
        >
          <i class="alipay">支</i>
          支付宝
          <input
            type="radio"
            :checked="lab.payMethod === 'alipay'"
            @change="lab.setPayMethod('alipay')"
          />
        </label>
      </div>
      <div class="order-total">
        <span>应付金额</span>
        <strong>{{ lab.paymentPriceText }}</strong>
      </div>
      <button
        class="primary-button full"
        type="button"
        :disabled="lab.paying"
        @click="lab.confirmPayment"
      >
        {{ lab.paying ? '正在确认...' : '确认支付' }}
      </button>
      <small class="payment-note">当前为产品演示，不会产生真实扣款。</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { LabState } from '../hooks/useLabState';
const props = defineProps<{
  lab: LabState;
}>();

const agreeVerify = ref(true);
</script>

<style scoped>
.offline-reservation-backdrop {
  background: rgba(22, 39, 48, .48);
  backdrop-filter: blur(5px);
}
.modal.offline-modal {
  display: grid;
  grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
  width: min(940px, 100%);
  max-height: calc(100dvh - 40px);
  padding: 0;
  overflow: auto;
  border: 1px solid #cce1e1;
  border-radius: 24px;
  background: #f8fbfa;
  color: #22343e;
  box-shadow: 0 24px 75px #173c4a38;
}
.offline-modal .modal-close {
  z-index: 1;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  top: 14px;
  right: 14px;
  border: 0;
  border-radius: 50%;
  background: #e5efed;
  color: #536975;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
}
.offline-overview {
  padding: 38px 30px;
  background:
    radial-gradient(ellipse at 90% 85%, #a9dce32b, transparent 65%),
    radial-gradient(ellipse at 0% 0%, #d2eae5, transparent 70%),
    #edf5f3;
  background-size: 100% 100%;
}
.offline-kicker { display: flex; align-items: center; gap: 9px; color: #087f83; font-size: 12px; font-weight: 700; letter-spacing: .12em; }
.offline-kicker span { width: 9px; height: 9px; border-radius: 50%; background: #2bb2a6; box-shadow: 0 0 0 4px #2bb2a626; }
.offline-modal .offline-overview h2 { margin: 16px 0 10px; font-size: clamp(26px, 3vw, 36px); line-height: 1.2; font-weight: 750; }
.offline-overview > p { margin: 0; color: #526b75; font-size: 15px; line-height: 1.7; }
.offline-overview .offline-service-grid { display: grid; grid-template-columns: 1fr; gap: 9px; margin: 24px 0 18px; }
.offline-service-grid article {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr);
  column-gap: 11px;
  align-items: center;
  min-height: 60px;
  padding: 10px 12px;
  border: 1px solid #c7e1dd;
  border-radius: 13px;
  background: #f6faf8bd;
}
.offline-service-grid article span { grid-row: span 2; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 10px; background: #d8eeea; color: #07857e; }
.offline-service-grid svg { width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.offline-service-grid article b { margin: 0; font-size: 15px; }
.offline-service-grid article small { color: #526b75; font-size: 12px; line-height: 1.4; }
.offline-overview .mentor-banner { display: grid; gap: 5px; padding: 14px; border-radius: 12px; background: #d1e9e5; color: #225d5a; }
.mentor-banner b { font-size: 14px; }
.mentor-banner span { margin: 0; color: #426663; font-size: 12px; line-height: 1.6; }
.offline-reservation-form { min-width: 0; padding: 38px 34px 28px; }
.offline-reservation-form .offline-form-title { margin: 0 0 20px; padding: 0; border: 0; font-size: 22px; font-weight: 750; }
.offline-modal .offline-reservation-form label { display: block; margin: 0 0 16px; color: #354b56; font-size: 14px; font-weight: 650; }
.offline-modal .offline-reservation-form :is(input, textarea) {
  display: block;
  width: 100%;
  min-width: 0;
  margin: 7px 0 0;
  padding: 11px 12px;
  border: 1px solid #cbdcde;
  border-radius: 10px;
  background: #fff;
  color: #22343e;
  font: inherit;
  font-weight: 400;
}
.offline-modal .offline-reservation-form :is(input, textarea):focus { outline: 2px solid #2cafa744; border-color: #2cafa7; }
.offline-modal .offline-reservation-form textarea { min-height: 88px; height: auto; resize: vertical; }
.offline-reservation-form .field-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.offline-reservation-form .primary-button { min-height: 46px; border-radius: 11px; background: linear-gradient(110deg, #08a4dd, #2cafa7, #41b586); color: white; font-size: 15px; font-weight: 700; }
.offline-reservation-form .payment-note { margin-top: 10px; color: #637681; font-size: 12px; text-align: center; }
@media (max-width: 700px) {
  .modal.offline-modal { grid-template-columns: minmax(0, 1fr); border-radius: 18px; }
  .offline-overview { padding: 24px 20px; }
  .offline-overview .offline-service-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 16px 0 12px; }
  .offline-service-grid article { display: flex; flex-direction: column; align-items: flex-start; padding: 8px; }
  .offline-service-grid article span { width: 30px; height: 30px; }
  .offline-service-grid article b { font-size: 13px; }
  .offline-service-grid article small { font-size: 11px; }
  .offline-reservation-form { padding: 24px 20px; }
}
@media (max-width: 420px) {
  .offline-reservation-form .field-row { grid-template-columns: 1fr; gap: 0; }
}
</style>
