<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'soft' | 'outline'
    /** Verilirse düğme yerine link çizilir */
    to?: RouteLocationRaw
    type?: 'button' | 'submit'
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', to: undefined, type: 'button' },
)
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="button" :class="[variant, { block }]">
    <slot />
  </NuxtLink>
  <button v-else :type="type" :disabled="disabled" class="button" :class="[variant, { block }]">
    <slot />
  </button>
</template>

<style scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  padding: 0 20px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-weight: 700;
  white-space: nowrap;
  transition: filter 0.15s;
}

.button:hover:not(:disabled) {
  filter: brightness(0.95);
}

.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.primary {
  background: var(--primary-btn);
  color: #fff;
}

.soft {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.outline {
  background: var(--surface);
  border-color: var(--line);
}

.block {
  width: 100%;
}
</style>
