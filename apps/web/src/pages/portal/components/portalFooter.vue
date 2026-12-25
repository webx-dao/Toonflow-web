<template>
  <footer :class="['ref-footer', { 'site-footer-unified': unified }]">
    <div class="ref-footer-inner">
      <div class="ref-footer-logo">
        <img
          loading="lazy"
          decoding="async"
          :src="portalAsset('yuanjing-logo.png')"
          alt="元镜视界"
        />
      </div>

      <div class="footer-text-group">
        <b>产品</b>
        <span>体验中心</span>
        <span>更新日志</span>
      </div>
      <div class="footer-text-group">
        <b>帮助</b>
        <span>帮助中心</span>
        <span>隐私政策</span>
        <span>用户协议</span>
      </div>
      <div class="footer-text-group">
        <b>关于</b>
        <span>关于我们</span>
        <span>联系我们</span>
      </div>

      <img
        class="ref-qr"
        loading="lazy"
        decoding="async"
        :src="portalAsset('footer-qr.jpg')"
        alt="元镜视界二维码"
      />
    </div>
  </footer>
</template>

<script setup lang="ts">
import type { PortalRouteName } from '../portalTypes';
import { portalAsset } from '../data/portalData';

withDefaults(
  defineProps<{
    unified?: boolean;
    onNavigate: (name: PortalRouteName) => void;
  }>(),
  { unified: false }
);
</script>

<style scoped>
.ref-footer .ref-footer-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, .62fr)) auto;
  align-items: start;
  gap: clamp(20px, 3vw, 44px);
  min-height: 220px;
  padding: 48px clamp(24px, 6vw, 88px);
}
.footer-text-group { display: grid; gap: 10px; color: #fff; }
.footer-text-group b { font-size: 16px; font-weight: 700; }
.footer-text-group span { font-size: 14px; line-height: 1.5; }
.ref-footer .ref-qr { justify-self: end; }
@media (max-width: 900px) {
  .ref-footer .ref-footer-inner { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .ref-footer .ref-footer-inner { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 28px 20px; }
}
</style>
