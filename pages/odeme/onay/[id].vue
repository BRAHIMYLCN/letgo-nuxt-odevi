<script setup lang="ts">
// Sipariş sonrası sepet temizlendiği için bu sayfada cart-not-empty middleware'i yoktur
definePageMeta({ layout: 'checkout' })

const route = useRoute()
const checkout = useCheckoutStore()

const orderId = computed(() => String(route.params.id))

onMounted(() => {
  checkout.hydrateFromStorage()
})

const order = computed(() => checkout.findOrder(orderId.value))

usePageSeo({
  title: 'Sipariş onayı',
  description: 'Sipariş özeti ve teslimat bilgileri.',
})
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <div class="confirm-page">
    <div v-if="!checkout.loaded" class="loading">
      <BaseSpinner size="lg" label="Sipariş bilgisi yükleniyor" />
    </div>

    <StatusMessage
      v-else-if="!order"
      icon="alert"
      :level="1"
      title="Sipariş bulunamadı"
      text="Bu sipariş numarası tarayıcıda kayıtlı siparişler arasında yer almıyor."
    >
      <BaseButton to="/">Ana sayfaya dön</BaseButton>
    </StatusMessage>

    <template v-else>
      <section class="hero">
        <span class="check-icon"><BaseIcon name="check" :size="28" /></span>
        <SectionTitle :level="1">Siparişin alındı!</SectionTitle>
        <p class="subtitle">
          Sipariş numaran <strong>{{ order.id }}</strong> · {{ formatDate(order.createdAt) }}
        </p>
        <BaseBadge tone="success">Hazırlanıyor</BaseBadge>
      </section>

      <div class="grid">
        <section class="box">
          <SectionTitle>Sipariş edilen ürünler ({{ order.items.length }})</SectionTitle>
          <ul class="items">
            <li v-for="item in order.items" :key="item.key">
              <CartItem :item="item" :removable="false" />
            </li>
          </ul>
        </section>

        <div class="details">
          <section class="box">
            <SectionTitle>Teslimat ve ödeme</SectionTitle>
            <dl class="meta">
              <div>
                <dt>Alıcı</dt>
                <dd>{{ order.address.fullName }} ({{ order.address.title }})</dd>
              </div>
              <div>
                <dt>Adres</dt>
                <dd>
                  {{ order.address.detail }} — {{ order.address.district }} /
                  {{ order.address.city }}
                </dd>
              </div>
              <div>
                <dt>Telefon</dt>
                <dd>{{ order.address.phone }}</dd>
              </div>
              <div>
                <dt>Kargo</dt>
                <dd>{{ order.shippingOption.title }} ({{ order.shippingOption.eta }})</dd>
              </div>
              <div>
                <dt>Ödeme</dt>
                <dd>•••• {{ order.cardLast4 }} · {{ order.cardHolder }}</dd>
              </div>
            </dl>
          </section>

          <section class="box">
            <SectionTitle>Tutar özeti</SectionTitle>
            <dl class="totals">
              <div>
                <dt>Ara toplam</dt>
                <dd>{{ formatPrice(order.subtotal) }}</dd>
              </div>
              <div>
                <dt>Kargo</dt>
                <dd :class="{ free: order.shippingCost === 0 }">
                  {{ order.shippingCost === 0 ? 'Ücretsiz' : formatPrice(order.shippingCost) }}
                </dd>
              </div>
              <div class="grand">
                <dt>Toplam</dt>
                <dd>{{ formatPrice(order.total) }}</dd>
              </div>
            </dl>
          </section>

          <div class="actions">
            <BaseButton to="/ara" block>Alışverişe devam et</BaseButton>
            <BaseButton to="/" variant="outline" block>Ana sayfaya dön</BaseButton>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.confirm-page {
  display: grid;
  gap: 20px;
}

.loading {
  display: grid;
  place-items: center;
  padding: 64px 0;
}

.hero {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 28px 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: center;
}

.check-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--success-soft);
  color: var(--success);
}

.subtitle {
  color: var(--muted);
  font-size: 14px;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(280px, 1fr);
  align-items: start;
  gap: 20px;
}

.details {
  display: grid;
  gap: 16px;
}

.box {
  display: grid;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.items {
  display: grid;
  gap: 10px;
}

.meta,
.totals {
  display: grid;
  gap: 8px;
  font-size: 14px;
}

.meta div {
  display: grid;
  gap: 2px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line);
}

.meta div:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.meta dt,
.totals dt {
  color: var(--muted);
}

.totals div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.totals dd {
  font-weight: 600;
}

.totals .free {
  color: var(--success);
}

.grand {
  padding-top: 10px;
  border-top: 1px solid var(--line);
  font-size: 17px;
}

.grand dt {
  color: var(--text);
  font-weight: 700;
}

.grand dd {
  color: var(--primary-dark);
  font-weight: 800;
}

.actions {
  display: grid;
  gap: 10px;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
