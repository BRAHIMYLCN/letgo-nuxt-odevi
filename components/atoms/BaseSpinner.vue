<script setup lang="ts">
/** Kısa işlemlerde dönen yükleme göstergesi. */
withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    label?: string
  }>(),
  { size: 'md', label: 'Yükleniyor' },
)
</script>

<template>
  <span class="spinner" :class="size" role="status" :aria-label="label">
    <span class="ring" aria-hidden="true" />
  </span>
</template>

<style scoped>
.spinner {
  display: inline-grid;
  place-items: center;
}

.ring {
  display: block;
  border-radius: 50%;
  border-style: solid;
  border-color: var(--line);
  border-top-color: var(--primary);
  animation: spin 0.7s linear infinite;
}

.sm .ring {
  width: 16px;
  height: 16px;
  border-width: 2px;
}

.md .ring {
  width: 24px;
  height: 24px;
  border-width: 3px;
}

.lg .ring {
  width: 36px;
  height: 36px;
  border-width: 3px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
