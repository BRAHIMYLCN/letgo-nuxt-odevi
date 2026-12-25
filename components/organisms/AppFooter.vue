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
      title: 'Kampanyalar',
      links: catalog.campaigns.map((c) => ({ label: c.title, to: `/kampanya/${c.slug}` })),
    },
    {
      title: 'Keşfet',
      links: [
        { label: 'Ana sayfa', to: '/' },
        { label: 'Tüm ilanlar', to: '/ara' },
        { label: 'İndirimdekiler', to: '/ara?indirimli=true' },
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
          Web Programlama dersi için yapılmış bir öğrenci projesidir. İlanlar, satıcılar ve fiyatlar
          örnektir, gerçek alışveriş yapılmaz.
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
  grid-template-columns: 1.4fr 2fr 1fr 1fr;
  gap: 32px 60px;
  padding-block: 36px;
}

.about p {
  margin-top: 12px;
  color: var(--muted);
  font-size: 13px;
}

.wide :deep(ul) {
  columns: 2;
}

.bar {
  height: 12px;
  background: var(--primary);
}

@media (max-width: 900px) {
  .inner {
    grid-template-columns: 1fr 1fr;
  }

  .about,
  .wide {
    grid-column: 1 / -1;
  }
}
</style>
