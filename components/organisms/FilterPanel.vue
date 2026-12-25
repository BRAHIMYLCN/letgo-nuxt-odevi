<script setup lang="ts">
import type { FacetOption, Facets, PaymentKind, ProductFilters, ProductQuery, SellerKind } from '~/types'

/** Gerçek letgo düzeninde ayrı kutulu filtre paneli: açık alt kategori listesi, il/ilçe, fiyat, anahtarlar. */
const props = withDefaults(
  defineProps<{
    query: ProductQuery
    facets?: Facets
    /** Sayfanın kendi filtresi; panelde gösterilmez */
    locked: (keyof ProductFilters)[]
    hasActiveFilters?: boolean
  }>(),
  { facets: undefined, hasActiveFilters: false },
)
const emit = defineEmits<{ change: [patch: ProductFilters]; clear: [] }>()

const shows = (field: keyof ProductFilters) => !props.locked.includes(field)

const withAll = (label: string, options: FacetOption[] = []) => [
  { value: '', label },
  ...options.map((o) => ({ value: o.value, label: `${o.label} (${o.count})` })),
]

const districtOptions = computed(() =>
  props.query.sehir && props.facets?.ilce.length
    ? withAll('İlçe seçin', props.facets.ilce)
    : [{ value: '', label: 'İlçe seçin' }],
)

const SELLER_OPTIONS: FacetOption[] = (Object.entries(SELLER_LABELS) as [SellerKind, string][]).map(
  ([value, label]) => ({ value, label, count: 0 }),
)

const PAYMENT_OPTIONS: FacetOption[] = (Object.entries(PAYMENT_LABELS) as [PaymentKind, string][]).map(
  ([value, label]) => ({ value, label, count: 0 }),
)

function toggleSeller(kind: SellerKind, checked: boolean) {
  const current = props.query.satici ?? []
  const next = checked ? [...new Set([...current, kind])] : current.filter((item) => item !== kind)
  emit('change', { satici: next })
}

function togglePayment(kind: PaymentKind, checked: boolean) {
  const current = props.query.odeme ?? []
  const next = checked ? [...new Set([...current, kind])] : current.filter((item) => item !== kind)
  emit('change', { odeme: next })
}
</script>

<template>
  <div class="panel">
    <section
      v-if="shows('kategori') || (shows('altKategori') && facets?.altKategori.length)"
      class="box"
    >
      <SectionTitle :level="3">Kategoriler</SectionTitle>
      <BaseSelect
        v-if="shows('kategori')"
        label="Kategori"
        :options="withAll('Tüm kategoriler', facets?.kategori)"
        :model-value="query.kategori ?? ''"
        @update:model-value="emit('change', { kategori: $event || undefined, altKategori: undefined })"
      />

      <!-- Alt kategoriler gerçek letgo'daki gibi adetleriyle doğrudan tıklanabilir liste olarak görünür -->
      <ul v-if="shows('altKategori') && facets?.altKategori.length" class="sub-list">
        <li>
          <button
            type="button"
            class="sub-btn"
            :class="{ active: !query.altKategori }"
            @click="emit('change', { altKategori: undefined })"
          >
            Tümü
          </button>
        </li>
        <li v-for="sub in facets.altKategori" :key="sub.value">
          <button
            type="button"
            class="sub-btn"
            :class="{ active: query.altKategori === sub.value }"
            @click="emit('change', { altKategori: query.altKategori === sub.value ? undefined : sub.value })"
          >
            <span>{{ sub.label }}</span>
            <span class="sub-count">({{ sub.count }})</span>
          </button>
        </li>
      </ul>
    </section>

    <section v-if="shows('sehir') || shows('ilce')" class="box">
      <SectionTitle :level="3">Konum</SectionTitle>
      <BaseSelect
        v-if="shows('sehir')"
        label="Şehir"
        :options="withAll('İl seçin', facets?.sehir)"
        :model-value="query.sehir ?? ''"
        @update:model-value="emit('change', { sehir: $event || undefined, ilce: undefined })"
      />
      <BaseSelect
        v-if="shows('ilce')"
        label="İlçe"
        :options="districtOptions"
        :model-value="query.ilce ?? ''"
        :disabled="!query.sehir || !facets?.ilce.length"
        class="district-select"
        @update:model-value="emit('change', { ilce: $event || undefined })"
      />
    </section>

    <section v-if="shows('indirimli') || shows('ucretsizKargo')" class="box">
      <SectionTitle :level="3">Hızlı filtreler</SectionTitle>
      <div v-if="shows('indirimli')" class="toggle-row">
        <BaseToggle
          label="İndirimli ilanlar"
          :model-value="query.indirimli ?? false"
          @update:model-value="emit('change', { indirimli: $event })"
        />
      </div>
      <div v-if="shows('ucretsizKargo')" class="toggle-row">
        <BaseToggle
          label="Ücretsiz kargo"
          :model-value="query.ucretsizKargo ?? false"
          @update:model-value="emit('change', { ucretsizKargo: $event })"
        />
      </div>
    </section>

    <section v-if="shows('min') || shows('max')" class="box">
      <PriceRange :min="query.min" :max="query.max" @apply="emit('change', $event)" />
    </section>

    <section v-if="shows('marka') && facets?.marka.length" class="box">
      <FilterGroup
        title="Marka"
        :options="facets.marka"
        :model-value="query.marka ?? []"
        @update:model-value="emit('change', { marka: $event })"
      />
    </section>

    <section v-if="shows('durum') && facets?.durum.length" class="box">
      <FilterGroup
        title="Ürün durumu"
        :options="facets.durum"
        :model-value="query.durum ?? []"
        @update:model-value="emit('change', { durum: $event.filter(isCondition) })"
      />
    </section>

    <section v-if="shows('satici')" class="box">
      <SectionTitle :level="3">Satıcı türü</SectionTitle>
      <BaseCheckbox
        v-for="option in SELLER_OPTIONS"
        :key="option.value"
        :label="option.label"
        :model-value="(query.satici ?? []).includes(option.value as SellerKind)"
        @update:model-value="toggleSeller(option.value as SellerKind, $event)"
      />
    </section>

    <section v-if="shows('odeme')" class="box">
      <SectionTitle :level="3">Ödeme yöntemi</SectionTitle>
      <BaseCheckbox
        v-for="option in PAYMENT_OPTIONS"
        :key="option.value"
        :label="option.label"
        :model-value="(query.odeme ?? []).includes(option.value as PaymentKind)"
        @update:model-value="togglePayment(option.value as PaymentKind, $event)"
      />
    </section>

    <section v-if="shows('gun') || shows('puan')" class="box">
      <SectionTitle :level="3">Tarih ve puan</SectionTitle>
      <BaseSelect
        v-if="shows('gun')"
        label="İlan tarihi"
        :options="DAY_OPTIONS"
        :model-value="query.gun ? String(query.gun) : ''"
        @update:model-value="emit('change', { gun: $event ? Number($event) : undefined })"
      />
      <BaseSelect
        v-if="shows('puan')"
        label="Satıcı puanı"
        :options="RATING_OPTIONS"
        :model-value="query.puan ? String(query.puan) : ''"
        @update:model-value="emit('change', { puan: $event ? Number($event) : undefined })"
      />
    </section>

    <BaseButton v-if="hasActiveFilters" variant="outline" block class="clear-btn" @click="emit('clear')">
      Filtreleri temizle
    </BaseButton>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  gap: 12px;
}

.box {
  display: grid;
  gap: 10px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.box :deep(.select) {
  width: 100%;
  border-radius: var(--radius-small);
}

.box :deep(.district-select:disabled) {
  background-color: var(--field);
  color: var(--muted);
  opacity: 0.72;
  cursor: not-allowed;
}

.sub-list {
  display: grid;
  gap: 2px;
}

.sub-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: var(--radius-small);
  background: transparent;
  color: var(--text);
  font-size: 13.5px;
  text-align: left;
  transition: background 0.12s, color 0.12s;
}

.sub-btn:hover {
  background: var(--field);
}

.sub-btn.active {
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 600;
}

.sub-count {
  color: var(--muted);
  font-size: 12.5px;
}

.sub-btn.active .sub-count {
  color: var(--primary-dark);
}

.clear-btn {
  border-color: var(--primary-dark);
  color: var(--primary-dark);
}
</style>
