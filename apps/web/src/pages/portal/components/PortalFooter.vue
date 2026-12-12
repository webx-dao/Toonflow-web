<template>
  <footer class="ref-footer" :class="{ 'site-footer-unified': unified }">
    <div class="ref-footer-inner">
      <router-link class="ref-footer-logo" :to="{ name: 'portal' }" aria-label="元镜视界首页">
        <img loading="lazy" decoding="async" :src="portalAsset('yuanjing-logo.png')" alt="元镜视界" />
      </router-link>
      <nav>
        <b>产品</b>
        <router-link :to="{ name: 'portal-pricing' }">体验中心</router-link>
        <router-link :to="{ name: 'portal-works' }">更新日志</router-link>
      </nav>
      <nav>
        <b>帮助</b>
        <router-link :to="{ name: 'portal-contact' }">帮助中心</router-link>
        <router-link :to="{ name: 'portal-contact' }">隐私政策</router-link>
        <router-link :to="{ name: 'portal-contact' }">用户协议</router-link>
      </nav>
      <nav>
        <b>关于</b>
        <a href="https://metamirror.me/" target="_blank" rel="noopener noreferrer">关于我们</a>
        <router-link :to="{ name: 'portal-contact' }">联系我们</router-link>
      </nav>
      <img class="ref-qr" loading="lazy" decoding="async" :src="portalAsset('footer-qr.jpg?v=20260702-1618')" alt="元镜视界二维码" />
    </div>
  </footer>
</template>

<script setup lang="ts">
import { portalAsset } from "../asset";

defineProps<{ unified?: boolean }>();
</script>
