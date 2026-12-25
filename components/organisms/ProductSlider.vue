<script setup lang="ts">
import type { Product } from '~/types'

/** Yatay kayan ilan şeridi */
defineProps<{ title: string; products: Product[] }>()
const { has, toggle } = useFavorites()
</script>

<template>
  <ScrollRow v-if="products.length" :title="title" class="slider">
    <li v-for="product in products" :key="product.id">
      <ProductCard
        :product="product"
        :favorite="has(product.id)"
        @toggle-favorite="toggle(product.id)"
      />
    </li>
  </ScrollRow>
</template>

<style scoped>
.slider {
  --item-width: 250px;
  --card-photo: 180px;
}

@media (max-width: 600px) {
  .slider {
    --item-width: 170px;
    --card-photo: 130px;
  }
}
</style>
