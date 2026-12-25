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

    <section class="editorial" aria-label="Platform bilgisi">
      <div class="editorial-item">
        <SectionTitle :level="2">İkinci Elde Güvenli Alışveriş</SectionTitle>
        <p>
          Telefon, elektronik, ev eşyası, motosiklet ve spor kategorilerinde doğrulanmış satıcıların
          ilanlarını filtreleyerek karşılaştırabilir; <strong>Güvenli Ödeme</strong> ve
          <strong>Elden Teslim, Kartla Öde</strong> destekli ürünlerde taksit ve alıcı korumasıyla
          sipariş oluşturabilirsin.
        </p>
      </div>
      <div class="editorial-item">
        <SectionTitle :level="2">Hızlı Arama ve Kolay İlan Yönetimi</SectionTitle>
        <p>
          İl, ilçe, marka, ürün durumu ve fiyat aralığına göre saniyeler içinde aradığın ilana ulaş;
          beğendiklerini favorilerine ekle, sepetini cihazlar arasında eşitle ve kullanmadığın
          eşyalarını <NuxtLink to="/ilan-ver">hemen ilan ver</NuxtLink> ekranından vitrine taşı.
        </p>
      </div>
    </section>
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

.editorial {
  display: grid;
  gap: 16px;
  margin-top: 12px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.editorial-item {
  display: grid;
  gap: 6px;
}

.editorial-item p {
  color: var(--muted);
  font-size: 13.5px;
  line-height: 1.65;
}

.editorial-item a {
  color: var(--primary-dark);
  font-weight: 600;
  text-decoration: underline;
}

@media (max-width: 600px) {
  .home {
    gap: 16px;
  }
}
</style>
