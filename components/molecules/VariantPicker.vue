<script setup lang="ts">
import type { ProductVariant } from '~/types'

/** Tek grubun seçenekleri, örneğin yalnız "Beden" */
defineProps<{ group: string; variants: ProductVariant[] }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <fieldset>
    <legend>{{ group }}</legend>
    <div class="options">
      <label v-for="variant in variants" :key="variant.id" :class="{ disabled: !variant.inStock }">
        <input
          v-model="model"
          type="radio"
          class="sr-only"
          :name="group"
          :value="variant.id"
          :disabled="!variant.inStock"
        />
        <span>
          {{ variant.label }}
          <small v-if="!variant.inStock">tükendi</small>
          <small v-else-if="variant.priceDiff">+{{ formatPrice(variant.priceDiff) }}</small>
        </span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
legend {
  margin-bottom: 8px;
  padding: 0;
  font-size: 14px;
  font-weight: 600;
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

label {
  position: relative;
  cursor: pointer;
}

label > span {
  display: grid;
  align-content: center;
  min-width: 52px;
  min-height: 42px;
  padding: 4px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-small);
  font-size: 14px;
  text-align: center;
}

small {
  color: var(--muted);
  font-size: 11px;
}

label:hover > span,
input:checked + span {
  border-color: var(--primary);
}

input:checked + span {
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 600;
}

input:focus-visible + span {
  outline: 2px solid var(--primary-dark);
  outline-offset: 2px;
}

.disabled {
  cursor: not-allowed;
}

.disabled > span {
  border-color: var(--line);
  background: var(--field);
  color: var(--muted);
}
</style>
