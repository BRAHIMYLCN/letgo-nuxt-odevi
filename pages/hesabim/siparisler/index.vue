<script setup lang="ts">
import type { OrderStatus } from '~/types'

definePageMeta({ layout: 'account', middleware: 'auth' })

const { auth, retrySync } = useAuth()
const checkout = useCheckoutStore()
const toast = useToast()

usePageSeo({
  title: 'Siparişlerim · Hesabım',
  description: 'Geçmiş siparişlerini ve teslimat durumlarını görüntüle.',
})
useSeoMeta({ robots: 'noindex' })

const STATUS_LABELS: Record<OrderStatus, string> = {
  hazirlaniyor: 'Hazırlanıyor',
  kargoda: 'Kargoda',
  teslim: 'Teslim edildi',
}

const STATUS_TONE: Record<OrderStatus, 'info' | 'featured' | 'success'> = {
  hazirlaniyor: 'featured',
  kargoda: 'info',
  teslim: 'success',
}

onMounted(() => {
  checkout.hydrateFromStorage()
})

function addSampleOrder() {
  if (!auth.user || !auth.isDemo) return
  checkout.seedDemoOrderIfEmpty(auth.user.uid)
  toast.show('Örnek sipariş eklendi', 'info')
}
</script>

<template>
  <div class="orders-page">
    <header class="head">
      <SectionTitle :level="1">Siparişlerim</SectionTitle>
      <p>Verdiğin tüm siparişlerin özeti ve güncel durumları.</p>
    </header>

    <div v-if="auth.hydrating" class="loading">
      <BaseSpinner size="lg" label="Siparişler yükleniyor" />
    </div>

    <StatusMessage
      v-else-if="auth.syncError"
      icon="alert"
      title="Siparişler yüklenemedi"
      :text="auth.syncError"
    >
      <BaseButton variant="soft" @click="retrySync()">Tekrar dene</BaseButton>
    </StatusMessage>

    <StatusMessage
      v-else-if="!checkout.orders.length"
      icon="box"
      title="Henüz siparişin yok"
      text="Güvenli ödemeli bir ilanı sepete ekleyip ödeme adımlarını tamamlayabilir veya örnek sipariş oluşturabilirsin."
    >
      <div class="empty-actions">
        <BaseButton to="/ara">Alışverişe başla</BaseButton>
        <BaseButton v-if="auth.isDemo" variant="soft" @click="addSampleOrder">
          Örnek sipariş oluştur
        </BaseButton>
      </div>
    </StatusMessage>

    <ul v-else class="list">
      <li v-for="order in checkout.orders" :key="order.id" class="order-card">
        <div class="top">
          <div>
            <p class="id">{{ order.id }}</p>
            <p class="date">{{ formatDate(order.createdAt) }} · {{ order.items.length }} ürün</p>
          </div>
          <BaseBadge :tone="STATUS_TONE[order.status]">
            {{ STATUS_LABELS[order.status] }}
          </BaseBadge>
        </div>

        <div class="middle">
          <div class="thumbs">
            <img
              v-for="item in order.items.slice(0, 4)"
              :key="item.key"
              :src="item.image"
              :alt="item.title"
              width="52"
              height="52"
            />
          </div>
          <div class="summary">
            <strong class="total">{{ formatPrice(order.total) }}</strong>
            <span class="card-info">•••• {{ order.cardLast4 }} · {{ order.shippingOption.title }}</span>
          </div>
        </div>

        <div class="bottom">
          <span class="addr">{{ order.address.title }} — {{ order.address.district }}, {{ order.address.city }}</span>
          <BaseButton :to="`/hesabim/siparisler/${order.id}`" variant="soft" class="detail-btn">
            Detayı gör
          </BaseButton>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.orders-page {
  display: grid;
  gap: 18px;
}

.head {
  display: grid;
  gap: 4px;
}

.head p {
  color: var(--muted);
  font-size: 14px;
}

.loading {
  display: grid;
  place-items: center;
  padding: 48px 0;
}

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.list {
  display: grid;
  gap: 12px;
}

.order-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.top,
.middle,
.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.id {
  font-size: 15px;
  font-weight: 700;
}

.date,
.card-info,
.addr {
  color: var(--muted);
  font-size: 13px;
}

.thumbs {
  display: flex;
  gap: 8px;
}

.thumbs img {
  width: 52px;
  height: 52px;
  border: 1px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--field);
  object-fit: cover;
}

.summary {
  display: grid;
  justify-items: end;
}

.total {
  color: var(--primary-dark);
  font-size: 17px;
}

.bottom {
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

.bottom .detail-btn {
  height: 36px;
  padding-inline: 14px;
  font-size: 13px;
}
</style>
