<script setup lang="ts">
import type { Product } from '~/types'

/** Plus Platinum şeridindeki kare vitrin kartı: tam fotoğraf + altta koyu gradient üzerinde satıcı */
defineProps<{ product: Product }>()
</script>

<template>
  <NuxtLink :to="`/urun/${product.slug}`" class="card">
    <ProductImage :src="product.images[0] ?? ''" alt="" />
    <span class="overlay">
      <UserAvatar :name="product.seller.name" :size="28" />
      <span class="meta">
        <strong>{{ product.seller.name }}</strong>
        <small>{{ product.title }} · {{ formatPrice(product.price) }}</small>
      </span>
      <BaseIcon name="chevron-right" :size="15" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.card {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--surface);
  transition: transform 0.18s, box-shadow 0.18s;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.overlay {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 28px 10px 10px;
  background: linear-gradient(180deg, transparent 0%, rgb(14 18 28 / 82%) 100%);
  color: #fff;
}

.meta {
  display: grid;
  flex: 1;
  min-width: 0;
}

.meta > * {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta strong {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
}

.meta small {
  color: rgb(255 255 255 / 82%);
  font-size: 11.5px;
}

.overlay svg {
  flex: none;
}
</style>
