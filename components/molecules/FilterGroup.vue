<script setup lang="ts">
import type { FacetOption } from '~/types'

/** Birden çok seçim yapılabilen filtre: marka, durum */
defineProps<{ title: string; options: FacetOption[] }>()
const model = defineModel<string[]>({ required: true })

function toggle(value: string, checked: boolean) {
  model.value = checked ? [...model.value, value] : model.value.filter((v) => v !== value)
}
</script>

<template>
  <fieldset>
    <legend>{{ title }}</legend>
    <div class="options">
      <BaseCheckbox
        v-for="option in options"
        :key="option.value"
        :label="option.label"
        :count="option.count"
        :model-value="model.includes(option.value)"
        @update:model-value="toggle(option.value, $event)"
      />
    </div>
  </fieldset>
</template>

<style scoped>
legend {
  margin-bottom: 6px;
  padding: 0;
  font-weight: 600;
}

.options {
  max-height: 214px;
  overflow-y: auto;
  padding-right: 6px;
}
</style>
