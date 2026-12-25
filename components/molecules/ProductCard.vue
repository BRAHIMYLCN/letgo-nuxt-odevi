<script setup lang="ts">
import type { Product } from '~/types'

const props = defineProps<{ product: Product; eager?: boolean }>()
const discount = computed(() => discountPercent(props.product.price, props.product.oldPrice))
</script>

<template>
  <article class="card">
    <div class="photo">
      <ProductImage :src="product.images[0] ?? ''" alt="" :eager="eager" />
      <div class="badges">
        <BaseBadge v-if="product.featured">Öne çıkan</BaseBadge>
        <BaseBadge v-if="discount" tone="discount">%{{ discount }} indirim</BaseBadge>
      </div>
    </div>
    <div class="info">
      <PriceTag :price="product.price" :old-price="product.oldPrice" />
      <h3 class="name">
        <NuxtLink :to="`/urun/${product.slug}`">{{ product.title }}</NuxtLink>
      </h3>
      <p class="meta">
        <span>{{ product.city }}</span>
        <span>{{ formatDate(product.createdAt) }}</span>
      </p>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  transition:
    box-shadow 0.2s,
    transform 0.2s;
}

.card:hover {
  box-shadow: var(--shadow);
  transform: translateY(-2px);
}

.card:focus-within {
  border-color: var(--primary);
}

.photo {
  aspect-ratio: 4 / 3;
  min-height: 0; /* kutu, resmin kendi oranına uzamasın */
  background: var(--field);
}

.badges {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px 12px;
}

.name {
  display: -webkit-box;
  overflow: hidden;
  font-size: 13px;
  font-weight: 400;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* Kartın tamamı tıklanır, ekran okuyucu tek link görür */
.name a::after {
  content: '';
  position: absolute;
  inset: 0;
}

.meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  color: var(--muted);
  font-size: 12px;
}
</style>
