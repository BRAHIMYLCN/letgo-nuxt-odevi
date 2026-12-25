<script setup lang="ts">
import type { ProductDetail, ProductVariant } from '~/types'

/** Ürün sayfası sağ sütunu (güncel letgo düzeni): üstte satıcı bilgisi, hemen altında eylem ve satın alma düğmeleri. */
const props = defineProps<{
  product: ProductDetail
  selectedVariants: ProductVariant[]
  hasValidSelection: boolean
}>()

const { store: cart, add, openMiniCart } = useCart()
const favorites = useFavorites()
const toast = useToast()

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
    if (err instanceof DOMException && err.name === 'AbortError') return
    toast.show('Bağlantı paylaşılamadı', 'info')
  }
}
</script>

<template>
  <aside class="purchase-col">
    <section id="satici" class="box seller-action-box">
      <SellerCard :seller="product.seller" :linkable="false" />

      <div class="secondary">
        <BaseButton
          variant="outline"
          class="sec-btn fav-btn"
          :class="{ active: favorites.has(product.id) }"
          :aria-pressed="favorites.has(product.id)"
          @click="favorites.toggle(product.id)"
        >
          <BaseIcon name="heart" :size="16" :filled="favorites.has(product.id)" />
          <span>{{ favorites.has(product.id) ? 'Favoride' : 'Favorile' }}</span>
        </BaseButton>
        <BaseButton variant="soft" class="sec-btn" @click="shareListing">
          <BaseIcon name="share" :size="16" />
          <span>Paylaş</span>
        </BaseButton>
      </div>

      <div v-if="product.payment" class="purchase">
        <BaseButton v-if="product.stock <= 0" block disabled>Stokta yok</BaseButton>
        <BaseButton v-else-if="!hasValidSelection" block disabled>Seçenek tükendi</BaseButton>
        <BaseButton v-else-if="atStockLimit" variant="soft" block @click="openMiniCart">
          <BaseIcon name="check" :size="18" /> Stok sınırı sepette ({{ totalInCart }}/{{ product.stock }}) · Sepeti Gör
        </BaseButton>
        <template v-else>
          <BaseButton block @click="addToCart">
            <BaseIcon name="shield" :size="18" />
            <span v-if="totalInCart">Sepete Ekle ({{ totalInCart }}/{{ product.stock }})</span>
            <span v-else>Güvenli Ödeme ile Sepete Ekle</span>
          </BaseButton>
          <BaseButton v-if="totalInCart" variant="soft" block @click="openMiniCart">
            Sepeti Gör
          </BaseButton>
        </template>
      </div>

      <div v-else class="direct-payment">
        <p class="direct-title">
          <BaseIcon name="alert" :size="17" />
          <span>Doğrudan satıcı ile elden teslim</span>
        </p>
        <p class="direct-text">
          Araç ve yüksek tutarlı ilanlarda ödeme satıcıyla doğrudan gerçekleştirilir.
        </p>
      </div>

      <NuxtLink :to="`/satici/${product.seller.id}`" class="profile-btn">
        <span>Satıcı Profili</span>
        <BaseIcon name="chevron-right" :size="16" />
      </NuxtLink>
    </section>

    <NuxtLink to="/iade" class="policy-link">
      <BaseIcon name="shield" :size="15" />
      <span>İade ve Geri Ödeme Politikası</span>
    </NuxtLink>
  </aside>
</template>

<style scoped>
.purchase-col {
  display: grid;
  gap: 12px;
}

.box {
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.seller-action-box {
  display: grid;
  gap: 12px;
  scroll-margin-top: 84px;
}

.secondary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.secondary .sec-btn {
  height: 38px;
  padding: 0 12px;
  font-size: 13.5px;
}

.secondary .fav-btn {
  border-color: var(--primary-dark);
  color: var(--primary-dark);
}

.secondary .fav-btn.active {
  background: var(--primary-soft);
}

.purchase {
  display: grid;
  gap: 8px;
}

.direct-payment {
  display: grid;
  gap: 4px;
  padding: 10px 12px;
  border-radius: var(--radius-small);
  background: var(--field);
}

.direct-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 700;
}

.direct-text {
  color: var(--muted);
  font-size: 12.5px;
}

.profile-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-size: 13.5px;
  font-weight: 700;
  transition: filter 0.15s;
}

.profile-btn:hover {
  filter: brightness(0.96);
}

.policy-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
}

.policy-link:hover {
  color: var(--primary-dark);
}
</style>
