<script setup lang="ts">
import type { FacetOption, Facets, ProductFilters, ProductQuery } from '~/types'

const props = defineProps<{
  query: ProductQuery
  facets?: Facets
  /** Sayfanın kendi filtresi; panelde gösterilmez */
  locked: (keyof ProductFilters)[]
}>()
const emit = defineEmits<{ change: [patch: ProductFilters] }>()

const shows = (field: keyof ProductFilters) => !props.locked.includes(field)

const withAll = (label: string, options: FacetOption[] = []) => [
  { value: '', label },
  ...options.map((o) => ({ value: o.value, label: `${o.label} (${o.count})` })),
]
</script>

<template>
  <div class="panel">
    <BaseSelect
      v-if="shows('kategori')"
      label="Kategori"
      :options="withAll('Tüm kategoriler', facets?.kategori)"
      :model-value="query.kategori ?? ''"
      @update:model-value="emit('change', { kategori: $event })"
    />
    <BaseSelect
      label="Şehir"
      :options="withAll('Tüm şehirler', facets?.sehir)"
      :model-value="query.sehir ?? ''"
      @update:model-value="emit('change', { sehir: $event })"
    />
    <PriceRange :min="query.min" :max="query.max" @apply="emit('change', $event)" />
    <FilterGroup
      v-if="shows('marka') && facets?.marka.length"
      title="Marka"
      :options="facets.marka"
      :model-value="query.marka ?? []"
      @update:model-value="emit('change', { marka: $event })"
    />
    <FilterGroup
      v-if="facets?.durum.length"
      title="Ürün durumu"
      :options="facets.durum"
      :model-value="query.durum ?? []"
      @update:model-value="emit('change', { durum: $event.filter(isCondition) })"
    />
    <div>
      <BaseCheckbox
        v-if="shows('indirimli')"
        label="Yalnız indirimdekiler"
        :model-value="query.indirimli ?? false"
        @update:model-value="emit('change', { indirimli: $event })"
      />
      <BaseCheckbox
        v-if="shows('ucretsizKargo')"
        label="Ücretsiz kargo"
        :model-value="query.ucretsizKargo ?? false"
        @update:model-value="emit('change', { ucretsizKargo: $event })"
      />
    </div>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  gap: 18px;
}

.panel > :deep(.select) {
  width: 100%;
}
</style>
