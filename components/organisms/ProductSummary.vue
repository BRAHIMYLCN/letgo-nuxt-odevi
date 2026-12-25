<script setup lang="ts">
import type { ProductDetail } from '~/types'

const props = defineProps<{ product: ProductDetail }>()

const groups = computed(() => [...new Set(props.product.variants.map((v) => v.group))])
const variantsOf = (group: string) => props.product.variants.filter((v) => v.group === group)

/** Her grupta stoktaki ilk seçenek seçili gelir: { Renk: 'siyah-id', Hafıza: '128-id' } */
const selected = reactive<Record<string, string>>(
  Object.fromEntries(
    groups.value.map((group) => [group, variantsOf(group).find((v) => v.inStock)?.id ?? '']),
  ),
)

const extra = computed(() =>
  props.product.variants
    .filter((v) => selected[v.group] === v.id)
    .reduce((sum, v) => sum + v.priceDiff, 0),
)
const price = computed(() => props.product.price + extra.value)
const oldPrice = computed(() => props.product.oldPrice && props.product.oldPrice + extra.value)
const discount = computed(() => discountPercent(price.value, oldPrice.value))
</script>

<template>
  <div class="summary">
    <div class="badges">
      <BaseBadge v-if="product.featured">Öne çıkan</BaseBadge>
      <BaseBadge v-if="discount" tone="discount">%{{ discount }} indirim</BaseBadge>
      <BaseBadge v-if="product.freeShipping" tone="success">
        <BaseIcon name="truck" :size="14" /> Ücretsiz kargo
      </BaseBadge>
    </div>
    <SectionTitle :level="1">{{ product.title }}</SectionTitle>
    <a v-if="product.reviewCount" href="#yorumlar" class="rating">
      <StarRating :value="product.rating" />
      {{ formatNumber(product.rating) }} ({{ product.reviewCount }} yorum)
    </a>
    <PriceTag :price="price" :old-price="oldPrice" size="large" />

    <VariantPicker
      v-for="group in groups"
      :key="group"
      v-model="selected[group]!"
      :group="group"
      :variants="variantsOf(group)"
    />

    <dl>
      <div><dt>Durum</dt><dd>{{ CONDITION_LABELS[product.condition] }}</dd></div>
      <div>
        <dt>Marka</dt>
        <dd><NuxtLink :to="`/marka/${product.brand.slug}`">{{ product.brand.name }}</NuxtLink></dd>
      </div>
      <div><dt>Konum</dt><dd>{{ product.city }}</dd></div>
      <div><dt>İlan tarihi</dt><dd>{{ formatDate(product.createdAt) }}</dd></div>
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

.rating {
  justify-self: start;
  color: var(--muted);
  font-size: 14px;
}

dl {
  border-top: 1px solid var(--line);
  font-size: 14px;
}

dl div {
  display: flex;
  justify-content: space-between;
  padding-block: 9px;
  border-bottom: 1px solid var(--line);
}

dl div:last-child {
  border-bottom: 0;
}

dt {
  color: var(--muted);
}

dd {
  font-weight: 500;
}

dd a {
  color: var(--primary-dark);
  text-decoration: underline;
}
</style>
