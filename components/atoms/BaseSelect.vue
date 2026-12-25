<script setup lang="ts">
import type { SelectOption } from '~/types'

defineProps<{ label: string; options: SelectOption[] }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <select v-model="model" class="select" :aria-label="label">
    <option v-for="option in options" :key="option.value" :value="option.value">
      {{ option.label }}
    </option>
  </select>
</template>

<style scoped>
.select {
  height: 40px;
  max-width: 100%;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  font-size: 14px;
  cursor: pointer;
}
</style>
