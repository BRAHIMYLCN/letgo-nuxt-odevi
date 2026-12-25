<script setup lang="ts">
import type { Category } from '~/types'

defineProps<{ category: Category }>()
</script>

<template>
  <NuxtLink
    :to="`/kategori/${category.slug}`"
    class="tile"
    :style="{ background: category.color }"
  >
    <span>
      <strong>{{ category.name }}</strong>
      <small>{{ category.productCount }} ilan</small>
    </span>
    <span class="photo"><ProductImage :src="category.image" alt="" /></span>
  </NuxtLink>
</template>

<style scoped>
.tile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 76px;
  padding: 10px 10px 10px 14px;
  border-radius: var(--radius);
  font-size: 13px;
  transition: transform 0.2s;
}

.tile:hover {
  transform: translateY(-2px);
}

.tile strong,
.tile small {
  display: block;
}

.tile strong {
  font-weight: 600;
  line-height: 1.3;
}

.photo {
  width: 56px;
  height: 56px;
  flex: none;
  overflow: hidden;
  border-radius: 50%;
  background: var(--surface);
}
</style>
