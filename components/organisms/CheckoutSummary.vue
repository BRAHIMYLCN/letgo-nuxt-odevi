<script setup lang="ts">
/** Sepet ve ödeme adımlarında tutar, kargo ve toplam özeti. */
const props = withDefaults(
  defineProps<{
    title?: string
    /** Ödeme kargo adımında farklı kargo ücreti verilebilir */
    shippingOverride?: number
    showItems?: boolean
  }>(),
  { title: 'Sipariş özeti', shippingOverride: undefined, showItems: false },
)

const cart = useCartStore()

const shipping = computed(() => props.shippingOverride ?? cart.shipping)
const total = computed(() => cart.subtotal + shipping.value)
</script>

<template>
  <aside class="summary">
    <SectionTitle :level="2">{{ title }}</SectionTitle>

    <ul v-if="showItems && cart.items.length" class="items">
      <li v-for="item in cart.items" :key="item.key">
        <span class="item-name">{{ item.title }} × {{ item.quantity }}</span>
        <span>{{ formatPrice(cartLineTotal(item)) }}</span>
      </li>
    </ul>

    <dl class="rows">
      <div>
        <dt>Ürünler ({{ cart.totalItems }} adet)</dt>
        <dd>{{ formatPrice(cart.subtotal) }}</dd>
      </div>
      <div>
        <dt>Kargo</dt>
        <dd v-if="shipping === 0" class="free">Ücretsiz</dd>
        <dd v-else>{{ formatPrice(shipping) }}</dd>
      </div>
      <div class="total-row">
        <dt>Toplam</dt>
        <dd>{{ formatPrice(total) }}</dd>
      </div>
    </dl>

    <p class="trust">
      <BaseIcon name="shield" :size="16" />
      <span>Ödemen teslimatı onaylayana kadar güvencede bekler.</span>
    </p>

    <div v-if="$slots.default" class="actions">
      <slot />
    </div>
  </aside>
</template>

<style scoped>
.summary {
  display: grid;
  gap: 14px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.items {
  display: grid;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
}

.items li {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.item-name {
  min-width: 0;
  color: var(--muted);
}

.rows {
  display: grid;
  gap: 10px;
  font-size: 14px;
}

.rows div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.rows dt {
  color: var(--muted);
}

.rows dd {
  font-weight: 600;
}

.rows .free {
  color: var(--success);
}

.total-row {
  padding-top: 12px;
  border-top: 1px solid var(--line);
  font-size: 17px;
}

.total-row dt {
  color: var(--text);
  font-weight: 700;
}

.total-row dd {
  color: var(--primary-dark);
  font-weight: 800;
}

.trust {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-small);
  background: var(--success-soft);
  color: var(--success);
  font-size: 13px;
  line-height: 1.4;
}

.trust svg {
  flex: none;
  margin-top: 1px;
}

.actions {
  display: grid;
  gap: 10px;
}
</style>
