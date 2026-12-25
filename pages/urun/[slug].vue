<script setup lang="ts">
import type { ApiResponse, Product, ProductDetail, Review } from '~/types'

const slug = String(useRoute().params.slug)
const api = useApi()
const path = `/products/${slug}`

const { data, error } = await useAsyncData(`urun:${slug}`, async () => {
  const [detail, reviews, similar] = await Promise.all([
    api<ApiResponse<ProductDetail>>(path),
    api<ApiResponse<Review[]>>(`${path}/reviews`),
    api<ApiResponse<Product[]>>(`${path}/similar`),
  ])
  return { product: detail.data, reviews: reviews.data, similar: similar.data }
})
if (!data.value) throw pageError(error.value?.statusCode)

const { product, reviews, similar } = data.value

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
        <SellerCard class="box" :seller="product.seller" />
      </div>
      <section class="about box">
        <SectionTitle>Açıklama</SectionTitle>
        <p class="description">{{ product.description }}</p>
      </section>
    </div>

    <ReviewList class="box" :reviews="reviews" :rating="product.rating" />
    <ProductSlider title="Benzer ilanlar" :products="similar" />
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
