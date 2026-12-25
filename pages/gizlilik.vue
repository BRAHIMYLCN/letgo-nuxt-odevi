<script setup lang="ts">
usePageSeo({
  title: 'Gizlilik Politikası',
  description: 'Kişisel verilerin korunması, yerel depolama ve ödeme güvenliği ilkeleri.',
})

const links = [{ label: 'Ana sayfa', to: '/' }]

const sections = [
  {
    title: '1. Hangi bilgiler işlenir?',
    body: 'Misafir olarak gezerken favori listesi, sepet ve teslimat adresi yalnızca kendi tarayıcının yerel depolamasında (localStorage) tutulur. Üyelik açıldığında ad, e-posta, adres ve sipariş kayıtları kullanıcıya özel bulut veritabanında saklanır.',
  },
  {
    title: '2. Kart bilgilerinin gizliliği',
    body: 'Ödeme adımı tamamen simülasyondur. Girilen kart numarası, son kullanma tarihi ve güvenlik kodu (CVC) hiçbir zaman saklanmaz ve herhangi bir sunucuya iletilmez. Sipariş özetinde yalnızca kartın son 4 hanesi gösterilir.',
  },
  {
    title: '3. Veri erişimi ve güvenlik kuralları',
    body: 'Her kullanıcı yalnızca kendi profil, sepet, favori, adres ve sipariş kayıtlarına erişebilir. Ürün yorumları herkese açık alanlarıyla listelenir; silme ve düzenleme yalnızca ilgili kullanıcıya aittir.',
  },
  {
    title: '4. Tarayıcı depolaması ve silme hakkı',
    body: 'Tarayıcı verilerini temizleyerek misafir sepetini, favorilerini ve yerel adreslerini dilediğin zaman silebilirsin. Bu proje eğitim amaçlıdır ve üçüncü taraflarla reklam ya da analiz verisi paylaşılmaz.',
  },
]
</script>

<template>
  <article class="doc-page">
    <BreadcrumbNav :links="links" current="Gizlilik Politikası" />

    <header class="head">
      <SectionTitle :level="1">Gizlilik Politikası</SectionTitle>
      <p>Son güncelleme: 25 Aralık 2026</p>
    </header>

    <section v-for="section in sections" :key="section.title" class="block">
      <SectionTitle :level="2">{{ section.title }}</SectionTitle>
      <p>{{ section.body }}</p>
    </section>

    <div class="foot">
      <p>Gizlilikle ilgili soruların için iletişim formunu kullanabilirsin.</p>
      <BaseButton to="/iletisim" variant="soft">İletişim sayfası</BaseButton>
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
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-radius: var(--radius);
  background: var(--field);
  font-size: 14px;
}
</style>
