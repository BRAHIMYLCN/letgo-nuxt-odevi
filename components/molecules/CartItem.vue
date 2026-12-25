<script setup lang="ts">
import type { CartItem } from '~/types'

/** Sepetteki tek ürün satırı; adet kontrolü slot ile verilir. */
const props = withDefaults(
  defineProps<{
    item: CartItem
    compact?: boolean
    removable?: boolean
  }>(),
  { compact: false, removable: true },
)

defineEmits<{ remove: [] }>()

const variantText = computed(() =>
  props.item.variants.map((variant) => `${variant.group}: ${variant.label}`).join(' · '),
)
</script>

<template>
  <article class="cart-item" :class="{ compact }">
    <NuxtLink :to="`/urun/${item.slug}`" class="photo">
      <ProductImage :src="item.image" :alt="item.title" />
    </NuxtLink>

    <div class="body">
      <div class="top">
        <div class="info">
          <NuxtLink :to="`/urun/${item.slug}`" class="title">{{ item.title }}</NuxtLink>
          <p v-if="variantText" class="variants">{{ variantText }}</p>
        </div>
        <IconButton
          v-if="removable"
          class="remove"
          :label="`${item.title}, sepetten çıkar`"
          @click="$emit('remove')"
        >
          <BaseIcon name="trash" :size="18" />
        </IconButton>
      </div>

      <div v-if="!compact" class="meta">
        <BaseBadge v-if="item.freeShipping" tone="success">
          <BaseIcon name="truck" :size="12" /> Ücretsiz kargo
        </BaseBadge>
        <BaseBadge tone="info">{{ PAYMENT_LABELS[item.payment] }}</BaseBadge>
        <span v-if="item.stock === 1" class="stock">Son 1 adet</span>
        <span v-else-if="item.quantity >= item.stock" class="stock">
          Stok sınırı ({{ item.stock }} adet)
        </span>
      </div>

      <div class="bottom">
        <div class="qty-slot">
          <slot name="quantity">
            <span class="qty-label">{{ item.quantity }} adet</span>
          </slot>
        </div>
        <div class="pricing">
          <PriceTag :price="cartLineTotal(item)" />
          <small v-if="item.quantity > 1" class="unit">
            {{ formatPrice(cartUnitPrice(item)) }} / adet
          </small>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.cart-item {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.compact {
  grid-template-columns: 68px minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
}

.photo {
  display: block;
  aspect-ratio: 1;
  border-radius: var(--radius-small);
  background: var(--field);
  overflow: hidden;
}

.photo :deep(img) {
  min-height: 0;
}

.body {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.info {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.title {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-weight: 600;
  line-height: 1.35;
}

.title:hover {
  color: var(--primary-dark);
}

.variants {
  color: var(--muted);
  font-size: 13px;
}

.compact .title {
  font-size: 14px;
}

.compact .variants {
  font-size: 12px;
}

.body .remove {
  width: 34px;
  height: 34px;
  margin: -4px -6px 0 0;
  color: var(--muted);
}

.body .remove:hover {
  color: var(--primary-dark);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.stock {
  color: var(--muted);
  font-size: 12px;
}

.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 2px;
}

.qty-label {
  color: var(--muted);
  font-size: 13px;
}

.pricing {
  display: grid;
  justify-items: end;
  margin-left: auto;
}

.unit {
  color: var(--muted);
  font-size: 12px;
}

@media (max-width: 600px) {
  .cart-item:not(.compact) {
    grid-template-columns: 76px minmax(0, 1fr);
    gap: 12px;
    padding: 14px;
  }
}
</style>
