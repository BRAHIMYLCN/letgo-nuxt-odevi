<script setup lang="ts">
withDefaults(defineProps<{ level?: 1 | 2 | 3 }>(), { level: 2 })
</script>

<template>
  <component :is="`h${level}`" class="title" :class="`level-${level}`"><slot /></component>
</template>

<style scoped>
.title {
  font-weight: 700;
  line-height: 1.25;
}

.level-1 {
  font-size: 24px;
}

.level-2 {
  font-size: 18px;
}

.level-3 {
  font-size: 15px;
}
</style>
