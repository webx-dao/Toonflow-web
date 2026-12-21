<template>
  <div class="modal-backdrop" :class="{ hidden: !lab.modals.lab }" @click.self="lab.closeModal('lab')">
    <div class="modal lab-entry-modal">
      <button class="modal-close" type="button" aria-label="关闭" @click="lab.closeModal('lab')">×</button>
      <div class="modal-brand"><span class="brand-mark"><i></i><i></i></span><b>进入元镜 AI 创作实验室</b></div>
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
          <button class="primary-button full" type="button" @click="goLogin">进入线上创作 →</button>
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
          <button class="dark-button full" type="button" @click="goLogin">预约线下创作 →</button>
        </article>
      </div>
      <div class="entry-note">统一账号连接课程、创作、项目与成果档案</div>
    </div>
  </div>

  <div class="modal-backdrop" :class="{ hidden: !lab.modals.offline }" @click.self="lab.closeModal('offline')">
    <div class="modal offline-modal">
      <button class="modal-close" type="button" aria-label="关闭" @click="lab.closeModal('offline')">×</button>
      <div class="modal-brand"><span class="brand-mark"><i></i><i></i></span><b>线下校内实验室</b></div>
      <h2>预约线下创作</h2>
      <p>进入所在学校实体实验室，获得比线上更完整的设备、算力、师资和项目支持。</p>
      <div class="offline-service-grid">
        <article><span>▣</span><b>专业设备</b><small>摄影、灯光、录音与虚拟制作</small></article>
        <article><span>⌘</span><b>机房与算力</b><small>高性能工作站和专属算力配额</small></article>
        <article><span>◎</span><b>企业导师</b><small>来自一线项目的导演与技术负责人</small></article>
        <article><span>◇</span><b>商业项目</b><small>真实命题、团队交付与成果转化</small></article>
      </div>
      <div class="mentor-banner">
        <i>企</i>
        <div><b>企业实战师资</b><span>由参与过真实商业项目的企业高层、技术负责人和创作导师提供现场指导。</span></div>
      </div>
      <div class="offline-form-title"><b>提交创作需求</b><span>由学校实验室管理员确认开放时间</span></div>
      <form @submit.prevent="lab.submitOffline()">
        <label>所在学校<input v-model="lab.offlineForm.school" required placeholder="请输入学校名称" /></label>
        <div class="field-row">
          <label>姓名<input v-model="lab.offlineForm.name" required placeholder="请输入姓名" /></label>
          <label>手机号<input v-model="lab.offlineForm.phone" required type="tel" placeholder="请输入手机号" pattern="1[3-9]\d{9}" /></label>
        </div>
        <label>创作需求<textarea v-model="lab.offlineForm.request" required placeholder="例如：短片拍摄，需要摄影棚、灯光和剪辑工位"></textarea></label>
        <button class="primary-button full" type="submit">提交预约申请</button>
      </form>
      <small class="payment-note">演示版本仅展示预约流程，不会向外发送信息。</small>
    </div>
  </div>

  <div class="modal-backdrop" :class="{ hidden: !lab.modals.auth }" @click.self="lab.closeModal('auth')">
    <div class="modal auth-modal">
      <button class="modal-close" type="button" aria-label="关闭" @click="lab.closeModal('auth')">×</button>
      <div class="modal-brand"><span class="brand-mark"><i></i><i></i></span><b>元镜 AI 创作实验室</b></div>
      <div class="auth-progress register-only" :class="{ hidden: !lab.registerMode }">
        <span class="active">1 创建账户</span><i></i><span>{{ lab.roleCopy.progress }}</span>
      </div>
      <div class="auth-channel register-only" :class="{ hidden: !lab.registerMode }" aria-label="选择认证通道">
        <button type="button" :class="{ active: lab.authRole === 'student' }" @click="lab.setAuthRole('student')">
          <span>学生认证</span><small>在校学生创作权益</small>
        </button>
        <button type="button" :class="{ active: lab.authRole === 'teacher' }" @click="lab.setAuthRole('teacher')">
          <span>老师认证</span><small>教师指导点评权限</small>
        </button>
      </div>
      <h2>{{ lab.authTitle }}</h2>
      <p>{{ lab.authSubtitle }}</p>
      <form @submit.prevent="lab.submitAuth()">
        <label class="register-only" :class="{ hidden: !lab.registerMode }">
          姓名<input v-model="lab.authForm.name" :required="lab.registerMode" :disabled="!lab.registerMode" placeholder="请输入真实姓名" />
        </label>
        <label>手机号<input v-model="lab.authForm.phone" required type="tel" placeholder="请输入手机号" pattern="1[3-9]\d{9}" /></label>
        <label class="register-only" :class="{ hidden: !lab.registerMode }">
          验证码
          <div class="code-field">
            <input v-model="lab.authForm.code" :disabled="!lab.registerMode" placeholder="6 位验证码" />
            <button type="button" :disabled="lab.codeLeft > 0" @click="lab.sendCode()">{{ lab.codeText }}</button>
          </div>
        </label>
        <label>密码<input v-model="lab.authForm.password" required type="password" placeholder="请输入密码（至少 6 位）" minlength="6" /></label>
        <label class="agreement register-only" :class="{ hidden: !lab.registerMode }">
          <input type="checkbox" checked :disabled="!lab.registerMode" /> 我已阅读并同意《用户协议》和《隐私政策》
        </label>
        <button class="primary-button full submit-auth" type="submit">{{ lab.authSubmitText }}</button>
      </form>
      <div class="auth-switch">
        {{ lab.authSwitchLead }}
        <button type="button" @click="lab.setAuthMode(lab.authMode === 'register' ? 'login' : 'register')">{{ lab.authSwitchText }}</button>
      </div>
    </div>
  </div>

  <div class="modal-backdrop" :class="{ hidden: !lab.modals.verify }" @click.self="lab.closeModal('verify')">
    <div class="modal verification-modal">
      <button class="modal-close" type="button" aria-label="关闭" @click="lab.closeModal('verify')">×</button>
      <div class="modal-brand"><span class="brand-mark"><i></i><i></i></span><b>{{ lab.roleCopy.brandTitle }}</b></div>
      <div class="auth-progress"><span>1 创建账户</span><i></i><span class="active">{{ lab.roleCopy.progress }}</span></div>
      <h2>{{ lab.roleCopy.verificationTitle }}</h2>
      <p>{{ lab.roleCopy.verificationSubtitle }}</p>
      <form @submit.prevent="lab.submitVerification()">
        <label>学校名称<input v-model="lab.verifyForm.school" required placeholder="请输入学校全称" /></label>
        <div class="field-row">
          <label>{{ lab.roleCopy.idLabel }}<input v-model="lab.verifyForm.identityId" required :placeholder="lab.roleCopy.idPlaceholder" /></label>
          <label>{{ lab.roleCopy.majorLabel }}<input v-model="lab.verifyForm.department" required :placeholder="lab.roleCopy.majorPlaceholder" /></label>
        </div>
        <div class="field-row">
          <label>
            {{ lab.roleCopy.yearLabel }}
            <select v-model="lab.verifyForm.year" required>
              <option value="">请选择</option>
              <option v-for="year in lab.roleCopy.yearOptions" :key="year">{{ year }}</option>
            </select>
          </label>
          <label>
            认证方式
            <select v-model="lab.verifyForm.method">
              <option v-for="method in lab.roleCopy.methodOptions" :key="method">{{ method }}</option>
            </select>
          </label>
        </div>
        <label>{{ lab.roleCopy.materialLabel }}</label>
        <button class="student-card-upload" :class="{ uploaded: lab.materialUploaded }" type="button" @click="lab.materialUploaded = true">
          <span>＋</span>
          <b>{{ lab.uploadTitle }}</b>
          <small>{{ lab.uploadHint }}</small>
        </button>
        <label class="agreement">
          <input v-model="agreed" type="checkbox" required />
          <span>{{ lab.roleCopy.agreement }}</span>
        </label>
        <button class="primary-button full" type="submit">{{ lab.roleCopy.submitText }}</button>
      </form>
      <small class="payment-note">当前为演示认证流程，信息不会向外发送。</small>
    </div>
  </div>

  <div class="modal-backdrop" :class="{ hidden: !lab.modals.invite }" @click.self="lab.closeModal('invite')">
    <div class="modal invite-modal">
      <button class="modal-close" type="button" aria-label="关闭" @click="lab.closeModal('invite')">×</button>
      <div class="modal-brand"><span class="brand-mark"><i></i><i></i></span><b>线上协作邀请</b></div>
      <h2>{{ lab.inviteTitle }}</h2>
      <p>{{ lab.inviteSubtitle }}</p>
      <form @submit.prevent="lab.submitInvite()">
        <label>姓名<input v-model="lab.inviteForm.name" required placeholder="请输入对方姓名" /></label>
        <label>手机号或邮箱<input v-model="lab.inviteForm.contact" required placeholder="用于接收邀请链接" /></label>
        <label>
          作品权限
          <select v-model="lab.inviteForm.permission">
            <option>仅查看与点评</option>
            <option>可编辑与上传素材</option>
            <option>项目管理员</option>
          </select>
        </label>
        <label>邀请说明<textarea v-model="lab.inviteForm.message" placeholder="可以简单说明作品和希望获得的帮助"></textarea></label>
        <button class="primary-button full" type="submit">生成邀请链接</button>
      </form>
      <small class="payment-note">演示版本不会向外发送信息。</small>
    </div>
  </div>

  <div class="modal-backdrop" :class="{ hidden: !lab.modals.payment }" @click.self="lab.closeModal('payment')">
    <div class="modal payment-modal">
      <button class="modal-close" type="button" aria-label="关闭" @click="lab.closeModal('payment')">×</button>
      <div class="payment-head"><span>会员开通</span><small>演示订单</small></div>
      <h2>{{ lab.selectedPlan }}</h2>
      <p>会员权益按月生效，可随时取消续费。</p>
      <div class="order-line">
        <span>会员时长</span>
        <div>
          <button type="button" :class="{ active: lab.billingCycle === 'month' }" @click="lab.billingCycle = 'month'">连续包月</button>
          <button type="button" :class="{ active: lab.billingCycle === 'year' }" @click="lab.billingCycle = 'year'">12 个月</button>
        </div>
      </div>
      <div class="payment-method">
        <span>支付方式</span>
        <label :class="{ selected: lab.payMethod === 'wechat' }" @click="lab.payMethod = 'wechat'">
          <i class="wechat">微</i>微信支付 <input v-model="lab.payMethod" type="radio" value="wechat" />
        </label>
        <label :class="{ selected: lab.payMethod === 'alipay' }" @click="lab.payMethod = 'alipay'">
          <i class="alipay">支</i>支付宝 <input v-model="lab.payMethod" type="radio" value="alipay" />
        </label>
      </div>
      <div class="order-total"><span>应付金额</span><strong>{{ lab.paymentPriceText }}</strong></div>
      <button class="primary-button full" type="button" :disabled="lab.paying" @click="lab.confirmPayment()">
        {{ lab.paying ? "正在确认..." : "确认支付" }}
      </button>
      <small class="payment-note">当前为产品演示，不会产生真实扣款。</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

import type { LabSession } from "../useLabSession";

defineProps<{ lab: LabSession }>();
const agreed = ref(true);
const router = useRouter();

function goLogin() {
  router.push({ name: "login" });
}
</script>
