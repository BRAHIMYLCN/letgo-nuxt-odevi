<script setup lang="ts">
import type { IconName } from '~/types'

/** Boş ve hata durumları; düğme gerekiyorsa slot'a konur. */
withDefaults(defineProps<{ title: string; text?: string; icon?: IconName; level?: 1 | 2 }>(), {
  text: '',
  icon: 'search',
  level: 2,
})
</script>

<template>
  <div class="status" role="status">
    <span class="icon"><BaseIcon :name="icon" :size="26" /></span>
    <SectionTitle :level="level">{{ title }}</SectionTitle>
    <p v-if="text">{{ text }}</p>
    <slot />
  </div>
</template>

<style scoped>
.status {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 48px 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: center;
}

.icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.status p {
  max-width: 46ch;
  color: var(--muted);
}
</style>
