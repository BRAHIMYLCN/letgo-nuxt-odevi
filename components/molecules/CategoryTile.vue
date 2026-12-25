<script setup lang="ts">
import type { Category } from '~/types'

defineProps<{ category: Category }>()
</script>

<template>
  <NuxtLink :to="`/kategori/${category.slug}`" class="tile">
    <span class="photo">
      <ProductImage :src="category.image" alt="" eager />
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

/* Gerçek letgo Trend Kategoriler: tam alan derin kırmızı stüdyo kartı, iç çerçeve yok */
.photo {
  position: relative;
  display: block;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--radius);
  background: linear-gradient(135deg, #b81622 0%, #7a0c15 100%);
  box-shadow: 0 2px 8px rgb(122 12 21 / 16%);
}

.photo :deep(.image) {
  transition: transform 0.22s;
}

.tile:hover .photo :deep(.image) {
  transform: scale(1.05);
}

.label {
  overflow: hidden;
  color: var(--muted);
  font-weight: 600;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
