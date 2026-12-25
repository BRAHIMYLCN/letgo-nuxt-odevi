<script setup lang="ts">
/** Adet artırma ve azaltma kontrolü; stok üst sınırına uyar. */
const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    disabled?: boolean
    compact?: boolean
    label?: string
  }>(),
  { min: 1, max: 99, disabled: false, compact: false, label: 'Adet' },
)

const model = defineModel<number>({ required: true })

function decrement() {
  if (!props.disabled && model.value > props.min) model.value--
}

function increment() {
  if (!props.disabled && model.value < props.max) model.value++
}
</script>

<template>
  <div class="selector" :class="{ compact }" role="group" :aria-label="`${label} adedi`">
    <button
      type="button"
      class="step"
      :disabled="disabled || model <= min"
      :aria-label="`${label} adedini azalt`"
      @click="decrement"
    >
      <BaseIcon name="minus" :size="compact ? 14 : 16" />
    </button>
    <span class="value" aria-live="polite">{{ model }}</span>
    <button
      type="button"
      class="step"
      :disabled="disabled || model >= max"
      :aria-label="`${label} adedini artır`"
      :title="model >= max ? `En fazla ${max} adet` : undefined"
      @click="increment"
    >
      <BaseIcon name="plus" :size="compact ? 14 : 16" />
    </button>
  </div>
</template>

<style scoped>
.selector {
  display: inline-flex;
  align-items: center;
  height: 36px;
  border: 1px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--surface);
  overflow: hidden;
}

.compact {
  height: 32px;
}

.step {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  transition: background 0.15s;
}

.compact .step {
  width: 28px;
}

.step:hover:not(:disabled) {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.step:disabled {
  color: var(--muted);
  opacity: 0.45;
  cursor: not-allowed;
}

.value {
  min-width: 30px;
  padding-inline: 4px;
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.compact .value {
  min-width: 24px;
  font-size: 13px;
}
</style>
