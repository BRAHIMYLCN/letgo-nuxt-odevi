<script setup lang="ts">
const catalog = useCatalogStore()
const ui = useUiStore()
const route = useRoute()

// Geri tuşuyla sayfa değişince menü açık kalmasın
watch(
  () => route.fullPath,
  () => (ui.menuOpen = false),
)

// API kapalıyken boş başlık kalmasın diye linki olmayan grup çizilmez
const groups = computed(() =>
  [
    {
      title: 'Keşfet',
      links: [
        { label: 'Ana sayfa', to: '/' },
        { label: 'Tüm ilanlar', to: '/ara' },
      ],
    },
    {
      title: 'Kategoriler',
      links: catalog.categories.map((c) => ({ label: c.name, to: `/kategori/${c.slug}` })),
    },
    {
      title: 'Kampanyalar',
      links: catalog.campaigns.map((c) => ({ label: c.title, to: `/kampanya/${c.slug}` })),
    },
  ].filter((group) => group.links.length),
)
</script>

<template>
  <SideDrawer v-model="ui.menuOpen" title="Menü">
    <nav v-for="group in groups" :key="group.title" class="group" :aria-label="group.title">
      <SectionTitle :level="3" class="heading">{{ group.title }}</SectionTitle>
      <NuxtLink
        v-for="link in group.links"
        :key="link.to"
        :to="link.to"
        @click="ui.menuOpen = false"
      >
        {{ link.label }}
      </NuxtLink>
    </nav>
  </SideDrawer>
</template>

<style scoped>
.group {
  display: grid;
  margin-bottom: 16px;
}

.group a {
  padding: 10px;
  border-radius: var(--radius-small);
}

.group a:hover,
.group .router-link-exact-active {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.group .heading {
  padding: 0 10px 4px;
  color: var(--muted);
}
</style>
