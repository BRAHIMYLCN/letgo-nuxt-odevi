<script setup lang="ts">
usePageSeo({
  title: 'Kullanım Koşulları',
  description: 'Platform kullanım ilkeleri, ilan kuralları ve eğitim projesi beyanı.',
})

const links = [{ label: 'Ana sayfa', to: '/' }]

const clauses = [
  {
    title: '1. Platformun kapsamı',
    body: `${SITE_NAME}, alıcıların ve satıcıların ikinci el ürünleri listelemesine, aramasına ve güvenli ödeme adımlarını deneyimlemesine olanak tanıyan bir eğitim uygulamasıdır. Gerçek ticari aracılık veya kargo hizmeti sunulmaz.`,
  },
  {
    title: '2. İlan ve içerik doğruluğu',
    body: 'İlanlarda ürünün durumu (Sıfır, Yeni gibi, İyi, Orta), fiyatı, konumu ve varsa kusurları açıkça belirtilmelidir. Yanıltıcı fiyat veya gerçeğe aykırı görsel kullanımı kabul edilmez.',
  },
  {
    title: '3. Alıcı ve satıcı sorumlulukları',
    body: 'Güvenli ödeme destekleyen ilanlarda işlem adımları platform akışı üzerinden izlenir. Araç gibi yüksek tutarlı ilanlarda ödeme siteden alınmaz; yasal devir ve ödeme sorumluluğu taraflara aittir.',
  },
  {
    title: '4. Fikri mülkiyet ve telif',
    body: 'Bu proje yalnızca Web Programlama dersi için geliştirilmiştir, ticari amaçla kullanılmaz. Örnek metinler özgün olarak yazılmış, ürün görselleri serbest lisanslı veya özgün kaynaklardan seçilmiştir.',
  },
]
</script>

<template>
  <article class="doc-page">
    <BreadcrumbNav :links="links" current="Kullanım Koşulları" />

    <header class="head">
      <SectionTitle :level="1">Kullanım Koşulları</SectionTitle>
      <p>Son güncelleme: 25 Aralık 2026</p>
    </header>

    <section v-for="clause in clauses" :key="clause.title" class="block">
      <SectionTitle :level="2">{{ clause.title }}</SectionTitle>
      <p>{{ clause.body }}</p>
    </section>

    <div class="foot">
      <BaseButton to="/gizlilik" variant="outline">Gizlilik Politikası</BaseButton>
      <BaseButton to="/iade" variant="soft">İade Koşulları</BaseButton>
    </div>
  </article>
</template>

<style scoped>
.doc-page {
  display: grid;
  gap: 18px;
  max-width: 860px;
}

.head {
  display: grid;
  gap: 4px;
}

.head p {
  color: var(--muted);
  font-size: 13px;
}

.block {
  display: grid;
  gap: 8px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.block p {
  color: var(--muted);
  line-height: 1.65;
}

.foot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
