<script setup lang="ts">
import type { ProductDetail } from '~/types'

/** Ürün sayfası sol ana bilgi bloğu (letgo düzeni): başlık, fiyat, seçenekler ve 2 sütunlu özellikler. */
const props = defineProps<{
  product: ProductDetail
  selected: Record<string, string>
}>()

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
</script>

<template>
  <div class="summary">
    <div class="badges">
      <BaseBadge v-if="product.seller.kind !== 'bireysel'" tone="plus">
        {{ SELLER_LABELS[product.seller.kind] }}
      </BaseBadge>
      <BaseBadge v-if="product.featured">Öne çıkan</BaseBadge>
      <BaseBadge v-if="discount" tone="discount">%{{ discount }} indirim</BaseBadge>
      <BaseBadge v-if="product.freeShipping" tone="success">
        <BaseIcon name="truck" :size="14" /> Ücretsiz kargo
      </BaseBadge>
    </div>

    <div class="title-price">
      <SectionTitle :level="1">{{ product.title }}</SectionTitle>
      <PriceTag :price="price" :old-price="oldPrice" size="large" class="mobile-price" />
    </div>

    <div class="meta-bar">
      <span class="meta-item">
        <BaseIcon name="pin" :size="15" /> {{ product.district }}, {{ product.city }}
      </span>
      <span class="meta-item">İlan tarihi: {{ formatDate(product.createdAt) }}</span>
      <a v-if="product.reviewCount" href="#yorumlar" class="rating">
        <StarRating :value="product.rating" />
        {{ formatNumber(product.rating) }} ({{ product.reviewCount }} yorum)
      </a>
    </div>

    <VariantPicker
      v-for="group in groups"
      :key="group"
      :model-value="selected[group] ?? ''"
      :group="group"
      :variants="variantsOf(group)"
      @update:model-value="emit('select', group, $event)"
    />

    <dl class="specs">
      <div><dt>Durum</dt><dd>{{ CONDITION_LABELS[product.condition] }}</dd></div>
      <div v-if="product.payment">
        <dt>Stok</dt>
        <dd>{{ product.stock === 1 ? 'Son 1 adet' : `${product.stock} adet` }}</dd>
      </div>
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
      <div><dt>Alt kategori</dt><dd>{{ product.subcategory.name }}</dd></div>
      <div><dt>Ödeme</dt><dd>{{ product.payment ? PAYMENT_LABELS[product.payment] : 'Elden / doğrudan' }}</dd></div>
    </dl>
  </div>
</template>

<style scoped>
.summary {
  display: grid;
  gap: 14px;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.badges:empty {
  display: none;
}

.title-price {
  display: grid;
  gap: 6px;
}

.meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  color: var(--muted);
  font-size: 13px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text);
  font-weight: 500;
}

.specs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 24px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
  font-size: 14px;
}

.specs div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding-block: 9px;
  border-bottom: 1px solid var(--line);
}

.specs dt {
  color: var(--muted);
}

.specs dd {
  font-weight: 500;
  text-align: right;
}

.specs dd a {
  color: var(--primary-dark);
  text-decoration: underline;
}

@media (max-width: 600px) {
  .specs {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
