<script setup lang="ts">
/** Yazısı olmayan yuvarlak düğme; label ekran okuyucuya okunur. */
withDefaults(defineProps<{ label: string; type?: 'button' | 'submit' }>(), { type: 'button' })
</script>

<template>
  <button :type="type" class="icon-button" :aria-label="label">
    <slot />
  </button>
</template>

<style scoped>
.icon-button {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--surface);
  transition: background 0.15s;
}

.icon-button:hover {
  background: var(--primary-soft);
}
</style>
