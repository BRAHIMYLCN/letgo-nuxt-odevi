<script setup lang="ts">
import type { FilterChip } from '~/types'

defineProps<{ chips: FilterChip[] }>()
defineEmits<{ remove: [chip: FilterChip]; clear: [] }>()
</script>

<template>
  <ul v-if="chips.length" class="chips" aria-label="Seçili filtreler">
    <li v-for="chip in chips" :key="chip.field + chip.value">
      <button type="button" :aria-label="`${chip.label} filtresini kaldır`" @click="$emit('remove', chip)">
        {{ chip.label }}
        <BaseIcon name="close" :size="14" />
      </button>
    </li>
    <li><button type="button" class="clear" @click="$emit('clear')">Temizle</button></li>
  </ul>
</template>

<style scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 12px;
  border: 0;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-size: 13px;
  font-weight: 500;
}

.clear {
  background: none;
  text-decoration: underline;
}
</style>
