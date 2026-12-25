<script setup lang="ts">
/** Kart görünümlü tekli seçim düğmesi (adres, kargo, filtre). */
const props = withDefaults(
  defineProps<{
    name: string
    value: string
    label: string
    description?: string
    extra?: string
    disabled?: boolean
  }>(),
  { description: '', extra: '', disabled: false },
)

const model = defineModel<string>({ required: true })
const checked = computed(() => model.value === props.value)
</script>

<template>
  <label class="radio" :class="{ checked, disabled }">
    <input
      v-model="model"
      type="radio"
      class="sr-only"
      :name="name"
      :value="value"
      :disabled="disabled"
    />
    <span class="dot" aria-hidden="true" />
    <span class="content">
      <span class="label">{{ label }}</span>
      <span v-if="description" class="description">{{ description }}</span>
    </span>
    <span v-if="extra" class="extra">{{ extra }}</span>
  </label>
</template>

<style scoped>
.radio {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}

.radio:hover:not(.disabled) {
  border-color: var(--primary);
}

.checked {
  border-color: var(--primary);
  background: var(--primary-soft);
}

.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dot {
  position: relative;
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 2px;
  border: 2px solid var(--muted);
  border-radius: 50%;
  background: var(--surface);
}

.checked .dot {
  border-color: var(--primary-dark);
}

.checked .dot::after {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--primary-dark);
}

.content {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.label {
  font-size: 14px;
  font-weight: 600;
}

.description {
  color: var(--muted);
  font-size: 13px;
}

.extra {
  flex: none;
  color: var(--primary-dark);
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

input:focus-visible + .dot {
  outline: 2px solid var(--primary-dark);
  outline-offset: 2px;
}
</style>
