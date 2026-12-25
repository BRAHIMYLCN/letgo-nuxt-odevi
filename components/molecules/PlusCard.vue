<script setup lang="ts">
import type { Product } from '~/types'

/** Plus Platinum şeridindeki kare vitrin kartı: tam fotoğraf + koyu alt geçiş üzerinde avatar, satıcı adı ve renkli kıvılcım. */
defineProps<{ product: Product }>()
</script>

<template>
  <NuxtLink :to="`/urun/${product.slug}`" class="card">
    <ProductImage :src="product.images[0] ?? ''" alt="" eager />
    <span class="overlay">
      <UserAvatar :name="product.seller.name" :size="28" />
      <span class="meta">
        <span class="seller-line">
          <strong>{{ product.seller.name }}</strong>
          <span class="sparks" aria-hidden="true">
            <i class="s1" /><i class="s2" /><i class="s3" />
          </span>
        </span>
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
  padding: 32px 10px 10px;
  background: linear-gradient(180deg, transparent 0%, rgb(12 18 28 / 84%) 100%);
  color: #fff;
}

.meta {
  display: grid;
  flex: 1;
  min-width: 0;
}

.seller-line {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.seller-line strong,
.meta small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.seller-line strong {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
}

.sparks {
  display: inline-flex;
  flex: none;
  gap: 2px;
}

.sparks i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}

.s1 {
  background: #ff3f55;
}

.s2 {
  background: #ffc93c;
}

.s3 {
  background: #38bdf8;
}

.meta small {
  color: rgb(255 255 255 / 80%);
  font-size: 11px;
}

.overlay svg {
  flex: none;
}
</style>
