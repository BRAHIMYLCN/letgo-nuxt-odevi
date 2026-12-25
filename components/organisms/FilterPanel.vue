<script setup lang="ts">
import type { FacetOption, Facets, PaymentKind, ProductFilters, ProductQuery, SellerKind } from '~/types'

/** Gerçek letgo düzeninde ayrı kutulu filtre paneli: açık alt kategori listesi, il/ilçe, Yeni rozetli toggle kartları ve Temizle/Uygula çubuğu. */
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
const emit = defineEmits<{ change: [patch: ProductFilters]; clear: []; apply: [] }>()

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

const PAYMENT_OPTIONS: FacetOption[] = (Object.entries(PAYMENT_LABELS) as [PaymentKind, string][]).map(
  ([value, label]) => ({ value, label, count: 0 }),
)

function hasSeller(kind: SellerKind) {
  return (props.query.satici ?? []).includes(kind)
}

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

    <!-- Gerçek letgo'daki iç çerçeveli + Yeni rozetli toggle satırları ve Temizle/Uygula düğmeleri -->
    <section
      v-if="shows('satici') || shows('indirimli') || shows('ucretsizKargo')"
      class="box toggles-box"
    >
      <div v-if="shows('satici')" class="toggle-card">
        <span class="toggle-title">Plus İlanlar <BaseBadge tone="new">Yeni</BaseBadge></span>
        <BaseToggle
          label="Plus İlanlar"
          class="compact-toggle"
          :model-value="hasSeller('plus')"
          @update:model-value="toggleSeller('plus', $event)"
        />
      </div>

      <div v-if="shows('satici')" class="toggle-card">
        <span class="toggle-title">Kurumsal Satıcı <BaseBadge tone="new">Yeni</BaseBadge></span>
        <BaseToggle
          label="Kurumsal Satıcı"
          class="compact-toggle"
          :model-value="hasSeller('kurumsal')"
          @update:model-value="toggleSeller('kurumsal', $event)"
        />
      </div>

      <div v-if="shows('indirimli')" class="toggle-card">
        <span class="toggle-title">İndirimli İlanlar</span>
        <BaseToggle
          label="İndirimli İlanlar"
          class="compact-toggle"
          :model-value="query.indirimli ?? false"
          @update:model-value="emit('change', { indirimli: $event })"
        />
      </div>

      <div v-if="shows('ucretsizKargo')" class="toggle-card">
        <span class="toggle-title">Ücretsiz Kargo</span>
        <BaseToggle
          label="Ücretsiz Kargo"
          class="compact-toggle"
          :model-value="query.ucretsizKargo ?? false"
          @update:model-value="emit('change', { ucretsizKargo: $event })"
        />
      </div>

      <div class="dual-actions">
        <BaseButton
          variant="outline"
          class="dual-btn clear-pill"
          :disabled="!hasActiveFilters"
          @click="emit('clear')"
        >
          Temizle
        </BaseButton>
        <BaseButton class="dual-btn" @click="emit('apply')">
          Uygula
        </BaseButton>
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

.toggles-box {
  gap: 8px;
}

.toggle-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border: 1px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--surface);
}

.toggle-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}

/* BaseToggle etiket metni zaten soldaki başlıkta gösterildiğinden yalnız switch kalır */
.compact-toggle {
  width: auto;
  flex: none;
}

.compact-toggle :deep(.label) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.dual-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding-top: 6px;
}

.dual-actions .dual-btn {
  height: 36px;
  padding: 0 12px;
  font-size: 13px;
}

.dual-actions .clear-pill {
  border-color: var(--primary-dark);
  color: var(--primary-dark);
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
</style>
