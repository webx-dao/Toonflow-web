<template>
  <main class="inner-main">
    <section class="page-section pricing membership-page">
      <div class="section-heading">
        <div class="eyebrow"><span></span> MEMBERSHIP</div>
        <h2>订阅元镜视界，解锁更多能力</h2>
        <p>选择合适你的套餐，或直接购买积分</p>
      </div>
      <div class="pricing-grid membership-plans">
        <article
          v-for="plan in plans"
          :key="plan.id"
          class="price-card"
          :class="[plan.cardClass, { 'selected-plan': selected === plan.id, featured: selected === plan.id, 'offline-featured': selected === plan.id }]"
          tabindex="0"
          @click="select(plan.id)"
          @keydown.enter.prevent="select(plan.id)"
          @keydown.space.prevent="select(plan.id)"
        >
          <div class="popular plan-status" :class="[plan.badgeClass, { hidden: !(selected === plan.id || plan.badge) }]">
            {{ selected === plan.id ? "当前选中" : plan.badge }}
          </div>
          <h3>{{ plan.name }}</h3>
          <p>{{ plan.intro }}</p>
          <div class="price"><b>{{ plan.price }}</b><span>/ 月</span></div>
          <div class="plan-meta" :class="{ 'plan-meta-empty': !plan.meta }" :aria-hidden="!plan.meta">
            <template v-if="plan.meta"><b>{{ plan.meta }}</b><span>{{ plan.metaSub }}</span></template>
          </div>
          <router-link :class="plan.buttonClass" :to="plan.to">{{ plan.action }}</router-link>
          <ul>
            <li v-for="item in plan.items" :key="item">{{ item }}</li>
          </ul>
        </article>
      </div>
      <p class="pricing-note">以上套餐为展示配置，实际开通与续费规则以平台最终确认信息为准。</p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from "vue";

defineOptions({ name: "PortalPricing" });

const plans = [
  {
    id: "trial",
    name: "体验版",
    intro: "适合轻量试用与每日登录领取积分。",
    price: "¥0",
    meta: "",
    metaSub: "",
    action: "免费体验",
    buttonClass: "outline-button full",
    cardClass: "trial-plan",
    badgeClass: "",
    badge: "",
    to: { name: "login" },
    items: ["云端存储空间 1GB", "登录每日赠送 20 积分，每日零点清零"],
  },
  {
    id: "standard",
    name: "标准版",
    intro: "¥39 元/月，次月续费 ¥66，可随时取消。",
    price: "¥39",
    meta: "700 积分/月",
    metaSub: "最多生成 6000 张图片 | 300 个视频",
    action: "开通标准版",
    buttonClass: "dark-button full",
    cardClass: "online-plan",
    badgeClass: "online-popular",
    badge: "入门推荐",
    to: { name: "portal", query: { plan: "standard" } },
    items: ["3 个并发任务", "云端存储空间 5GB", "去除品牌水印，商用无忧", "会员专享无限次加速", "登录每日赠送 20 积分", "校园专属 API 通道", "实验室导师专业作品指导", "每月数字创作分享会"],
  },
  {
    id: "advanced",
    name: "进阶版",
    intro: "¥169/月，次月续费 ¥199，可随时取消。",
    price: "¥169",
    meta: "4600 积分/月",
    metaSub: "最多生成 18400 张图片 | 920 个视频",
    action: "开通进阶版",
    buttonClass: "dark-button full",
    cardClass: "",
    badgeClass: "",
    badge: "",
    to: { name: "portal", query: { plan: "advanced" } },
    items: ["5 个并发任务", "云端存储空间 10GB", "去除品牌水印，商用无忧", "会员专享无限次加速", "登录每日赠送 20 积分", "校园专属 API 通道", "实验室导师专业作品指导", "AIGC 证书认证折扣", "每月数字创作分享会", "线下商单对接优先对接权"],
  },
  {
    id: "pro",
    name: "高级版",
    intro: "¥599/月，次月续费 ¥669，可随时取消。",
    price: "¥599",
    meta: "16300 积分/月",
    metaSub: "最多生成 65200 张图片 | 3260 个视频",
    action: "开通高级版",
    buttonClass: "primary-button full",
    cardClass: "",
    badgeClass: "",
    badge: "",
    to: { name: "portal", query: { plan: "pro" } },
    items: ["10 个并发任务", "云端存储空间 30GB", "去除品牌水印，商用无忧", "会员专享无限次加速", "登录每日赠送 20 积分", "校园专属 API 通道", "实验室导师专业作品指导", "AIGC 证书认证折扣", "商业项目专项转化扶持", "每月数字创作分享会", "线下商单对接优先对接权", "校企就业直通通道"],
  },
];

const selected = ref(localStorage.getItem("yuanjing-selected-plan") || "pro");

function select(id: string) {
  selected.value = id;
  localStorage.setItem("yuanjing-selected-plan", id);
}
</script>
