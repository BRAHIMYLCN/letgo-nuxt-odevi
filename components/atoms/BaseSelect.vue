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
  padding: 0 38px 0 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  /* Tarayıcının oku yerine kendi kırmızı okumuz; renk --primary-dark ile aynı */
  background: var(--surface)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d11f37' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 9l7 7 7-7'/%3E%3C/svg%3E")
    no-repeat right 12px center / 13px;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  overflow: hidden;
  font-size: 14px;
  line-height: 38px;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

@media (max-width: 600px) {
  .select {
    padding: 0 34px 0 12px;
    font-size: 13px;
  }
}

.select::picker-icon {
  display: none;
}
</style>
