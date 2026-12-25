<template>
  <main class="inner-main membership-main wave-surface">
    <siteWaveDecoration page />
    <section class="membership-page">
      <div class="membership-plans" role="radiogroup" aria-label="会员套餐">
        <article
          v-for="plan in MEMBERSHIP_PLANS"
          :key="plan.id"
          :class="['membership-card', { 'is-selected': selected === plan.id }]"
          @click="pickPlan(plan.id)"
        >
          <div class="card-top">
            <label class="plan-selector">
              <input
                type="radio"
                name="membership-plan"
                :value="plan.id"
                :checked="selected === plan.id"
                @change="pickPlan(plan.id)"
              />
              <span class="plan-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                  <path :d="planIcons[plan.id]" />
                </svg>
              </span>
              <span class="plan-name">{{ plan.name }}</span>
            </label>
          </div>

          <div class="plan-price">
            <strong>{{ plan.price }}</strong><span>/ 月</span>
          </div>
          <div class="plan-allowance">
            <template v-if="plan.meta">
              <b>{{ plan.meta }}</b>
              <span>{{ plan.metaSub }}</span>
            </template>
            <template v-else>
              <b>轻量体验</b>
              <span>体验基础创作权益</span>
            </template>
          </div>
          <button
            type="button"
            class="plan-action"
            @click.stop="handlePlanAction(plan.id)"
          >
            {{ plan.action }}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>

          <div class="benefits">
            <h2>套餐权益</h2>
            <ul>
              <li v-for="item in plan.items" :key="item">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="m5 10 3.2 3.2L15 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </article>
      </div>
      <p class="membership-note">以上套餐为展示配置，实际开通与续费规则以平台最终确认信息为准。</p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import siteWaveDecoration from './components/siteWaveDecoration.vue';
import { MEMBERSHIP_PLANS } from './data/portalData';
import type { PortalRouteName } from './portalTypes';

const props = defineProps<{
  onNavigate: (name: PortalRouteName, params?: Record<string, string>, query?: Record<string, string>) => void;
  onAction: (action: string, planKey?: string) => void;
}>();

const savedPlan = localStorage.getItem('yuanjing-selected-plan');
const selected = ref(MEMBERSHIP_PLANS.some((plan) => plan.id === savedPlan) ? savedPlan! : 'pro');

const pickPlan = (id: string) => {
  selected.value = id;
  localStorage.setItem('yuanjing-selected-plan', id);
};

// Keep the existing action contract for the account and purchase integration.
const handlePlanAction = (id: string) => {
  pickPlan(id);
  if (id === 'trial') {
    props.onAction('register');
  } else {
    props.onAction('buy', id);
  }
};

const planIcons: Record<string, string> = {
  trial: 'M12 3 4 7v5c0 4.5 3.3 7.4 8 9 4.7-1.6 8-4.5 8-9V7l-8-4Z M9 12l2 2 4-4',
  standard: 'M13 2 5 13h6l-1 9 9-13h-6l1-7Z',
  advanced: 'm12 3 9 5-9 5-9-5 9-5Z M3 12l9 5 9-5 M3 16l9 5 9-5',
  pro: 'm3 8 5 4 4-7 4 7 5-4-2 11H5L3 8Z M6 22h12',
};
</script>

<style scoped>
.membership-main {
  background:
    var(--portal-atmosphere),
    radial-gradient(ellipse at 78% 4%, #dceff3 0%, transparent 46%),
    radial-gradient(ellipse at 18% 28%, #e2f1ee 0%, transparent 48%),
    #f2f6f7;
  background-size: 100% 100%;
  background-position: 0 0;
  background-attachment: fixed;
}
.membership-page {
  max-width: 1480px;
  margin: 0 auto;
  padding: clamp(40px, 4.2vw, 72px) clamp(20px, 4.5vw, 72px) 72px;
  color: #202d38;
  background: transparent !important;
}
.membership-plans {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(12px, 1.4vw, 22px);
  align-items: stretch;
}
.membership-card {
  min-width: 0;
  padding: clamp(18px, 1.65vw, 27px);
  border: 1px solid #cddfe2;
  border-radius: 22px;
  background: #f8fafaf2;
  box-shadow: 0 12px 30px #244e5810;
  cursor: pointer;
  transition: border-color .2s, box-shadow .2s, background .2s;
}
.membership-card:hover { border-color: #70c5c1; }
.membership-card.is-selected {
  border-color: #24aaa5;
  background: #f5fbfa;
  box-shadow: 0 0 0 1px #24aaa52b, 0 16px 36px #258f961c;
}
.card-top, .plan-selector {
  display: flex;
  align-items: center;
}
.card-top { justify-content: space-between; gap: 6px; }
.plan-selector { position: relative; gap: 10px; cursor: pointer; }
.plan-selector input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}
.plan-selector:focus-within .plan-icon {
  outline: 2px solid #087f83;
  outline-offset: 3px;
}
.plan-icon {
  display: grid;
  place-items: center;
  flex: 0 0 40px;
  height: 40px;
  border: 1px solid #c2e4df;
  border-radius: 13px;
  background: #e1f2ee;
  color: #087f83;
}
.plan-icon svg { width: 23px; height: 23px; }
.plan-name { font-size: clamp(19px, 1.5vw, 24px); font-weight: 750; white-space: nowrap; }
.is-selected .plan-icon { background: linear-gradient(135deg, #079fc7, #38ad86); color: white; border-color: transparent; }
.plan-price { display: flex; align-items: baseline; gap: 5px; margin-top: 20px; }
.plan-price strong { font-size: clamp(32px, 3vw, 46px); line-height: 1.15; letter-spacing: -.05em; font-weight: 750; }
.plan-price span { color: #647681; font-size: 14px; }
.plan-allowance {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  min-height: 76px;
  margin: 18px 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #e9f3f1;
}
.plan-allowance b { color: #087e7e; font-size: 16px; }
.plan-allowance span { color: #576f78; font-size: 12px; line-height: 1.5; }
.plan-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 44px;
  border: 1px solid #91ccc7;
  border-radius: 12px;
  background: transparent;
  color: #087d7a;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background .2s, color .2s;
}
.plan-action svg { width: 17px; height: 17px; }
.is-selected .plan-action, .plan-action:hover {
  border-color: transparent;
  background: linear-gradient(110deg, #079fc7, #38ad86);
  color: white;
}
.plan-action:focus-visible { outline: 2px solid #087f83; outline-offset: 3px; }
.benefits { margin-top: 22px; padding-top: 18px; border-top: 1px solid #d7e5e6; }
.benefits h2 { margin: 0 0 13px; font-size: 15px; font-weight: 750; }
.benefits ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.benefits li { display: flex; align-items: flex-start; gap: 8px; color: #415765; font-size: 14px; line-height: 1.5; }
.benefits li svg { flex: 0 0 18px; height: 18px; margin-top: 1px; color: #159b91; }
.membership-note { margin: 26px 0 0; color: #637681; font-size: 13px; line-height: 1.6; }
@media (max-width: 1080px) {
  .membership-plans { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .membership-page { padding-top: 32px; padding-bottom: 40px; }
  .membership-plans { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .membership-card, .plan-action { transition: none; }
}
</style>
