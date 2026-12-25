<script setup lang="ts">
import type { Category } from '~/types'

defineProps<{ category: Category }>()
</script>

<template>
  <NuxtLink :to="`/kategori/${category.slug}`" class="tile">
    <span class="photo" :style="{ background: category.color }">
      <ProductImage :src="category.image" alt="" />
    </span>
    {{ category.name }}
  </NuxtLink>
</template>

<style scoped>
.tile {
  display: grid;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}

.tile:hover {
  color: var(--primary-dark);
}

.photo {
  height: 80px;
  overflow: hidden;
  border-radius: var(--radius);
}

.photo :deep(.image) {
  transition: transform 0.2s;
}

.tile:hover .photo :deep(.image) {
  transform: scale(1.05);
}
</style>
