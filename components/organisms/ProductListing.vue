<script setup lang="ts">
import type { Facets, FilterChip, PaginatedResponse, Product, ProductFilters, ProductQuery } from '~/types'

/** Filtreli liste: kategori, arama, marka ve kampanya sayfaları bunu kullanır. */
const props = withDefaults(
  defineProps<{
    title: string
    titleLevel?: 1 | 2
    query: ProductQuery
    result?: PaginatedResponse<Product> & { facets: Facets }
    pending: boolean
    failed: boolean
    locked?: (keyof ProductFilters)[]
  }>(),
  { titleLevel: 1, result: undefined, locked: () => [] },
)
defineEmits<{ retry: [] }>()

const ui = useUiStore()
const route = useRoute()
onBeforeUnmount(() => (ui.filtersOpen = false))
watch(
  () => route.path,
  () => (ui.filtersOpen = false),
)

// Yeni sayfa baştan okunur; filtre değişince ise ekran yerinde kalır
watch(
  () => props.query.sayfa,
  () => window.scrollTo({ top: 0 }),
)

/** Sayfanın kendi filtresi adrese yazılmaz; o zaten sayfanın yolunda. */
function linkTo(patch: ProductQuery) {
  const next = { ...props.query, ...patch }
  for (const field of props.locked) next[field] = undefined
  return { query: toQueryParams(next) }
}

// Filtre değişince ilk sayfaya dönülür; şehir/kategori değişince bağlı alt filtre temizlenir
function change(patch: ProductQuery) {
  const normalized: ProductQuery = { ...patch, sayfa: 1 }
  if ('sehir' in patch && patch.sehir !== props.query.sehir && !('ilce' in patch)) {
    normalized.ilce = undefined
  }
  if ('kategori' in patch && patch.kategori !== props.query.kategori && !('altKategori' in patch)) {
    normalized.altKategori = undefined
  }
  return navigateTo(linkTo(normalized))
}

const CLEARED: ProductFilters = {
  kategori: undefined,
  altKategori: undefined,
  marka: [],
  sehir: undefined,
  ilce: undefined,
  durum: [],
  min: undefined,
  max: undefined,
  indirimli: false,
  ucretsizKargo: false,
  satici: [],
  odeme: [],
  gun: undefined,
  puan: undefined,
}

const chips = computed<FilterChip[]>(() => {
  const { query, result } = props
  const named = (['kategori', 'altKategori', 'sehir', 'ilce', 'marka', 'durum'] as const).flatMap(
    (field) =>
      [query[field] ?? []].flat().map((value) => ({
        field,
        value,
        label: result?.facets[field].find((o) => o.value === value)?.label ?? value,
      })),
  )
  const others: FilterChip[] = []
  for (const kind of query.satici ?? []) {
    others.push({ field: 'satici', value: kind, label: SELLER_LABELS[kind] })
  }
  for (const kind of query.odeme ?? []) {
    others.push({ field: 'odeme', value: kind, label: PAYMENT_LABELS[kind] })
  }
  if (query.min !== undefined) others.push({ field: 'min', value: '', label: `En az ${formatPrice(query.min)}` })
  if (query.max !== undefined) others.push({ field: 'max', value: '', label: `En çok ${formatPrice(query.max)}` })
  if (query.indirimli) others.push({ field: 'indirimli', value: '', label: 'İndirimdekiler' })
  if (query.ucretsizKargo) others.push({ field: 'ucretsizKargo', value: '', label: 'Ücretsiz kargo' })
  if (query.gun !== undefined) {
    const label = DAY_OPTIONS.find((o) => o.value === String(query.gun))?.label ?? `Son ${query.gun} gün`
    others.push({ field: 'gun', value: String(query.gun), label })
  }
  if (query.puan !== undefined) {
    const label = RATING_OPTIONS.find((o) => o.value === String(query.puan))?.label ?? `${query.puan}+ puan`
    others.push({ field: 'puan', value: String(query.puan), label })
  }
  return [...named, ...others].filter((chip) => !props.locked.includes(chip.field))
})

function removeChip({ field, value }: FilterChip) {
  if (field === 'marka') return change({ marka: props.query.marka?.filter((v) => v !== value) })
  if (field === 'durum') return change({ durum: props.query.durum?.filter((v) => v !== value) })
  if (field === 'satici') return change({ satici: props.query.satici?.filter((v) => v !== value) })
  if (field === 'odeme') return change({ odeme: props.query.odeme?.filter((v) => v !== value) })
  if (field === 'sehir') return change({ sehir: undefined, ilce: undefined })
  if (field === 'kategori') return change({ kategori: undefined, altKategori: undefined })
  return change({ [field]: undefined })
}

const plusHighlights = computed(() =>
  (props.result?.data ?? []).filter((item) => item.seller.kind === 'plus').slice(0, 6),
)

function applyFromPanel() {
  ui.filtersOpen = false
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="listing">
    <aside class="sidebar" aria-label="Filtreler">
      <FilterPanel
        :query="query"
        :facets="result?.facets"
        :locked="locked"
        :has-active-filters="chips.length > 0"
        @change="change"
        @clear="change(CLEARED)"
        @apply="applyFromPanel"
      />
    </aside>

    <section class="results">
      <div class="toolbar-head">
        <SectionTitle :level="titleLevel">{{ title }}</SectionTitle>
      </div>

      <div class="toolbar">
        <p class="total" aria-live="polite">
          <template v-if="result">
            <strong>{{ formatNumber(result.pagination.total) }}</strong> ilan bulundu
          </template>
          <template v-else>&nbsp;</template>
        </p>
        <BaseButton class="filter-button" variant="outline" @click="ui.filtersOpen = true">
          <BaseIcon name="filter" :size="18" /> Filtrele
        </BaseButton>
        <BaseSelect
          label="Sıralama"
          :options="SORT_OPTIONS"
          :model-value="query.sirala ?? DEFAULT_SORT"
          @update:model-value="isSort($event) && change({ sirala: $event })"
        />
      </div>

      <FilterChips :chips="chips" @remove="removeChip" @clear="change(CLEARED)" />

      <!-- Kategori ve arama sayfalarında Plus ilanlar varsa gerçek letgo'daki kompakt Plus şeridi -->
      <PlusStrip v-if="plusHighlights.length && !pending" :products="plusHighlights" compact />

      <h2 class="sr-only">İlan listesi</h2>
      <ProductGrid
        class="listing-grid"
        :products="result?.data"
        :pending="pending"
        :failed="failed"
        highlight
        eager
        @retry="$emit('retry')"
      >
        <template #empty>
          <StatusMessage v-if="result?.pagination.total" title="Bu sayfada ilan yok" text="Liste daha kısa.">
            <BaseButton :to="linkTo({ sayfa: 1 })">İlk sayfaya dön</BaseButton>
          </StatusMessage>
          <StatusMessage v-else title="Uygun ilan bulunamadı" text="Farklı bir kelime ya da daha az filtre dene.">
            <BaseButton v-if="chips.length" @click="change(CLEARED)">Filtreleri temizle</BaseButton>
            <BaseButton v-else to="/ara">Tüm ilanlara bak</BaseButton>
          </StatusMessage>
        </template>
      </ProductGrid>

      <PaginationNav
        v-if="result && !failed"
        :page="result.pagination.page"
        :total-pages="result.pagination.totalPages"
        :link-to="(sayfa) => linkTo({ sayfa })"
      />
    </section>

    <SideDrawer v-model="ui.filtersOpen" title="Filtrele" side="right">
      <FilterPanel
        :query="query"
        :facets="result?.facets"
        :locked="locked"
        :has-active-filters="chips.length > 0"
        @change="change"
        @clear="change(CLEARED)"
        @apply="applyFromPanel"
      />
      <template #footer>
        <BaseButton block @click="ui.filtersOpen = false">
          {{ result ? `${formatNumber(result.pagination.total)} ilanı göster` : 'İlanları göster' }}
        </BaseButton>
      </template>
    </SideDrawer>
  </div>
</template>

<style scoped>
.listing {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  align-items: start;
  gap: 20px;
}

.results {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.toolbar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Gerçek letgo kategori üst özet kutusu */
.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.total {
  flex: 1;
  min-width: 0;
  color: var(--muted);
  font-size: 14px;
}

.total strong {
  color: var(--text);
}

.toolbar .filter-button {
  display: none;
}

/* 1440px masaüstünde sağ sütunda 4 standart kart + öne çıkanlarda 2 sütun */
.listing-grid {
  --card-width: 222px;
  --card-photo: 215px;
}

@media (max-width: 1200px) {
  .listing {
    grid-template-columns: 235px minmax(0, 1fr);
    gap: 16px;
  }

  .listing-grid {
    --card-width: 210px;
  }
}

@media (max-width: 900px) {
  .listing {
    grid-template-columns: minmax(0, 1fr);
  }

  .sidebar {
    display: none;
  }

  .toolbar .filter-button {
    display: inline-flex;
    height: 40px;
  }
}

@media (max-width: 600px) {
  .toolbar {
    flex-wrap: wrap;
    padding: 10px 12px;
  }

  .total {
    flex-basis: 100%;
  }

  .toolbar > :not(.total) {
    flex: 1;
  }
}
</style>
