<script setup lang="ts">
import type { ProductDetail } from '~/types'

/** Ürün sayfası sol ana bilgi kartı (güncel letgo düzeni): büyük siyah fiyat, başlık, konum/tarih, ödeme avantajı, 2 sütunlu özellikler ve açıklama. */
const props = withDefaults(
  defineProps<{
    product: ProductDetail
    selected: Record<string, string>
    rating?: number
    reviewCount?: number
  }>(),
  { rating: undefined, reviewCount: undefined },
)

const emit = defineEmits<{ select: [group: string, variantId: string] }>()

const groups = computed(() => [...new Set(props.product.variants.map((v) => v.group))])
const variantsOf = (group: string) => props.product.variants.filter((v) => v.group === group)

const selectedVariants = computed(() =>
  props.product.variants.filter((v) => props.selected[v.group] === v.id),
)
const extra = computed(() => selectedVariants.value.reduce((sum, v) => sum + v.priceDiff, 0))
const price = computed(() => props.product.price + extra.value)
const oldPrice = computed(() => props.product.oldPrice && props.product.oldPrice + extra.value)
const discount = computed(() => discountPercent(price.value, oldPrice.value))

const shownRating = computed(() => props.rating ?? props.product.rating)
const shownReviewCount = computed(() => props.reviewCount ?? props.product.reviewCount)
</script>

<template>
  <article class="summary-card">
    <header class="top-row">
      <div class="price-col">
        <div class="price-line">
          <PriceTag :price="price" :old-price="oldPrice" size="large" />
          <BaseBadge v-if="discount" tone="discount">%{{ discount }} indirim</BaseBadge>
          <BaseBadge v-if="product.installments" tone="info">{{ product.installments }} Taksit</BaseBadge>
        </div>
        <SectionTitle :level="1" class="title">{{ product.title }}</SectionTitle>
      </div>

      <div class="meta-col">
        <span class="place">
          <BaseIcon name="pin" :size="15" /> {{ product.district }}, {{ product.city }}
        </span>
        <span class="date">{{ formatDate(product.createdAt) }}</span>
        <a v-if="shownReviewCount" href="#yorumlar" class="rating">
          <StarRating :value="shownRating" />
          {{ formatNumber(shownRating) }} ({{ shownReviewCount }})
        </a>
      </div>
    </header>

    <div v-if="product.payment" class="promo-strip">
      <BaseIcon :name="product.payment === 'guvenli' ? 'shield' : 'card'" :size="18" />
      <div class="promo-text">
        <strong>{{ PAYMENT_LABELS[product.payment] }} ile güvenli alışveriş!</strong>
        <span>
          <template v-if="product.installments">{{ product.installments }} taksit imkânı</template>
          <template v-if="product.installments && product.freeShipping"> · </template>
          <template v-if="product.freeShipping">Ücretsiz kargo avantajı</template>
          <template v-if="!product.installments && !product.freeShipping">
            Alıcı korumalı hızlı teslimat
          </template>
        </span>
      </div>
      <BaseBadge v-if="product.seller.kind !== 'bireysel'" tone="plus">
        {{ SELLER_LABELS[product.seller.kind] }}
      </BaseBadge>
    </div>

    <div v-if="groups.length" class="variants">
      <VariantPicker
        v-for="group in groups"
        :key="group"
        :model-value="selected[group] ?? ''"
        :group="group"
        :variants="variantsOf(group)"
        @update:model-value="emit('select', group, $event)"
      />
    </div>

    <section class="section">
      <SectionTitle :level="2">İlan Özellikleri</SectionTitle>
      <dl class="specs">
        <div><dt>İlan No</dt><dd>#{{ product.id }}</dd></div>
        <div><dt>Durum</dt><dd>{{ CONDITION_LABELS[product.condition] }}</dd></div>
        <div>
          <dt>Marka</dt>
          <dd><NuxtLink :to="`/marka/${product.brand.slug}`">{{ product.brand.name }}</NuxtLink></dd>
        </div>
        <div>
          <dt>Kategori</dt>
          <dd>
            <NuxtLink :to="`/kategori/${product.category.slug}`">{{ product.category.name }}</NuxtLink>
          </dd>
        </div>
        <div><dt>Alt Kategori</dt><dd>{{ product.subcategory.name }}</dd></div>
        <div><dt>Ödeme</dt><dd>{{ product.payment ? PAYMENT_LABELS[product.payment] : 'Elden / doğrudan' }}</dd></div>
        <div v-if="product.payment">
          <dt>Stok</dt>
          <dd>{{ product.stock === 1 ? 'Son 1 adet' : `${product.stock} adet` }}</dd>
        </div>
        <div><dt>Kargo</dt><dd>{{ product.freeShipping ? 'Ücretsiz kargo' : 'Alıcı öder' }}</dd></div>
      </dl>
    </section>

    <section class="section">
      <SectionTitle :level="2">İlan Açıklaması</SectionTitle>
      <p class="description">{{ product.description }}</p>
    </section>
  </article>
</template>

<style scoped>
.summary-card {
  display: grid;
  gap: 18px;
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.top-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 20px;
}

.price-col {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.price-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text);
}

.meta-col {
  display: grid;
  justify-items: end;
  gap: 4px;
  color: var(--muted);
  font-size: 13px;
}

.place {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text);
  font-weight: 500;
}

.rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text);
  font-weight: 600;
}

.promo-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-small);
  background: var(--success-soft);
  color: var(--success);
}

.promo-strip > svg {
  flex: none;
}

.promo-text {
  display: grid;
  flex: 1;
  min-width: 0;
  font-size: 13px;
}

.promo-text strong {
  color: var(--text);
  font-size: 13.5px;
}

.variants {
  display: grid;
  gap: 12px;
}

.section {
  display: grid;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.specs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 28px;
  font-size: 14px;
}

.specs div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-block: 10px;
  border-bottom: 1px solid var(--line);
}

.specs dt {
  color: var(--muted);
}

.specs dd {
  font-weight: 600;
  text-align: right;
}

.specs dd a {
  color: var(--primary-dark);
  text-decoration: underline;
}

.description {
  color: var(--text);
  font-size: 14.5px;
  line-height: 1.65;
}

@media (max-width: 600px) {
  .summary-card {
    padding: 16px;
  }

  .meta-col {
    justify-items: start;
  }

  .specs {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
