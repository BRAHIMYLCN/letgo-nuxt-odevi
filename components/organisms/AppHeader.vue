<script setup lang="ts">
import type { ApiResponse } from '~/types'

/** Yapışık üst satır: logo, arama, konum, favoriler, sepet, giriş, sat. */
const catalog = useCatalogStore()
const favorites = useFavoritesStore()
const cart = useCartStore()
const auth = useAuthStore()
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
        ? { query: toQueryParams({ ...parseProductQuery(route.query), sehir, ilce: '', sayfa: 1 }) }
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
        <BaseIcon name="pin" :size="18" />
        <BaseSelect v-model="city" label="Konum" :options="cityOptions" />
      </div>
      <BaseButton
        to="/favoriler"
        variant="soft"
        class="favorites"
        :aria-label="favorites.ids.length ? `Favorilerim, ${favorites.ids.length} ilan` : 'Favorilerim'"
      >
        <BaseIcon name="heart" :size="18" />
        <span class="text">Favoriler</span>
        <span v-if="favorites.ids.length" class="count">
          {{ favorites.ids.length }}<span class="sr-only"> ilan</span>
        </span>
      </BaseButton>
      <BaseButton
        variant="outline"
        class="cart"
        :aria-label="cart.totalItems ? `Sepetim, ${cart.totalItems} ürün` : 'Sepetim'"
        @click="ui.cartOpen = true"
      >
        <BaseIcon name="cart" :size="18" />
        <span class="text">Sepet</span>
        <span v-if="cart.totalItems" class="count">
          {{ cart.totalItems }}<span class="sr-only"> ürün</span>
        </span>
      </BaseButton>
      <BaseButton
        v-if="auth.isAuthenticated"
        to="/hesabim"
        variant="soft"
        class="account"
        :aria-label="`Hesabım, ${auth.shortName}`"
      >
        <BaseIcon name="user" :size="18" />
        <span class="text">{{ auth.shortName }}</span>
      </BaseButton>
      <BaseButton
        v-else
        variant="soft"
        class="account"
        aria-label="Giriş yap"
        @click="ui.loginOpen = true"
      >
        <BaseIcon name="user" :size="18" />
        <span class="text">Giriş</span>
      </BaseButton>
      <BaseButton to="/ilan-ver" variant="primary" class="sell">
        <BaseIcon name="plus" :size="18" />
        <span>Sat</span>
      </BaseButton>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.top {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 72px;
}

.top .menu-button {
  display: none;
}

.top .search-box {
  flex: 1;
  min-width: 0;
}

.city {
  position: relative;
  flex: none;
  width: 180px;
}

.city > svg {
  position: absolute;
  top: 13px;
  left: 14px;
  color: var(--primary);
  pointer-events: none;
}

.city :deep(.select) {
  width: 100%;
  height: 44px;
  padding-left: 40px;
  line-height: 42px;
}

.top .favorites,
.top .cart,
.top .account,
.top .sell {
  height: 44px;
  padding-inline: 13px;
}

.top .sell {
  padding-inline: 16px;
}

.count {
  min-width: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--primary-dark);
  color: #fff;
  font-size: 12px;
  line-height: 20px;
  text-align: center;
}

@media (max-width: 1200px) {
  .city {
    width: 152px;
  }

  .favorites .text,
  .cart .text {
    display: none;
  }

  .top .favorites,
  .top .cart {
    padding-inline: 11px;
  }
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

  .account .text {
    display: none;
  }

  .top .account {
    padding-inline: 11px;
  }
}

@media (max-width: 600px) {
  /* Dar ekranda favoriler, giriş ve Sat mobil menüye taşınır; üstte menü, logo, konum ve sepet kalır */
  .top {
    gap: 6px;
  }

  .top .favorites,
  .top .account,
  .top .sell {
    display: none;
  }

  .top :deep(.logo) {
    font-size: 28px;
  }

  .city {
    flex: 1;
    width: auto;
    min-width: 0;
    max-width: 164px;
  }

  .city :deep(.select) {
    height: 40px;
    padding: 0 26px 0 32px;
    font-size: 13px;
    line-height: 38px;
  }

  .city > svg {
    top: 11px;
    left: 10px;
  }

  .top .cart {
    gap: 5px;
    height: 40px;
    padding: 0 10px;
  }
}
</style>
