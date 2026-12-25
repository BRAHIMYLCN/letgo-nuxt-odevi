<script setup lang="ts">
import type { ApiResponse, Product, ProductDetail, Review } from '~/types'

// İlan adresi hep numarayla biter. Uymayan adres API'ye hiç sorulmaz; yoksa
// /urun/featured, API'nin /products/featured ucuna denk gelip sayfayı bozardı.
definePageMeta({ validate: (route) => /^[a-z0-9-]+-\d+$/.test(String(route.params.slug)) })

const slug = String(useRoute().params.slug)
const api = useApi()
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
const { data: similar } = similarRequest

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

    <div class="columns">
      <ImageGallery class="gallery" :images="product.images" :title="product.title" />
      <div class="side">
        <ProductSummary class="box" :product="product" />
        <SellerCard id="satici" class="box anchor-box" :seller="product.seller" />
      </div>
      <section class="about box">
        <SectionTitle>Açıklama</SectionTitle>
        <p class="description">{{ product.description }}</p>
      </section>
    </div>

    <ReviewList v-if="reviews" class="box" :reviews="reviews.data" :rating="product.rating" />
    <StatusMessage v-else title="Yorumlar yüklenemedi" icon="alert">
      <BaseButton @click="retryReviews()">Tekrar dene</BaseButton>
    </StatusMessage>
    <ProductSlider v-if="similar" title="Benzer ilanlar" :products="similar.data" />
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 20px;
}

.page > * {
  min-width: 0;
}

.columns {
  display: grid;
  grid-template-areas:
    'gallery side'
    'about side';
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  grid-template-rows: auto 1fr;
  align-items: start;
  gap: 14px 24px;
}

.gallery {
  grid-area: gallery;
}

.side {
  display: grid;
  grid-area: side;
  gap: 14px;
}

.about {
  grid-area: about;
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

.description {
  margin-top: 8px;
}

@media (max-width: 900px) {
  /* Dar ekranda fiyat ve satıcı açıklamadan önce gelir */
  .columns {
    grid-template-areas: 'gallery' 'side' 'about';
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
  }
}
</style>
