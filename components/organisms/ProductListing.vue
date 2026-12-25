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
onBeforeUnmount(() => (ui.filtersOpen = false))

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

// Filtre değişince ilk sayfaya dönülür
const change = (patch: ProductQuery) => navigateTo(linkTo({ ...patch, sayfa: 1 }))

const CLEARED: ProductFilters = {
  kategori: undefined,
  marka: [],
  sehir: undefined,
  durum: [],
  min: undefined,
  max: undefined,
  indirimli: false,
  ucretsizKargo: false,
}

const chips = computed<FilterChip[]>(() => {
  const { query, result } = props
  const named = (['kategori', 'sehir', 'marka', 'durum'] as const).flatMap((field) =>
    [query[field] ?? []].flat().map((value) => ({
      field,
      value,
      label: result?.facets[field].find((o) => o.value === value)?.label ?? value,
    })),
  )
  const others: FilterChip[] = []
  if (query.min !== undefined) others.push({ field: 'min', value: '', label: `En az ${formatPrice(query.min)}` })
  if (query.max !== undefined) others.push({ field: 'max', value: '', label: `En çok ${formatPrice(query.max)}` })
  if (query.indirimli) others.push({ field: 'indirimli', value: '', label: 'İndirimdekiler' })
  if (query.ucretsizKargo) others.push({ field: 'ucretsizKargo', value: '', label: 'Ücretsiz kargo' })
  return [...named, ...others].filter((chip) => !props.locked.includes(chip.field))
})

function removeChip({ field, value }: FilterChip) {
  if (field === 'marka') return change({ marka: props.query.marka?.filter((v) => v !== value) })
  if (field === 'durum') return change({ durum: props.query.durum?.filter((v) => v !== value) })
  return change({ [field]: undefined })
}
</script>

<template>
  <div class="listing">
    <aside class="sidebar" aria-label="Filtreler">
      <FilterPanel :query="query" :facets="result?.facets" :locked="locked" @change="change" />
    </aside>

    <section class="results">
      <div class="toolbar">
        <div>
          <SectionTitle :level="titleLevel">{{ title }}</SectionTitle>
          <p class="total" aria-live="polite">
            {{ result ? `${formatNumber(result.pagination.total)} ilan` : '\u00a0' }}
          </p>
        </div>
        <BaseButton class="filter-button" variant="outline" @click="ui.filtersOpen = true">
          <BaseIcon name="filter" :size="18" /> Filtrele
        </BaseButton>
        <BaseSelect
          label="Sıralama"
          :options="SORT_OPTIONS"
          :model-value="query.sirala ?? 'yeni'"
          @update:model-value="isSort($event) && change({ sirala: $event })"
        />
      </div>

      <FilterChips :chips="chips" @remove="removeChip" @clear="change(CLEARED)" />

      <h2 class="sr-only">İlan listesi</h2>
      <ProductGrid
        :products="result?.data"
        :pending="pending"
        :failed="failed"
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
      <FilterPanel :query="query" :facets="result?.facets" :locked="locked" @change="change" />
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
  grid-template-columns: 240px minmax(0, 1fr);
  align-items: start;
  gap: 24px;
}

.sidebar {
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.results {
  display: grid;
  gap: 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.toolbar > :first-child {
  flex: 1;
  min-width: 0;
}

.total {
  color: var(--muted);
  font-size: 14px;
}

.toolbar .filter-button {
  display: none;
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
  }

  .toolbar > :first-child {
    flex-basis: 100%;
  }

  .toolbar > :not(:first-child) {
    flex: 1;
  }
}
</style>
