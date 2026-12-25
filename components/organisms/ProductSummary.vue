<script setup lang="ts">
import type { ProductDetail } from '~/types'

/** Ürün sayfası sol ana bilgi kartı (güncel letgo düzeni): büyük siyah fiyat, başlık, konum/tarih, yeşil/beyaz avantaj şeritleri, kopyalanabilir İlan No, 2 sütunlu özellikler ve açıklama. */
const props = withDefaults(
  defineProps<{
    product: ProductDetail
    selected: Record<string, string>
    rating?: number
    reviewCount?: number
  }>(),
  { rating: undefined, reviewCount: undefined },
)

const emit = defineEmits<{ select: [group: string, variantId: string] }>()
const toast = useToast()

const groups = computed(() => [...new Set(props.product.variants.map((v) => v.group))])
const variantsOf = (group: string) => props.product.variants.filter((v) => v.group === group)

const selectedVariants = computed(() =>
  props.product.variants.filter((v) => props.selected[v.group] === v.id),
)
const extra = computed(() => selectedVariants.value.reduce((sum, v) => sum + v.priceDiff, 0))
const price = computed(() => props.product.price + extra.value)
const oldPrice = computed(() => props.product.oldPrice && props.product.oldPrice + extra.value)
const discount = computed(() => discountPercent(price.value, oldPrice.value))

const shownRating = computed(() => props.rating ?? props.product.rating)
const shownReviewCount = computed(() => props.reviewCount ?? props.product.reviewCount)

async function copyListingId() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(String(props.product.id))
    toast.show(`İlan no (#${props.product.id}) kopyalandı`, 'info')
  } catch {
    toast.show(`İlan no: #${props.product.id}`, 'info')
  }
}
</script>

<template>
  <article class="summary-card">
    <header class="top-row">
      <div class="price-col">
        <div class="price-line">
          <PriceTag :price="price" :old-price="oldPrice" size="large" />
          <BaseBadge v-if="discount" tone="discount">%{{ discount }} indirim</BaseBadge>
          <BaseBadge v-if="product.installments" tone="info">{{ product.installments }} Taksit</BaseBadge>
        </div>
        <SectionTitle :level="1" class="title">{{ product.title }}</SectionTitle>
      </div>

      <div class="meta-col">
        <span class="place">
          <BaseIcon name="pin" :size="15" /> {{ product.district }}, {{ product.city }}
        </span>
        <span class="date">{{ formatDate(product.createdAt) }}</span>
        <a v-if="shownReviewCount" href="#yorumlar" class="rating">
          <StarRating :value="shownRating" />
          {{ formatNumber(shownRating) }} ({{ shownReviewCount }})
        </a>
      </div>
    </header>

    <div class="promo-stack">
      <a v-if="product.payment" href="#satici" class="promo-green">
        <span class="promo-icon green-icon">
          <BaseIcon :name="product.payment === 'guvenli' ? 'shield' : 'card'" :size="18" />
        </span>
        <span class="promo-body">
          <strong>Banka veya kredi kartı ile ödeme avantajı!</strong>
          <span class="promo-pill-row">
            <span class="red-cta-pill">{{ PAYMENT_LABELS[product.payment] }}</span>
            <span v-if="product.installments" class="promo-sub">
              {{ product.installments }} taksit imkânı
            </span>
          </span>
        </span>
        <BaseIcon name="chevron-right" :size="16" class="promo-arrow" />
      </a>

      <NuxtLink to="/iade" class="promo-white">
        <span class="promo-icon neutral-icon">
          <BaseIcon name="shield" :size="18" />
        </span>
        <span class="promo-body">
          <strong>Alıcı Koruması ve Kolay İade</strong>
          <span class="promo-sub">Teslimat onayına kadar güvence ve iade koşullarını incele</span>
        </span>
        <BaseBadge tone="new">Yeni</BaseBadge>
        <BaseIcon name="chevron-right" :size="16" class="promo-arrow" />
      </NuxtLink>
    </div>

    <div v-if="groups.length" class="variants">
      <VariantPicker
        v-for="group in groups"
        :key="group"
        :model-value="selected[group] ?? ''"
        :group="group"
        :variants="variantsOf(group)"
        @update:model-value="emit('select', group, $event)"
      />
    </div>

    <section class="section">
      <SectionTitle :level="2">İlan Özellikleri</SectionTitle>
      <dl class="specs">
        <div>
          <dt>İlan No</dt>
          <dd>
            <button
              type="button"
              class="copy-id"
              :aria-label="`İlan numarası ${product.id} kopyala`"
              @click="copyListingId"
            >
              <BaseIcon name="box" :size="14" />
              <span>{{ product.id }}</span>
            </button>
          </dd>
        </div>
        <div><dt>Durum</dt><dd>{{ CONDITION_LABELS[product.condition] }}</dd></div>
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
        <div><dt>Alt Kategori</dt><dd>{{ product.subcategory.name }}</dd></div>
        <div><dt>Ödeme</dt><dd>{{ product.payment ? PAYMENT_LABELS[product.payment] : 'Elden / doğrudan' }}</dd></div>
        <div v-if="product.payment">
          <dt>Stok</dt>
          <dd>{{ product.stock === 1 ? 'Son 1 adet' : `${product.stock} adet` }}</dd>
        </div>
        <div><dt>Kargo</dt><dd>{{ product.freeShipping ? 'Ücretsiz kargo' : 'Alıcı öder' }}</dd></div>
      </dl>
    </section>

    <section class="section">
      <SectionTitle :level="2">İlan Açıklaması</SectionTitle>
      <p class="description">{{ product.description }}</p>
    </section>
  </article>
</template>

<style scoped>
.summary-card {
  display: grid;
  gap: 18px;
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.top-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 20px;
}

.price-col {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.price-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.title {
  color: var(--text);
  font-size: 18px;
  font-weight: 600;
}

.meta-col {
  display: grid;
  justify-items: end;
  gap: 4px;
  color: var(--muted);
  font-size: 13px;
}

.place {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text);
  font-weight: 500;
}

.rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text);
  font-weight: 600;
}

.promo-stack {
  display: grid;
  gap: 10px;
}

.promo-green,
.promo-white {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius);
  transition: border-color 0.15s, filter 0.15s;
}

.promo-green {
  background: var(--success-soft);
}

.promo-green:hover {
  filter: brightness(0.98);
}

.promo-white {
  border: 1px solid var(--line);
  background: var(--surface);
}

.promo-white:hover {
  border-color: var(--primary);
}

.promo-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: var(--radius-small);
}

.green-icon {
  background: rgb(20 122 70 / 12%);
  color: var(--success);
}

.neutral-icon {
  background: var(--field);
  color: var(--text);
}

.promo-body {
  display: grid;
  flex: 1;
  gap: 4px;
  min-width: 0;
}

.promo-body strong {
  color: var(--text);
  font-size: 13.5px;
  font-weight: 700;
}

.promo-pill-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.red-cta-pill {
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--primary-btn);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.promo-sub {
  color: var(--muted);
  font-size: 12.5px;
}

.promo-arrow {
  flex: none;
  color: var(--muted);
}

.variants {
  display: grid;
  gap: 12px;
}

.section {
  display: grid;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.specs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 28px;
  font-size: 13.5px;
}

.specs div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-block: 10px;
  border-bottom: 1px solid #f0f2f5;
}

.specs dt {
  color: var(--muted);
}

.specs dd {
  font-weight: 600;
  text-align: right;
}

.specs dd a {
  color: var(--primary-dark);
  text-decoration: underline;
}

.copy-id {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text);
  font-weight: 700;
}

.copy-id:hover {
  background: var(--field);
  color: var(--primary-dark);
}

.description {
  color: var(--text);
  font-size: 14.5px;
  line-height: 1.65;
}

@media (max-width: 600px) {
  .summary-card {
    padding: 16px;
  }

  .meta-col {
    justify-items: start;
  }

  .specs {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
