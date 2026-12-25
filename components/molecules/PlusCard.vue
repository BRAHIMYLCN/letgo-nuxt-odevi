<script setup lang="ts">
import type { Product } from '~/types'

/** Plus şeridindeki kart: büyük fotoğraf, altında satıcı */
defineProps<{ product: Product }>()
</script>

<template>
  <NuxtLink :to="`/urun/${product.slug}`" class="card">
    <ProductImage :src="product.images[0] ?? ''" alt="" />
    <span class="seller">
      <UserAvatar :name="product.seller.name" :size="32" />
      <span class="text">
        <strong>{{ product.title }}</strong>
        <small>{{ product.seller.name }} · {{ formatPrice(product.price) }}</small>
      </span>
      <BaseIcon name="chevron-right" :size="16" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.card {
  position: relative;
  display: block;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--surface);
}

.card:hover {
  box-shadow: var(--shadow);
}

.seller {
  position: absolute;
  right: 8px;
  bottom: 8px;
  left: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px 7px 7px;
  border-radius: var(--radius-small);
  background: rgb(255 255 255 / 94%);
}

.text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.text > * {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text strong {
  font-size: 13px;
  font-weight: 600;
}

.text small {
  color: var(--muted);
}

.seller svg {
  flex: none;
}
</style>
