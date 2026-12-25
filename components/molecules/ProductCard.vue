<script setup lang="ts">
import type { Product } from '~/types'

const props = defineProps<{
  product: Product
  eager?: boolean
  /** Kalp dolu mu; listeyi bilen organism söyler */
  favorite?: boolean
}>()
defineEmits<{ toggleFavorite: []; quickView: [] }>()

const discount = computed(() => discountPercent(props.product.price, props.product.oldPrice))
const isMember = computed(() => props.product.seller.kind !== 'bireysel')
const tags = computed(() => [
  ...(props.product.brandSlug === OTHER_BRAND ? [] : [props.product.brandName]),
  props.product.subcategory.name,
  CONDITION_LABELS[props.product.condition],
])
</script>

<template>
  <article class="card" :class="{ member: isMember }">
    <div class="photo">
      <ProductImage :src="product.images[0] ?? ''" alt="" :eager="eager" />
      <div class="flags">
        <BaseBadge v-if="isMember" tone="plus">{{ SELLER_LABELS[product.seller.kind] }}</BaseBadge>
        <BaseBadge v-if="product.featured" tone="featured">
          <BaseIcon name="bolt" :size="11" filled /> Öne Çıkan
        </BaseBadge>
        <BaseBadge v-if="discount" tone="discount">%{{ discount }} indirim</BaseBadge>
      </div>
      <div class="card-actions">
        <FavoriteButton
          class="action-btn"
          :active="favorite"
          :title="product.title"
          @toggle="$emit('toggleFavorite')"
        />
        <IconButton
          class="action-btn preview-btn"
          :label="`${product.title}, hızlı önizleme`"
          @click="$emit('quickView')"
        >
          <BaseIcon name="eye" :size="16" />
        </IconButton>
      </div>
    </div>

    <!-- Güvence yoksa da yeri kalır, yan yana kartların başlıkları aynı hizada durur -->
    <p class="payment" :class="product.payment">
      <template v-if="product.payment">
        <BaseIcon :name="product.payment === 'guvenli' ? 'shield' : 'card'" :size="13" />
        {{ PAYMENT_LABELS[product.payment] }}
      </template>
    </p>

    <div class="card-body">
      <h3 class="name">
        <NuxtLink :to="`/urun/${product.slug}`">{{ product.title }}</NuxtLink>
      </h3>
      <p class="tags">
        <BaseBadge v-for="tag in tags" :key="tag" tone="plain">{{ tag }}</BaseBadge>
      </p>
      <p class="place">{{ product.district }}, {{ product.city }}</p>
      <div class="bottom">
        <PriceTag :price="product.price" :old-price="product.oldPrice" />
        <BaseBadge v-if="product.installments" tone="info">{{ product.installments }} Taksit</BaseBadge>
      </div>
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
  transition: box-shadow 0.18s, transform 0.18s;
}

/* Plus ve kurumsal kartlarda gerçek letgo'daki pastel çerçeve vurgusu */
.member {
  border-color: transparent;
  background:
    linear-gradient(var(--surface), var(--surface)) padding-box,
    var(--plus) border-box;
  box-shadow: inset 0 -2px 0 rgb(139 92 246 / 26%);
}

.card:hover {
  box-shadow: var(--shadow);
}

.card:focus-within {
  border-color: var(--primary);
}

.photo {
  position: relative;
  height: var(--card-photo);
  background: var(--field);
}

.flags {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: calc(100% - 54px);
}

.flags > * {
  padding: 2px 8px;
  font-size: 11px;
  box-shadow: 0 1px 3px rgb(0 0 0 / 12%);
}

/* Kartı kaplayan linkin üstünde durur, yoksa tıklama ilana gider */
.card-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  display: grid;
  gap: 6px;
}

.card-actions .action-btn {
  width: 34px;
  height: 34px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 16%);
}

.card-actions .preview-btn {
  color: var(--muted);
  opacity: 0;
  transition: opacity 0.15s, color 0.15s;
}

.card:hover .preview-btn,
.card:focus-within .preview-btn,
.preview-btn:focus-visible {
  opacity: 1;
}

.card-actions .preview-btn:hover {
  color: var(--primary-dark);
}

/* Dokunmatik cihazlarda hızlı önizleme düğmesi her zaman görünür */
@media (hover: none) {
  .card-actions .preview-btn {
    opacity: 1;
  }
}

.payment {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  overflow: hidden;
  padding-inline: 10px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}

.payment svg {
  flex: none;
}

.guvenli {
  background: var(--success-soft);
  color: var(--success);
}

.kartla {
  background: var(--cyan-soft);
  color: var(--cyan-text);
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  padding: 10px 12px 12px;
}

.name {
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Kartın tamamı tıklanır, ekran okuyucu tek link görür */
.name a::after {
  content: '';
  position: absolute;
  inset: 0;
}

/* Sığmayan etiket ikinci satıra düşer ve görünmez */
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  height: 22px;
  overflow: hidden;
}

.tags :deep(.badge) {
  padding: 2px 7px;
  font-size: 11px;
  font-weight: 500;
}

.place {
  overflow: hidden;
  margin-top: 2px;
  color: var(--muted);
  font-size: 12px;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: auto;
  padding-top: 4px;
}

.bottom :deep(.price) {
  color: var(--text);
  font-size: 17px;
  font-weight: 800;
}
</style>
