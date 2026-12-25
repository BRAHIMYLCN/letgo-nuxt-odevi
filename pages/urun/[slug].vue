<script setup lang="ts">
import type { ApiResponse, Product, ProductDetail, Review } from '~/types'

// İlan adresi hep numarayla biter. Uymayan adres API'ye hiç sorulmaz; yoksa
// /urun/featured, API'nin /products/featured ucuna denk gelip sayfayı bozardı.
definePageMeta({ validate: (route) => /^[a-z0-9-]+-\d+$/.test(String(route.params.slug)) })

const slug = String(useRoute().params.slug)
const api = useApi()
const reviewsStore = useReviewsStore()
const path = `/products/${slug}`

// Üçü aynı anda istenir. Yalnız ilanın kendisi zorunlu; yorumlar ya da
// benzer ilanlar gelmezse sayfa yine açılır.
const detailRequest = useAsyncData(`urun:${slug}`, () => api<ApiResponse<ProductDetail>>(path))
const reviewRequest = useAsyncData(`yorumlar:${slug}`, () =>
  api<ApiResponse<Review[]>>(`${path}/reviews`),
)
const similarRequest = useAsyncData(`benzer:${slug}`, () =>
  api<ApiResponse<Product[]>>(`${path}/similar`),
)
await Promise.all([detailRequest, reviewRequest, similarRequest])

const { data: detail, error } = detailRequest
if (!detail.value) throw pageError(error.value?.statusCode)

const product = detail.value.data
const { data: reviews, refresh: retryReviews } = reviewRequest
const { data: similar, error: similarError, refresh: retrySimilar } = similarRequest

const groups = [...new Set(product.variants.map((v) => v.group))]
const selected = reactive<Record<string, string>>(
  Object.fromEntries(
    groups.map((group) => [
      group,
      product.variants.find((v) => v.group === group && v.inStock)?.id ?? '',
    ]),
  ),
)
const selectedVariants = computed(() =>
  product.variants.filter((v) => selected[v.group] === v.id),
)
const hasValidSelection = computed(() => groups.every((group) => Boolean(selected[group])))

function onSelectVariant(group: string, variantId: string) {
  selected[group] = variantId
}

// Üst özet ile alt yorum listesi aynı toplam puan ve yorum sayısını göstersin
const liveReviewStats = computed(() => {
  const apiList = reviews.value?.data ?? []
  const userList = reviewsStore.forProduct(product.id)
  const totalCount = apiList.length + userList.length
  if (!totalCount) return { rating: product.rating, count: product.reviewCount }
  const sum =
    apiList.reduce((acc, item) => acc + item.rating, 0) +
    userList.reduce((acc, item) => acc + item.rating, 0)
  return {
    rating: Math.round((sum / totalCount) * 10) / 10,
    count: totalCount,
  }
})

const links = [
  { label: 'Ana sayfa', to: '/' },
  { label: product.category.name, to: `/kategori/${product.category.slug}` },
]

usePageSeo({
  title: `${product.title}, ${formatPrice(product.price)}`,
  description: product.description,
  image: product.images[0],
})
</script>

<template>
  <div class="page">
    <BreadcrumbNav :links="links" :current="product.title" />

    <!-- Güncel letgo düzeni: solda (%65) koyu galeri + fiyat/özellik/açıklama kartı, sağda (%35) sabit satıcı + eylem kutusu -->
    <div class="columns">
      <div class="main-col">
        <ImageGallery :images="product.images" :title="product.title" />
        <ProductSummary
          :product="product"
          :selected="selected"
          :rating="liveReviewStats.rating"
          :review-count="liveReviewStats.count"
          @select="onSelectVariant"
        />
      </div>

      <div class="side-col">
        <ProductPurchaseBox
          :product="product"
          :selected-variants="selectedVariants"
          :has-valid-selection="hasValidSelection"
        />
      </div>
    </div>

    <ReviewList
      v-if="reviews"
      class="box"
      :reviews="reviews.data"
      :rating="product.rating"
      :product-id="product.id"
      :product-slug="product.slug"
      :product-title="product.title"
    />
    <StatusMessage v-else title="Yorumlar yüklenemedi" icon="alert">
      <BaseButton @click="retryReviews()">Tekrar dene</BaseButton>
    </StatusMessage>

    <ProductSlider v-if="similar" title="İlgini çekebilecek diğer ilanlar" :products="similar.data" />
    <StatusMessage v-else-if="similarError" title="Benzer ilanlar yüklenemedi" icon="alert">
      <BaseButton variant="soft" @click="retrySimilar()">Tekrar dene</BaseButton>
    </StatusMessage>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 18px;
}

.page > * {
  min-width: 0;
}

.columns {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(300px, 380px);
  align-items: start;
  gap: 20px;
}

.main-col {
  display: grid;
  gap: 16px;
  min-width: 0;
}

.side-col {
  position: sticky;
  top: 86px;
  min-width: 0;
}

.box {
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

@media (max-width: 1200px) {
  .columns {
    grid-template-columns: minmax(0, 1.55fr) minmax(270px, 320px);
    gap: 16px;
  }
}

@media (max-width: 900px) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }

  .side-col {
    position: static;
  }
}
</style>
