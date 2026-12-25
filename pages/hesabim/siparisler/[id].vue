<script setup lang="ts">
import type { OrderStatus } from '~/types'

definePageMeta({ layout: 'account', middleware: 'auth' })

const route = useRoute()
const { auth, retrySync } = useAuth()
const checkout = useCheckoutStore()

const orderId = computed(() => String(route.params.id))

onMounted(() => {
  checkout.hydrateFromStorage()
})

const order = computed(() => checkout.findOrder(orderId.value))

const STATUS_LABELS: Record<OrderStatus, string> = {
  hazirlaniyor: 'Hazırlanıyor',
  kargoda: 'Kargoda',
  teslim: 'Teslim edildi',
}

usePageSeo({
  title: computed(() => `Sipariş ${orderId.value} · Hesabım`),
  description: 'Sipariş ürünleri, teslimat adresi ve ödeme özeti.',
})
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <div class="detail-page">
    <NuxtLink to="/hesabim/siparisler" class="back">
      <BaseIcon name="chevron-left" :size="16" /> Siparişlerime dön
    </NuxtLink>

    <div v-if="auth.hydrating" class="loading">
      <BaseSpinner size="lg" label="Sipariş detayı yükleniyor" />
    </div>

    <StatusMessage
      v-else-if="auth.syncError"
      icon="alert"
      title="Sipariş bilgisi yüklenemedi"
      :text="auth.syncError"
    >
      <BaseButton variant="soft" @click="retrySync()">Tekrar dene</BaseButton>
    </StatusMessage>

    <StatusMessage
      v-else-if="!order"
      icon="alert"
      title="Sipariş bulunamadı"
      text="Bu sipariş numarası hesabındaki siparişler arasında yer almıyor."
    >
      <BaseButton to="/hesabim/siparisler">Sipariş listesine git</BaseButton>
    </StatusMessage>

    <template v-else>
      <header class="head">
        <div>
          <SectionTitle :level="1">{{ order.id }}</SectionTitle>
          <p class="date">{{ formatDate(order.createdAt) }}</p>
        </div>
        <BaseBadge tone="info">{{ STATUS_LABELS[order.status] }}</BaseBadge>
      </header>

      <div class="grid">
        <section class="box">
          <SectionTitle>Ürünler ({{ order.items.length }})</SectionTitle>
          <ul class="items">
            <li v-for="item in order.items" :key="item.key">
              <CartItem :item="item" :removable="false" />
            </li>
          </ul>
        </section>

        <div class="side">
          <section class="box">
            <SectionTitle>Teslimat ve ödeme</SectionTitle>
            <dl class="meta">
              <div><dt>Alıcı</dt><dd>{{ order.address.fullName }}</dd></div>
              <div>
                <dt>Adres</dt>
                <dd>{{ order.address.detail }} — {{ order.address.district }} / {{ order.address.city }}</dd>
              </div>
              <div><dt>Telefon</dt><dd>{{ order.address.phone }}</dd></div>
              <div><dt>Kargo</dt><dd>{{ order.shippingOption.title }} ({{ order.shippingOption.eta }})</dd></div>
              <div><dt>Ödeme</dt><dd>•••• {{ order.cardLast4 }} · {{ order.cardHolder }}</dd></div>
            </dl>
          </section>

          <section class="box">
            <SectionTitle>Tutar</SectionTitle>
            <dl class="totals">
              <div><dt>Ara toplam</dt><dd>{{ formatPrice(order.subtotal) }}</dd></div>
              <div>
                <dt>Kargo</dt>
                <dd :class="{ free: order.shippingCost === 0 }">
                  {{ order.shippingCost === 0 ? 'Ücretsiz' : formatPrice(order.shippingCost) }}
                </dd>
              </div>
              <div class="grand"><dt>Toplam</dt><dd>{{ formatPrice(order.total) }}</dd></div>
            </dl>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.detail-page {
  display: grid;
  gap: 18px;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  justify-self: start;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
}

.back:hover {
  color: var(--primary-dark);
}

.loading {
  display: grid;
  place-items: center;
  padding: 48px 0;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.date {
  color: var(--muted);
  font-size: 14px;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(260px, 1fr);
  align-items: start;
  gap: 18px;
}

.side {
  display: grid;
  gap: 14px;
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

@media (max-width: 1200px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
