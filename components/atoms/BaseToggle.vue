<script setup lang="ts">
/** Açık/kapalı anahtar düğmesi (filtreler ve ayarlar için). */
withDefaults(defineProps<{ label: string; disabled?: boolean }>(), { disabled: false })
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="toggle" :class="{ disabled }">
    <input
      v-model="model"
      type="checkbox"
      role="switch"
      class="sr-only"
      :aria-label="label"
      :disabled="disabled"
    />
    <span class="label">{{ label }}</span>
    <span class="track" aria-hidden="true">
      <span class="thumb" />
    </span>
  </label>
</template>

<style scoped>
.toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 32px;
  font-size: 14px;
  cursor: pointer;
  user-select: none;
}

.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.track {
  position: relative;
  flex: none;
  width: 40px;
  height: 22px;
  border-radius: 999px;
  background: var(--line);
  transition: background 0.18s;
}

.thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--surface);
  box-shadow: 0 1px 3px rgb(0 0 0 / 20%);
  transition: transform 0.18s;
}

input:checked ~ .track {
  background: var(--primary);
}

input:checked ~ .track .thumb {
  transform: translateX(18px);
}

input:focus-visible ~ .track {
  outline: 2px solid var(--primary-dark);
  outline-offset: 2px;
}
</style>
