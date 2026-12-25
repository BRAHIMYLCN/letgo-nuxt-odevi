<script setup lang="ts">
import type { ProductDetail, ProductVariant } from '~/types'

/** Ürün sayfası sağ sütunu (letgo düzeni): satıcı bilgisi, ödeme koruması ve satın alma düğmeleri. */
const props = defineProps<{
  product: ProductDetail
  selectedVariants: ProductVariant[]
  hasValidSelection: boolean
}>()

const { store: cart, add, openMiniCart } = useCart()
const favorites = useFavorites()
const toast = useToast()

const extra = computed(() => props.selectedVariants.reduce((sum, v) => sum + v.priceDiff, 0))
const price = computed(() => props.product.price + extra.value)
const oldPrice = computed(() => props.product.oldPrice && props.product.oldPrice + extra.value)

const totalInCart = computed(() => cart.quantityOfProduct(props.product.id))
const atStockLimit = computed(() => totalInCart.value >= props.product.stock)

function addToCart() {
  add(props.product, props.selectedVariants)
}

async function shareListing() {
  if (!import.meta.client) return
  const url = window.location.href
  try {
    if (navigator.share) {
      await navigator.share({ title: props.product.title, url })
      return
    }
    await navigator.clipboard.writeText(url)
    toast.show('İlan bağlantısı kopyalandı', 'info')
  } catch (err) {
    // Kullanıcı paylaşım penceresini kendi kapattıysa hata gösterilmez
    if (err instanceof DOMException && err.name === 'AbortError') return
    toast.show('Bağlantı paylaşılamadı', 'info')
  }
}
</script>

<template>
  <aside class="purchase-col">
    <section class="box action-box">
      <div class="price-head">
        <PriceTag :price="price" :old-price="oldPrice" size="large" />
        <BaseBadge v-if="product.installments" tone="info">
          {{ product.installments }} taksit
        </BaseBadge>
      </div>

      <div v-if="product.payment" class="purchase">
        <p class="payment-info">
          <BaseIcon :name="product.payment === 'guvenli' ? 'shield' : 'card'" :size="16" />
          <span>
            {{ PAYMENT_LABELS[product.payment] }}
            <template v-if="product.freeShipping"> · Ücretsiz kargo</template>
          </span>
        </p>

        <BaseButton v-if="product.stock <= 0" block disabled>Stokta yok</BaseButton>
        <BaseButton v-else-if="!hasValidSelection" block disabled>Seçenek tükendi</BaseButton>
        <BaseButton v-else-if="atStockLimit" variant="soft" block @click="openMiniCart">
          <BaseIcon name="check" :size="18" /> Sepette · Sepeti gör
        </BaseButton>
        <template v-else>
          <BaseButton block @click="addToCart">
            <BaseIcon name="cart" :size="18" />
            <span v-if="totalInCart">Sepete ekle ({{ totalInCart }}/{{ product.stock }})</span>
            <span v-else>Hemen Al · Sepete ekle</span>
          </BaseButton>
          <BaseButton v-if="totalInCart" variant="soft" block @click="openMiniCart">
            Sepeti gör
          </BaseButton>
        </template>
      </div>

      <div v-else class="direct-payment">
        <p class="direct-title">
          <BaseIcon name="alert" :size="18" />
          <span>Bu ilanda ödeme siteden alınmıyor</span>
        </p>
        <p class="direct-text">
          Araç ve yüksek tutarlı ilanlarda teslimat ile ödeme satıcıyla doğrudan yapılır.
        </p>
        <BaseButton :to="`/satici/${product.seller.id}`" variant="soft" block>
          <BaseIcon name="user" :size="16" /> Satıcı profiline git
        </BaseButton>
      </div>

      <div class="secondary">
        <BaseButton
          variant="outline"
          class="sec-btn"
          :aria-pressed="favorites.has(product.id)"
          @click="favorites.toggle(product.id)"
        >
          <BaseIcon name="heart" :size="17" :filled="favorites.has(product.id)" />
          <span>{{ favorites.has(product.id) ? 'Favoride' : 'Favorile' }}</span>
        </BaseButton>
        <BaseButton variant="outline" class="sec-btn" @click="shareListing">
          <BaseIcon name="share" :size="17" />
          <span>Paylaş</span>
        </BaseButton>
      </div>
    </section>

    <section id="satici" class="box anchor-box">
      <SellerCard :seller="product.seller" />
    </section>
  </aside>
</template>

<style scoped>
.purchase-col {
  display: grid;
  gap: 14px;
}

.box {
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.anchor-box {
  scroll-margin-top: 84px;
}

.action-box {
  display: grid;
  gap: 14px;
}

.price-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.purchase {
  display: grid;
  gap: 10px;
}

.payment-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: var(--radius-small);
  background: var(--success-soft);
  color: var(--success);
  font-size: 13px;
  font-weight: 600;
}

.direct-payment {
  display: grid;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--radius-small);
  background: var(--field);
}

.direct-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
}

.direct-text {
  color: var(--muted);
  font-size: 13px;
}

.secondary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.secondary .sec-btn {
  height: 38px;
  padding: 0 12px;
  font-size: 14px;
}
</style>
