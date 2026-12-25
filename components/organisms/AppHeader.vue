<script setup lang="ts">
import type { ApiResponse } from '~/types'

const catalog = useCatalogStore()
const ui = useUiStore()
const route = useRoute()
const api = useApi()

// ---------- Arama ----------
const queryText = computed(() => parseProductQuery(route.query).q ?? '')
const searchText = ref(queryText.value)
watch(queryText, (value) => (searchText.value = value))

const suggestions = ref<string[]>([])
const typed = useDebounce(searchText)

watch(typed, async (q) => {
  if (q.trim().length < 2) {
    suggestions.value = []
    return
  }
  try {
    const { data } = await api<ApiResponse<string[]>>('/search/suggestions', { query: { q } })
    // Geç gelen eski yanıt, yeni yazılanın önerilerini ezmesin
    if (q === typed.value) suggestions.value = data
  } catch {
    // Öneri gelmezse arama yine çalışır; eski isteğin hatası da yeni önerileri silmez
    if (q === typed.value) suggestions.value = []
  }
})

/** Kutu boşaltılıp gönderilirse arama kalkar; ortada arama yoksa bir şey olmaz. */
function search(q: string) {
  if (!q && !queryText.value) return
  searchText.value = q
  return navigateTo({ path: '/ara', query: toQueryParams({ q, sehir: city.value }) })
}

// ---------- Konum ----------
const LISTING_ROUTES = ['ara', 'kategori-slug', 'marka-slug', 'kampanya-slug']

const cityOptions = computed(() => [
  { value: '', label: 'Tüm Türkiye' },
  ...catalog.cities.map((name) => ({ value: name, label: name })),
])

/** Liste sayfasındaysak o listeyi daraltır, değilsek bütün ilanlara götürür. */
const city = computed({
  get: () => parseProductQuery(route.query).sehir ?? '',
  set: (sehir) => {
    const onListing = LISTING_ROUTES.includes(String(route.name))
    return navigateTo(
      onListing
        ? { query: toQueryParams({ ...parseProductQuery(route.query), sehir, sayfa: 1 }) }
        : { path: '/ara', query: toQueryParams({ sehir }) },
    )
  },
})
</script>

<template>
  <header class="header">
    <div class="container top">
      <IconButton class="menu-button" label="Menüyü aç" @click="ui.menuOpen = true">
        <BaseIcon name="menu" />
      </IconButton>
      <AppLogo />
      <SearchBar v-model="searchText" class="search-box" :suggestions="suggestions" @search="search" />
      <div class="city">
        <BaseIcon name="pin" :size="16" />
        <BaseSelect v-model="city" label="Konum" :options="cityOptions" />
      </div>
    </div>
    <nav class="container categories" aria-label="Kategoriler">
      <NuxtLink
        v-for="category in catalog.categories"
        :key="category.slug"
        :to="`/kategori/${category.slug}`"
      >
        {{ category.name }}
      </NuxtLink>
    </nav>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--surface);
  box-shadow: 0 2px 6px rgb(0 0 0 / 5%);
}

.top {
  display: flex;
  align-items: center;
  gap: 20px;
  height: 70px;
}

.top .menu-button {
  display: none;
}

.top .search-box {
  flex: 1;
}

.city {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--primary-dark);
}

.city :deep(.select) {
  max-width: 150px;
  color: var(--text);
}

.categories {
  display: flex;
  gap: 8px;
  padding-bottom: 12px;
  overflow-x: auto;
  scrollbar-width: none;
}

.categories a {
  flex: none;
  padding: 6px 12px;
  border-radius: 6px;
  background: var(--field);
  font-size: 13px;
}

.categories a:hover,
.categories .router-link-active {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.categories .router-link-active {
  font-weight: 600;
}

@media (max-width: 900px) {
  .top {
    flex-wrap: wrap;
    gap: 10px;
    height: auto;
    padding-block: 10px;
  }

  .top .menu-button {
    display: inline-grid;
    margin-left: -8px;
  }

  .city {
    margin-left: auto;
  }

  .top .search-box {
    order: 1;
    flex-basis: 100%;
  }

  .categories {
    display: none;
  }
}
</style>
