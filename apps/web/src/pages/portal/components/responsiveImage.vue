<template>
  <img :srcset="variants" :sizes="variants ? displaySizes : undefined" :width="dimensions?.w" :height="dimensions?.h" :src="src" :loading="loading" />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import imageSizes from '../data/responsiveImages.json';

const props = defineProps<{ src: string; loading?: 'eager' | 'lazy'; sizes?: string }>();
const dimensions = computed(() => (imageSizes as Record<string, { w: number; h: number; v: number[] }>)[props.src]);
const variants = computed(() => {
  const entry = dimensions.value;
  if (!entry) return undefined;
  const base = props.src.slice(0, -5);
  return [
    ...entry.v.map(width => `${encodeURI('/responsive' + base)}-w${width}.webp ${width}w`),
    `${encodeURI(props.src)} ${entry.w}w`,
  ].join(', ');
});
const displaySizes = computed(() => props.sizes || (
  props.loading === 'lazy'
    ? 'auto, (max-width: 700px) 100vw, 50vw'
    : '100vw'
));
</script>
