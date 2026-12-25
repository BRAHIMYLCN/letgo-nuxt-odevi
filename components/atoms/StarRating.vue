<script setup lang="ts">
const props = defineProps<{ value: number }>()
const label = computed(() => `5 üzerinden ${formatNumber(props.value)} puan`)
</script>

<template>
  <span class="stars" role="img" :aria-label="label" :style="{ '--fill': `${value * 20}%` }">
    ★★★★★
  </span>
</template>

<style scoped>
/* Yazının içi iki renkle boyanır: dolu kısım sarı, kalanı gri */
.stars {
  display: inline-block;
  background: linear-gradient(90deg, #f5a623 var(--fill), #dcdcdc var(--fill));
  background-clip: text;
  color: transparent;
  letter-spacing: 1px;
  line-height: 1;
}
</style>
