<script setup lang="ts">
usePageSeo({
  title: 'Hakkımızda',
  description: `${SITE_NAME}, ikinci el ürünlerin güvenle alınıp satıldığı modern pazar yeri deneyimidir.`,
})

const links = [{ label: 'Ana sayfa', to: '/' }]

const highlights = [
  {
    icon: 'shield' as const,
    title: 'Güvenli ödeme koruması',
    text: 'Ödeme tutarı, alıcı ürünü teslim alıp onaylayana kadar güvencede tutulur.',
  },
  {
    icon: 'truck' as const,
    title: 'Anlaşmalı teslimat',
    text: 'Küçük ve orta boy ilanlarda kapına kargo, büyük eşyalarda elden teslim seçeneği.',
  },
  {
    icon: 'pin' as const,
    title: 'Yakınındaki ilanlar',
    text: 'İl ve ilçe filtreleriyle bulunduğun bölgedeki ikinci el ilanlara saniyeler içinde ulaş.',
  },
  {
    icon: 'bolt' as const,
    title: 'Hızlı ve sade arayüz',
    text: 'Karmaşık formlar olmadan aradığın ürüne ulaş, favorile ve tek adımda sepetine ekle.',
  },
]
</script>

<template>
  <div class="info-page">
    <BreadcrumbNav :links="links" current="Hakkımızda" />

    <section class="hero">
      <BaseBadge tone="plus">İkinci el pazar yeri</BaseBadge>
      <SectionTitle :level="1">Kullanmadığın eşyalara ikinci bir hayat</SectionTitle>
      <p class="lead">
        {{ SITE_NAME }}, elektronikten ev eşyasına, araçtan hobi ürünlerine kadar binlerce ikinci
        el ilanı şeffaf fiyat, net ürün durumu ve güvenli ödeme seçenekleriyle bir araya getirir.
      </p>
      <div class="cta">
        <BaseButton to="/ara">İlanları keşfet</BaseButton>
        <BaseButton to="/sss" variant="outline">Sıkça sorulan sorular</BaseButton>
      </div>
    </section>

    <section class="cards" aria-label="Öne çıkan ilkeler">
      <article v-for="item in highlights" :key="item.title" class="card">
        <span class="icon"><BaseIcon :name="item.icon" :size="22" /></span>
        <SectionTitle :level="3">{{ item.title }}</SectionTitle>
        <p>{{ item.text }}</p>
      </article>
    </section>

    <section class="box">
      <SectionTitle>Proje hakkında</SectionTitle>
      <p>
        Bu uygulama Web Programlama dersi dönem ödevi kapsamında Nuxt 3, Vue 3, TypeScript, Pinia,
        Express API ve Firebase teknolojileriyle Atomic Design mimarisi kullanılarak geliştirilmiştir.
        Sitedeki ilanlar, satıcılar, fiyatlar ve ödeme adımları tamamen eğitim amaçlı örnek verilerdir;
        gerçek alım satım veya tahsilat yapılmaz.
      </p>
    </section>
  </div>
</template>

<style scoped>
.info-page {
  display: grid;
  gap: 24px;
}

.hero {
  display: grid;
  justify-items: start;
  gap: 12px;
  padding: 32px 28px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: linear-gradient(120deg, var(--primary-soft), var(--surface) 60%);
}

.lead {
  max-width: 64ch;
  color: var(--muted);
  font-size: 16px;
}

.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.card {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.card p {
  color: var(--muted);
  font-size: 14px;
}

.icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-small);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.box {
  display: grid;
  gap: 10px;
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--muted);
}

@media (max-width: 1200px) {
  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .hero {
    padding: 22px 18px;
  }

  .cards {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
