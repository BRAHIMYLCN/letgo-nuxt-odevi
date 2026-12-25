<script setup lang="ts">
defineProps<{ label: string; count?: number }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="checkbox">
    <input v-model="model" type="checkbox" />
    <span>{{ label }}</span>
    <span v-if="count !== undefined" class="count">{{ count }}</span>
  </label>
</template>

<style scoped>
.checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 0;
  font-size: 14px;
  cursor: pointer;
}

.checkbox input {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--primary);
}

.count {
  margin-left: auto;
  color: var(--muted);
  font-size: 12px;
}
</style>
