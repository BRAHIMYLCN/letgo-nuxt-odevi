<script setup lang="ts">
import type { ApiResponse } from '~/types'

/** Yapışık üst satır (güncel letgo düzeni): logo, arama, konum, favori/sepet simgeleri, pembe Giriş ve kırmızı Sat. */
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
    if (q === typed.value) suggestions.value = data
  } catch {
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
      <AppLogo class="brand" />
      <SearchBar v-model="searchText" class="search-box" :suggestions="suggestions" @search="search" />
      <div class="city">
        <BaseIcon name="pin" :size="18" />
        <BaseSelect v-model="city" label="Konum" :options="cityOptions" />
      </div>

      <div class="actions">
        <NuxtLink
          to="/favoriler"
          class="icon-pill favorites"
          :aria-label="favorites.ids.length ? `Favorilerim, ${favorites.ids.length} ilan` : 'Favorilerim'"
        >
          <BaseIcon name="heart" :size="19" />
          <span v-if="favorites.ids.length" class="badge">{{ favorites.ids.length }}</span>
        </NuxtLink>

        <button
          type="button"
          class="icon-pill cart"
          :aria-label="cart.totalItems ? `Sepetim, ${cart.totalItems} ürün` : 'Sepetim'"
          @click="ui.cartOpen = true"
        >
          <BaseIcon name="cart" :size="19" />
          <span v-if="cart.totalItems" class="badge">{{ cart.totalItems }}</span>
        </button>

        <BaseButton
          v-if="auth.isAuthenticated"
          to="/hesabim"
          variant="soft"
          class="account"
          :aria-label="`Hesabım, ${auth.shortName}`"
        >
          <BaseIcon name="user" :size="17" />
          <span class="text">{{ auth.shortName }}</span>
        </BaseButton>
        <BaseButton
          v-else
          variant="soft"
          class="account"
          aria-label="Giriş yap"
          @click="ui.loginOpen = true"
        >
          <span class="text">Giriş</span>
        </BaseButton>

        <BaseButton to="/ilan-ver" variant="primary" class="sell">
          <BaseIcon name="camera" :size="17" />
          <span>Sat</span>
        </BaseButton>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid rgb(186 214 247 / 60%);
  background: var(--snow-pattern), var(--winter-top);
}

.top {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 70px;
}

.top .menu-button {
  display: none;
}

.brand {
  flex: none;
  margin-right: 6px;
}

.top .search-box {
  flex: 1;
  max-width: 440px;
  min-width: 0;
}

.city {
  position: relative;
  flex: none;
  width: 205px;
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
  border-color: rgb(255 255 255 / 92%);
  background-color: var(--surface);
  box-shadow: 0 2px 10px rgb(30 64 120 / 7%);
  font-weight: 600;
  line-height: 42px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.icon-pill {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid rgb(255 255 255 / 92%);
  border-radius: 50%;
  background: var(--surface);
  box-shadow: 0 2px 8px rgb(30 64 120 / 7%);
  color: var(--text);
  transition: border-color 0.15s, color 0.15s, background 0.15s;
}

.icon-pill:hover {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--primary-btn);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
}

.actions .account,
.actions .sell {
  height: 42px;
  padding-inline: 20px;
  font-size: 14px;
}

.actions .sell {
  padding-inline: 22px;
}

@media (max-width: 1200px) {
  .top {
    gap: 10px;
  }

  .city {
    width: 170px;
  }

  .actions .account,
  .actions .sell {
    padding-inline: 15px;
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

  .top .search-box {
    order: 2;
    flex-basis: 100%;
    max-width: none;
  }

  .city {
    margin-left: auto;
    width: 164px;
  }

  .actions {
    margin-left: 0;
  }
}

@media (max-width: 600px) {
  /* Dar ekranda favoriler, giriş ve Sat mobil menüye taşınır; üstte menü, logo, konum ve sepet kalır */
  .top {
    gap: 6px;
  }

  .brand {
    margin-right: 0;
    font-size: 28px;
  }

  .actions .favorites,
  .actions .account,
  .actions .sell {
    display: none;
  }

  .city {
    flex: 1;
    width: auto;
    min-width: 0;
    max-width: 168px;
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

  .icon-pill {
    width: 40px;
    height: 40px;
  }
}
</style>
