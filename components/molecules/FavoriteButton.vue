<script setup lang="ts">
/** Kalp düğmesi; durumu dışarıdan alır, tıklanınca haber verir. */
defineProps<{ active: boolean; title: string }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <IconButton
    class="favorite"
    :class="{ active }"
    :label="`${title}, favori`"
    :aria-pressed="active"
    @click="$emit('toggle')"
  >
    <BaseIcon name="heart" :filled="active" />
  </IconButton>
</template>

<style scoped>
.favorite {
  color: var(--muted);
}

.favorite.active,
.favorite:hover {
  color: var(--primary);
}
</style>
