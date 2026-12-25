<script setup lang="ts">
withDefaults(
  defineProps<{ price: number; oldPrice?: number | null; size?: 'normal' | 'large' }>(),
  { oldPrice: null, size: 'normal' },
)
</script>

<template>
  <p class="price" :class="size">
    <span>{{ formatPrice(price) }}</span>
    <s v-if="oldPrice"><span class="sr-only">Eski fiyatı </span>{{ formatPrice(oldPrice) }}</s>
  </p>
</template>

<style scoped>
.price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 8px;
  font-size: 16px;
  font-weight: 700;
}

.price s {
  color: var(--muted);
  font-size: 0.75em;
  font-weight: 400;
}

.large {
  color: var(--text);
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.4px;
}
</style>
