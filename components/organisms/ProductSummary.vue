<script setup lang="ts">
import type { ProductDetail } from '~/types'

const props = defineProps<{ product: ProductDetail }>()

const { store: cart, add, openMiniCart } = useCart()
const favorites = useFavorites()

const groups = computed(() => [...new Set(props.product.variants.map((v) => v.group))])
const variantsOf = (group: string) => props.product.variants.filter((v) => v.group === group)

/** Her grupta stoktaki ilk seçenek seçili gelir: { Renk: 'siyah-id', Hafıza: '128-id' } */
const selected = reactive<Record<string, string>>(
  Object.fromEntries(
    groups.value.map((group) => [group, variantsOf(group).find((v) => v.inStock)?.id ?? '']),
  ),
)

const selectedVariants = computed(() =>
  props.product.variants.filter((v) => selected[v.group] === v.id),
)
const hasValidSelection = computed(() =>
  groups.value.every((group) => Boolean(selected[group])),
)

const extra = computed(() =>
  selectedVariants.value.reduce((sum, v) => sum + v.priceDiff, 0),
)
const price = computed(() => props.product.price + extra.value)
const oldPrice = computed(() => props.product.oldPrice && props.product.oldPrice + extra.value)
const discount = computed(() => discountPercent(price.value, oldPrice.value))

const lineKey = computed(() => cartItemKey(props.product.id, selectedVariants.value))
const inCartItem = computed(() => cart.find(lineKey.value))
const atStockLimit = computed(() =>
  Boolean(inCartItem.value && inCartItem.value.quantity >= props.product.stock),
)

function addToCart() {
  add(props.product, selectedVariants.value)
}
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

    <div v-if="product.payment" class="purchase">
      <p class="payment-info">
        <BaseIcon :name="product.payment === 'guvenli' ? 'shield' : 'card'" :size="16" />
        <span>
          {{ PAYMENT_LABELS[product.payment] }}
          <template v-if="product.installments"> · {{ product.installments }} taksite kadar</template>
        </span>
      </p>

      <div class="actions">
        <BaseButton v-if="product.stock <= 0" block disabled>Stokta yok</BaseButton>
        <BaseButton v-else-if="!hasValidSelection" block disabled>Seçenek tükendi</BaseButton>
        <BaseButton v-else-if="atStockLimit" variant="soft" block @click="openMiniCart">
          <BaseIcon name="check" :size="18" /> Sepette · Sepeti gör
        </BaseButton>
        <template v-else>
          <BaseButton block @click="addToCart">
            <BaseIcon name="cart" :size="18" />
            <span v-if="inCartItem">Sepete ekle ({{ inCartItem.quantity }}/{{ product.stock }})</span>
            <span v-else>Sepete ekle</span>
          </BaseButton>
          <BaseButton v-if="inCartItem" variant="soft" @click="openMiniCart">Sepet</BaseButton>
        </template>
        <FavoriteButton
          class="favorite-btn"
          :active="favorites.has(product.id)"
          :title="product.title"
          @toggle="favorites.toggle(product.id)"
        />
      </div>
    </div>

    <div v-else class="direct-payment">
      <p class="direct-title">
        <BaseIcon name="alert" :size="18" />
        <span>Bu ilanda ödeme siteden alınmıyor</span>
      </p>
      <p class="direct-text">
        Araç ve yüksek tutarlı ilanlarda teslimat ile ödeme alıcı ve satıcı arasında yapılır.
      </p>
      <div class="actions">
        <BaseButton to="#satici" variant="soft" block>
          <BaseIcon name="user" :size="16" /> Satıcı bilgisine git
        </BaseButton>
        <FavoriteButton
          class="favorite-btn"
          :active="favorites.has(product.id)"
          :title="product.title"
          @toggle="favorites.toggle(product.id)"
        />
      </div>
    </div>

    <dl>
      <div><dt>Durum</dt><dd>{{ CONDITION_LABELS[product.condition] }}</dd></div>
      <div v-if="product.payment">
        <dt>Stok</dt>
        <dd>{{ product.stock === 1 ? 'Son 1 adet' : `${product.stock} adet` }}</dd>
      </div>
      <div>
        <dt>Marka</dt>
        <dd><NuxtLink :to="`/marka/${product.brand.slug}`">{{ product.brand.name }}</NuxtLink></dd>
      </div>
      <div><dt>Konum</dt><dd>{{ product.district }}, {{ product.city }}</dd></div>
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

.purchase {
  display: grid;
  gap: 10px;
}

.payment-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--info);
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

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.actions .favorite-btn {
  border: 1px solid var(--line);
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
