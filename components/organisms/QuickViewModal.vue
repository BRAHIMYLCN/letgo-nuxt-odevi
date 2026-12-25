<script setup lang="ts">
/** İlan kartından açılan hızlı ürün önizleme penceresi (Quick View). */
const ui = useUiStore()
const { store: cart, add, openMiniCart } = useCart()
const favorites = useFavorites()
const route = useRoute()

const dialog = useTemplateRef('dialog')
const product = computed(() => ui.quickViewProduct)

const groups = computed(() =>
  product.value ? [...new Set(product.value.variants.map((v) => v.group))] : [],
)
const variantsOf = (group: string) =>
  product.value ? product.value.variants.filter((v) => v.group === group) : []

const selected = reactive<Record<string, string>>({})

watch(
  product,
  (next) => {
    for (const key of Object.keys(selected)) delete selected[key]
    if (next) {
      for (const group of [...new Set(next.variants.map((v) => v.group))]) {
        selected[group] = next.variants.find((v) => v.group === group && v.inStock)?.id ?? ''
      }
      dialog.value?.showModal()
    } else {
      dialog.value?.close()
    }
  },
  // İçerik v-if="product" ile DOM'a yerleştikten sonra açılır; tarayıcı ilk odağı doğru seçer
  { flush: 'post' },
)

watch(
  () => route.fullPath,
  () => (ui.quickViewProduct = null),
)

const selectedVariants = computed(() =>
  product.value ? product.value.variants.filter((v) => selected[v.group] === v.id) : [],
)
const hasValidSelection = computed(() =>
  groups.value.every((group) => Boolean(selected[group])),
)
const extra = computed(() => selectedVariants.value.reduce((sum, v) => sum + v.priceDiff, 0))
const price = computed(() => (product.value ? product.value.price + extra.value : 0))
const oldPrice = computed(() =>
  product.value?.oldPrice ? product.value.oldPrice + extra.value : null,
)
const discount = computed(() => discountPercent(price.value, oldPrice.value))
const totalInCart = computed(() =>
  product.value ? cart.quantityOfProduct(product.value.id) : 0,
)
const atLimit = computed(() =>
  Boolean(product.value && totalInCart.value >= product.value.stock),
)

function close() {
  ui.quickViewProduct = null
}

function addToCart() {
  if (!product.value || product.value.stock <= 0 || !hasValidSelection.value) return
  add(product.value, selectedVariants.value)
}

function showCart() {
  close()
  openMiniCart()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="modal"
    :aria-label="product ? `${product.title} hızlı önizleme` : 'Hızlı önizleme'"
    @close="close"
    @click.self="close"
  >
    <div v-if="product" class="panel">
      <header class="head">
        <SectionTitle :level="2">Hızlı önizleme</SectionTitle>
        <IconButton label="Kapat" @click="close">
          <BaseIcon name="close" />
        </IconButton>
      </header>

      <div class="body">
        <div class="photo">
          <ProductImage :src="product.images[0] ?? ''" :alt="product.title" eager />
        </div>

        <div class="info">
          <div class="badges">
            <BaseBadge v-if="product.seller.kind !== 'bireysel'" tone="plus">
              {{ SELLER_LABELS[product.seller.kind] }}
            </BaseBadge>
            <BaseBadge v-if="discount" tone="discount">%{{ discount }} indirim</BaseBadge>
            <BaseBadge v-if="product.freeShipping" tone="success">
              <BaseIcon name="truck" :size="12" /> Ücretsiz kargo
            </BaseBadge>
          </div>

          <SectionTitle :level="2">{{ product.title }}</SectionTitle>
          <PriceTag :price="price" :old-price="oldPrice" size="large" />
          <p class="meta">
            {{ CONDITION_LABELS[product.condition] }} · {{ product.district }}, {{ product.city }} ·
            <NuxtLink :to="`/satici/${product.seller.id}`" class="seller-link" @click="close">
              {{ product.seller.name }}
            </NuxtLink>
          </p>
          <p class="desc">{{ product.description }}</p>

          <VariantPicker
            v-for="group in groups"
            :key="group"
            v-model="selected[group]!"
            :group="group"
            :variants="variantsOf(group)"
          />

          <div class="actions">
            <template v-if="product.payment">
              <BaseButton v-if="product.stock <= 0" block disabled>Stokta yok</BaseButton>
              <BaseButton v-else-if="!hasValidSelection" block disabled>Seçenek tükendi</BaseButton>
              <BaseButton v-else-if="atLimit" variant="soft" block @click="showCart">
                <BaseIcon name="check" :size="18" /> Sepette · Sepeti gör
              </BaseButton>
              <BaseButton v-else block @click="addToCart">
                <BaseIcon name="cart" :size="18" />
                <span v-if="totalInCart">Sepete ekle ({{ totalInCart }}/{{ product.stock }})</span>
                <span v-else>Sepete ekle</span>
              </BaseButton>
            </template>
            <p v-else class="no-pay">
              <BaseIcon name="alert" :size="16" /> Bu ilanda ödeme siteden alınmıyor.
            </p>
            <FavoriteButton
              class="fav"
              :active="favorites.has(product.id)"
              :title="product.title"
              @toggle="favorites.toggle(product.id)"
            />
          </div>

          <BaseButton :to="`/urun/${product.slug}`" variant="outline" block @click="close">
            İlan detayına git
          </BaseButton>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.modal {
  width: min(760px, calc(100vw - 24px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: var(--surface);
  color: inherit;
  box-shadow: var(--shadow);
  overflow: hidden;
}

.modal::backdrop {
  background: rgb(0 0 0 / 50%);
}

.panel {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 32px);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px 10px 20px;
  border-bottom: 1px solid var(--line);
}

.body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 20px;
  padding: 20px;
  overflow-y: auto;
}

.photo {
  aspect-ratio: 4 / 3;
  min-height: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--field);
  overflow: hidden;
}

.photo :deep(img) {
  min-height: 0;
}

.info {
  display: grid;
  align-content: start;
  gap: 10px;
  min-width: 0;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.meta {
  color: var(--muted);
  font-size: 13px;
}

.seller-link {
  color: var(--primary-dark);
  font-weight: 600;
  text-decoration: underline;
}

.desc {
  color: var(--muted);
  font-size: 14px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.actions .fav {
  border: 1px solid var(--line);
}

.no-pay {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: var(--radius-small);
  background: var(--field);
  color: var(--muted);
  font-size: 13px;
}

@media (max-width: 720px) {
  .body {
    grid-template-columns: minmax(0, 1fr);
    padding: 16px;
  }
}
</style>
