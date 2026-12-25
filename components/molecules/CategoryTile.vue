<script setup lang="ts">
import type { Category } from '~/types'

defineProps<{ category: Category }>()
</script>

<template>
  <NuxtLink :to="`/kategori/${category.slug}`" class="tile">
    <span class="photo" :style="{ '--cat-tint': category.color }">
      <ProductImage :src="category.image" alt="" />
    </span>
    <span class="label">{{ category.name }}</span>
  </NuxtLink>
</template>

<style scoped>
.tile {
  display: grid;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  text-align: left;
}

.tile:hover .label {
  color: var(--primary-dark);
}

/* Gerçek letgo Trend Kategoriler dilinde tek tip 2:1 mercan-kırmızı çerçeveli kart */
.photo {
  position: relative;
  display: block;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  padding: 5px;
  border-radius: var(--radius);
  background: linear-gradient(135deg, #c61a31 0%, #921225 100%);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 14%);
}

.photo :deep(.image) {
  border-radius: 7px;
  background: var(--surface);
  transition: transform 0.2s;
}

.tile:hover .photo :deep(.image) {
  transform: scale(1.04);
}

.label {
  overflow: hidden;
  color: var(--text);
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
