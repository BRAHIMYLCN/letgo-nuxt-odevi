<script setup lang="ts">
const catalog = useCatalogStore()
const favorites = useFavoritesStore()
const cart = useCartStore()
const auth = useAuthStore()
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
      title: 'Kısayollar',
      links: [
        auth.isAuthenticated
          ? { label: `Hesabım (${auth.shortName})`, to: '/hesabim', count: 0 }
          : { label: 'Giriş Yap / Kayıt Ol', to: '/giris', count: 0 },
        { label: 'İlan Ver (Sat)', to: '/ilan-ver', count: 0 },
        { label: 'Favorilerim', to: '/favoriler', count: favorites.ids.length },
        { label: 'Sepetim', to: '/sepet', count: cart.totalItems },
      ],
    },
    {
      title: 'Keşfet',
      links: [
        { label: 'Ana sayfa', to: '/', count: 0 },
        { label: 'Tüm ilanlar', to: '/ara', count: 0 },
      ],
    },
    {
      title: 'Kategoriler',
      links: catalog.categories.map((c) => ({ label: c.name, to: `/kategori/${c.slug}`, count: 0 })),
    },
    {
      title: 'Kampanyalar',
      links: catalog.campaigns.map((c) => ({ label: c.title, to: `/kampanya/${c.slug}`, count: 0 })),
    },
    {
      title: 'Yardım ve Kurumsal',
      links: [
        { label: 'Hakkımızda', to: '/hakkimizda', count: 0 },
        { label: 'Sıkça Sorulan Sorular', to: '/sss', count: 0 },
        { label: 'İletişim', to: '/iletisim', count: 0 },
        { label: 'Gizlilik Politikası', to: '/gizlilik', count: 0 },
        { label: 'İade ve Değişim', to: '/iade', count: 0 },
        { label: 'Kullanım Koşulları', to: '/kullanim-kosullari', count: 0 },
      ],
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
        <span>{{ link.label }}</span>
        <span v-if="link.count" class="count">{{ link.count }}</span>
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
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

.count {
  min-width: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--primary-dark);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}
</style>
