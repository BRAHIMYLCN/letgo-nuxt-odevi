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
  <article class="card" :class="{ member: isMember, 'no-payment': !product.payment }">
    <div class="photo">
      <ProductImage :src="product.images[0] ?? ''" alt="" :eager="eager" />
      <div class="flags">
        <BaseBadge v-if="isMember" tone="plus" class="flush-flag">
          <span class="spark-dot" aria-hidden="true" />
          {{ SELLER_LABELS[product.seller.kind] }}
        </BaseBadge>
        <BaseBadge v-if="product.featured" tone="featured" class="flush-flag">
          <BaseIcon name="bolt" :size="11" filled /> Öne Çıkan
        </BaseBadge>
        <BaseBadge v-if="discount" tone="discount" class="flush-flag">%{{ discount }} indirim</BaseBadge>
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

    <!-- Ödeme şeridi yoksa fotoğraf onun yüksekliğini alır, yan yana kart başlıkları aynı hizada kalır -->
    <p v-if="product.payment" class="payment" :class="product.payment">
      <BaseIcon :name="product.payment === 'guvenli' ? 'shield' : 'card'" :size="13" />
      <span>{{ PAYMENT_LABELS[product.payment] }}</span>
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
  width: 100%;
  height: 100%;
  overflow: hidden;
  container-type: inline-size;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  transition: box-shadow 0.18s, transform 0.18s;
}

/* Gerçek letgo Plus/Kurumsal kartlarındaki belirgin gökyüzü-lila kenarlık */
.member {
  border: 1.5px solid transparent;
  background:
    linear-gradient(var(--surface), var(--surface)) padding-box,
    linear-gradient(120deg, #9cd8fa 0%, #cdb8ff 52%, #ffb8d2 100%) border-box;
}

.card:hover {
  box-shadow: var(--shadow);
}

.card:focus-within {
  border-color: var(--primary);
}

.photo {
  position: relative;
  flex-shrink: 0;
  height: var(--card-photo);
  background: var(--field);
}

.no-payment .photo {
  height: calc(var(--card-photo) + var(--payment-height));
}

/* Gerçek letgo sol kenara yaslı dikey rozet yığını */
.flags {
  position: absolute;
  top: 8px;
  left: 0;
  display: grid;
  justify-items: start;
  gap: 5px;
  max-width: calc(100% - 48px);
}

.flush-flag {
  padding: 3px 10px 3px 8px;
  border-radius: 0 999px 999px 0;
}

.spark-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: conic-gradient(#ff3f55 0 120deg, #ffc93c 120deg 240deg, #38bdf8 240deg);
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
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  height: var(--payment-height);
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
  color: var(--text);
}

.guvenli svg {
  color: var(--success);
}

.kartla {
  background: var(--cyan-soft);
  color: var(--text);
}

.kartla svg {
  color: #0ea5e9;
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
  text-align: right;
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
  font-size: 16.5px;
  font-weight: 700;
}

.bottom :deep(.price span),
.bottom :deep(.price s) {
  white-space: nowrap;
}

.bottom :deep(.badge) {
  flex: none;
}

/* Dar kartlarda (232–250px masaüstü liste/slider ve 159–170px mobil) eski fiyat güncel fiyatın altına iner, taksit sağda aynı satırda kalır */
@container (max-width: 265px) {
  .bottom {
    flex-wrap: nowrap;
    gap: 4px;
  }

  .bottom :deep(.price) {
    flex-direction: column;
    align-items: flex-start;
    gap: 1px;
    min-width: 0;
    font-size: 16px;
    line-height: 1.2;
  }

  .bottom :deep(.price s) {
    font-size: 11.5px;
    line-height: 1.15;
  }
}

@container (max-width: 190px) {
  .card-body {
    padding: 8px 10px 10px;
  }

  .bottom :deep(.price) {
    font-size: 14.5px;
  }

  .bottom :deep(.price s) {
    font-size: 11px;
  }

  .bottom :deep(.badge) {
    padding: 2px 6px;
    font-size: 10px;
  }
}
</style>
