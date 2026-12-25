<script setup lang="ts">
import type { ApiResponse, PaginatedResponse, Product } from '~/types'

const catalog = useCatalogStore()
const api = useApi()

/**
 * Her öne çıkan ilanın ardına iki sıradan ilan koyar.
 * Öne çıkan kart iki sütun kapladığı için dörtlü ızgarada tam bir satır eder.
 */
const mix = (featured: Product[], others: Product[]) =>
  featured.flatMap((product, i) => [product, ...others.slice(i * 2, i * 2 + 2)])

const { data, status, error, refresh } = await useAsyncData(
  'ana-sayfa',
  async () => {
    const products = (query: Record<string, string | number>) =>
      api<PaginatedResponse<Product>>('/products', { query })

    const [featured, plus, discounted, latest] = await Promise.all([
      api<ApiResponse<Product[]>>('/products/featured'),
      products({ satici: 'plus', adet: 8 }),
      products({ indirimli: 'true', sirala: 'indirim', adet: 12 }),
      products({ sirala: 'yeni', adet: 36 }),
    ])
    const others = latest.data.filter((p) => !p.featured)
    return {
      plus: plus.data,
      latest: others.slice(0, 12),
      // Aynı ilan sayfada iki kez çıkmasın diye en yenilerden sonrakiler alınır
      popular: mix(featured.data.slice(0, 6), others.slice(12)),
      discounted: discounted.data,
    }
  },
  { lazy: true },
)

const retry = () => Promise.all([refresh(), catalog.load()])

const description = 'Telefondan arabaya, mobilyadan oyuncağa ikinci el ilanlar tek yerde.'
usePageSeo({ description, image: catalog.banners[0]?.image ?? catalog.campaigns[0]?.image })
</script>

<template>
  <div class="home">
    <h1 class="sr-only">{{ SITE_NAME }}: {{ SITE_SLOGAN }}</h1>
    <HeroSlider />
    <CategoryStrip />
    <PlusStrip v-if="data" :products="data.plus" />

    <section>
      <SectionTitle class="heading">Popüler ikinci el ilanlar</SectionTitle>
      <ProductGrid
        :products="data?.popular"
        :pending="status === 'pending'"
        :failed="Boolean(error)"
        highlight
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
  display: grid;
  gap: 20px;
}

/* Izgara çocukları içeriği kadar genişleyip sayfayı taşırmasın */
.home > * {
  min-width: 0;
}

.home .heading {
  margin-bottom: 12px;
}

.home .more {
  display: flex;
  width: fit-content;
  margin: 20px auto 0;
}

@media (max-width: 600px) {
  .home {
    gap: 16px;
  }
}
</style>
