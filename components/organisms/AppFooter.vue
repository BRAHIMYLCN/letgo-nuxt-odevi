<script setup lang="ts">
const catalog = useCatalogStore()

// Listesi gelmeyen sütun çizilmez, altı boş başlık kalmasın
const columns = computed(() =>
  [
    {
      title: 'Kategoriler',
      links: catalog.categories.map((c) => ({ label: c.name, to: `/kategori/${c.slug}` })),
    },
    {
      title: 'Keşfet',
      links: [
        { label: 'Ana sayfa', to: '/' },
        { label: 'Tüm ilanlar', to: '/ara' },
        { label: 'İndirimdekiler', to: '/ara?indirimli=true' },
        { label: 'Ücretsiz kargo', to: '/ara?ucretsizKargo=true' },
        ...catalog.campaigns.slice(0, 2).map((c) => ({ label: c.title, to: `/kampanya/${c.slug}` })),
      ],
    },
    {
      title: SITE_NAME,
      links: [
        { label: 'Hakkımızda', to: '/hakkimizda' },
        { label: 'Sıkça Sorulan Sorular', to: '/sss' },
        { label: 'İletişim', to: '/iletisim' },
        { label: 'Sepetim', to: '/sepet' },
        { label: 'Favorilerim', to: '/favoriler' },
      ],
    },
    {
      title: 'Yasal ve Güvenlik',
      links: [
        { label: 'Gizlilik Politikası', to: '/gizlilik' },
        { label: 'İade ve Değişim Koşulları', to: '/iade' },
        { label: 'Kullanım Koşulları', to: '/kullanim-kosullari' },
      ],
    },
  ].filter((column) => column.links.length > 0),
)
</script>

<template>
  <footer class="footer">
    <div class="container inner">
      <div class="about">
        <AppLogo />
        <p>
          İkinci el ilanları güvenle keşfet. Web Programlama dersi için geliştirilmiş öğrenci
          projesidir; ilanlar ve ödemeler örnektir, gerçek alışveriş yapılmaz.
        </p>
        <p class="trust">
          <BaseIcon name="shield" :size="15" /> Güvenli ödeme koruması
        </p>
      </div>
      <FooterColumn
        v-for="column in columns"
        :key="column.title"
        :title="column.title"
        :links="column.links"
        :class="{ wide: column.links.length > 6 }"
      />
    </div>
    <div class="bottom">
      <div class="container bottom-inner">
        <span>© 2026 {{ SITE_NAME }} · Eğitim projesi</span>
        <nav aria-label="Yasal bağlantılar">
          <NuxtLink to="/gizlilik">Gizlilik</NuxtLink>
          <NuxtLink to="/iade">İade</NuxtLink>
          <NuxtLink to="/kullanim-kosullari">Kullanım Koşulları</NuxtLink>
        </nav>
      </div>
    </div>
    <div class="bar" />
  </footer>
</template>

<style scoped>
.footer {
  margin-top: 48px;
  border-top: 1px solid var(--line);
  background: var(--surface);
}

.inner {
  display: grid;
  grid-template-columns: 1.35fr 1.6fr 1fr 1fr 1fr;
  gap: 28px 36px;
  padding-block: 36px;
}

.about p {
  margin-top: 12px;
  color: var(--muted);
  font-size: 13px;
}

.trust {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: var(--radius-small);
  background: var(--success-soft);
  color: var(--success);
  font-weight: 600;
}

.wide :deep(ul) {
  columns: 2;
}

.bottom {
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 13px;
}

.bottom-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-block: 14px;
}

.bottom-inner nav {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.bottom-inner nav a:hover {
  color: var(--primary-dark);
}

.bar {
  height: 10px;
  background: var(--primary);
}

@media (max-width: 1200px) {
  .inner {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .about {
    grid-column: 1 / -1;
  }
}

@media (max-width: 900px) {
  .inner {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wide {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
}
</style>
