<script setup lang="ts">
import type { ApiResponse, PaginatedResponse, Product } from '~/types'

const catalog = useCatalogStore()
const api = useApi()

const { data, status, error, refresh } = await useAsyncData(
  'ana-sayfa',
  async () => {
    const [featured, discounted, latest] = await Promise.all([
      api<ApiResponse<Product[]>>('/products/featured'),
      api<PaginatedResponse<Product>>('/products', {
        query: { indirimli: true, sirala: 'indirim', adet: 12 },
      }),
      api<PaginatedResponse<Product>>('/products', { query: { adet: 12 } }),
    ])
    return { featured: featured.data, discounted: discounted.data, latest: latest.data }
  },
  { lazy: true },
)

const retry = () => Promise.all([refresh(), catalog.load()])

const description = 'Telefondan arabaya, mobilyadan oyuncağa ikinci el ilanlar tek yerde.'
useSeoMeta({
  description,
  ogTitle: `${SITE_NAME} · ${SITE_SLOGAN}`,
  ogDescription: description,
})
</script>

<template>
  <div class="home">
    <h1 class="sr-only">{{ SITE_NAME }}: {{ SITE_SLOGAN }}</h1>
    <HeroSlider />

    <section v-if="catalog.categories.length" aria-label="Kategoriler" class="tiles">
      <CategoryTile v-for="category in catalog.categories" :key="category.slug" :category="category" />
    </section>

    <section>
      <SectionTitle class="heading">Öne çıkan ilanlar</SectionTitle>
      <ProductGrid
        :products="data?.featured"
        :pending="status === 'pending'"
        :failed="Boolean(error)"
        @retry="retry()"
      />
    </section>

    <template v-if="data">
      <ProductSlider title="Fiyatı düşenler" :products="data.discounted" />
      <section>
        <SectionTitle class="heading">Yeni eklenenler</SectionTitle>
        <ProductGrid :products="data.latest" />
        <BaseButton to="/ara" variant="soft" class="more">Tüm ilanlara bak</BaseButton>
      </section>
    </template>
  </div>
</template>

<style scoped>
.home {
  --card-width: 250px; /* masaüstünde dörtlü sıra */
  display: grid;
  gap: 28px;
}

/* Izgara çocukları içeriği kadar genişleyip sayfayı taşırmasın */
.home > * {
  min-width: 0;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.home .heading {
  margin-bottom: 12px;
}

.home .more {
  display: flex;
  width: fit-content;
  margin: 20px auto 0;
}

@media (max-width: 900px) {
  .tiles {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 600px) {
  .tiles {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
