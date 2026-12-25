<script setup lang="ts">
/** Veri gelene kadar yerini tutan gri kutu */
withDefaults(defineProps<{ width?: string; height?: string }>(), { width: '100%', height: '14px' })
</script>

<template>
  <span class="skeleton" :style="{ width, height }" aria-hidden="true" />
</template>

<style scoped>
.skeleton {
  display: block;
  border-radius: 6px;
  background: #e9e9e9;
  animation: pulse 1.2s ease-in-out infinite alternate;
}

@keyframes pulse {
  to {
    opacity: 0.45;
  }
}
</style>
