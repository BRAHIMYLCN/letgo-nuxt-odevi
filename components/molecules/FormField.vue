<script setup lang="ts">
/** Etiket, alan ve doğrulama hata satırını tek blokta toplar. */
withDefaults(
  defineProps<{
    label: string
    forId?: string
    error?: string
    hint?: string
    required?: boolean
  }>(),
  { forId: undefined, error: '', hint: '', required: false },
)
</script>

<template>
  <div class="field" :class="{ invalid: Boolean(error) }">
    <label :for="forId" class="label">
      {{ label }}<span v-if="required" class="required" aria-hidden="true"> *</span>
    </label>
    <slot />
    <p v-if="error" class="error" role="alert">
      <BaseIcon name="alert" :size="14" />
      <span>{{ error }}</span>
    </p>
    <p v-else-if="hint" class="hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.field {
  display: grid;
  gap: 6px;
}

.label {
  font-size: 14px;
  font-weight: 600;
}

.required {
  color: var(--primary-dark);
}

.error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--primary-dark);
  font-size: 13px;
}

.hint {
  color: var(--muted);
  font-size: 13px;
}

.invalid :deep(input),
.invalid :deep(select),
.invalid :deep(textarea) {
  border-color: var(--primary-dark);
}
</style>
