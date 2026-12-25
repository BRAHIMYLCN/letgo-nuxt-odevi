<script setup lang="ts">
import type { ApiResponse, PaginatedResponse, Product, Seller } from '~/types'

definePageMeta({ validate: (route) => /^s\d+$/.test(String(route.params.id)) })

const route = useRoute()
const api = useApi()
const sellerId = computed(() => String(route.params.id))

const query = computed(() => parseProductQuery(route.query))

const sellerRequest = useAsyncData(
  () => `satici:${sellerId.value}`,
  () => api<ApiResponse<Seller>>(`/sellers/${sellerId.value}`),
)
const productsRequest = useAsyncData(
  () => `satici-ilanlar:${sellerId.value}`,
  () =>
    api<PaginatedResponse<Product>>(`/sellers/${sellerId.value}/products`, {
      query: toQueryParams(query.value),
    }),
  { watch: [query] },
)

await Promise.all([sellerRequest, productsRequest])

if (!sellerRequest.data.value) throw pageError(sellerRequest.error.value?.statusCode)

const seller = computed(() => sellerRequest.data.value!.data)
const result = computed(() => productsRequest.data.value)

watch(
  () => query.value.sayfa,
  () => {
    if (import.meta.client) window.scrollTo({ top: 0 })
  },
)

function changeSort(sirala: string) {
  if (!isSort(sirala)) return
  return navigateTo({ query: toQueryParams({ ...query.value, sirala, sayfa: 1 }) })
}

const linkToPage = (sayfa: number) => ({ query: toQueryParams({ ...query.value, sayfa }) })

usePageSeo({
  title: computed(() => `${seller.value.name} · Satıcı profili`),
  description: `${seller.value.name} tarafından paylaşılan ikinci el ilanları incele.`,
})
</script>

<template>
  <div class="seller-page">
    <BreadcrumbNav :links="[{ label: 'Ana sayfa', to: '/' }]" :current="seller.name" />

    <section class="profile-hero" :class="{ member: seller.kind !== 'bireysel' }">
      <UserAvatar :name="seller.name" />
      <div class="identity">
        <div class="title-row">
          <SectionTitle :level="1">{{ seller.name }}</SectionTitle>
          <BaseBadge v-if="seller.kind !== 'bireysel'" tone="plus">
            {{ SELLER_LABELS[seller.kind] }}
          </BaseBadge>
          <BaseBadge v-if="seller.verified" tone="success">
            <BaseIcon name="shield" :size="12" /> Onaylı satıcı
          </BaseBadge>
        </div>
        <p class="meta">
          <span>Üyelik: {{ seller.memberSince }}</span>
          <span>·</span>
          <span class="stars">
            <StarRating :value="seller.rating" /> {{ formatNumber(seller.rating) }} puan
          </span>
          <template v-if="result">
            <span>·</span>
            <span>{{ formatNumber(result.pagination.total) }} aktif ilan</span>
          </template>
        </p>
      </div>
    </section>

    <div class="toolbar">
      <SectionTitle :level="2">Satıcının ilanları</SectionTitle>
      <BaseSelect
        label="Sıralama"
        :options="SORT_OPTIONS"
        :model-value="query.sirala ?? DEFAULT_SORT"
        @update:model-value="changeSort($event)"
      />
    </div>

    <ProductGrid
      :products="result?.data"
      :pending="productsRequest.status.value === 'pending'"
      :failed="Boolean(productsRequest.error.value)"
      eager
      @retry="productsRequest.refresh()"
    >
      <template #empty>
        <StatusMessage
          v-if="result?.pagination.total"
          title="Bu sayfada ilan yok"
          text="Liste daha kısa."
        >
          <BaseButton :to="linkToPage(1)">İlk sayfaya dön</BaseButton>
        </StatusMessage>
        <StatusMessage
          v-else
          title="Bu satıcının aktif ilanı yok"
          text="Diğer ikinci el ilanlara göz atabilirsin."
        >
          <BaseButton to="/ara">Tüm ilanlara bak</BaseButton>
        </StatusMessage>
      </template>
    </ProductGrid>

    <PaginationNav
      v-if="result && !productsRequest.error.value"
      :page="result.pagination.page"
      :total-pages="result.pagination.totalPages"
      :link-to="linkToPage"
    />
  </div>
</template>

<style scoped>
.seller-page {
  display: grid;
  gap: 20px;
}

.profile-hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding: 22px 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.profile-hero.member {
  border-color: transparent;
  background:
    linear-gradient(var(--surface), var(--surface)) padding-box,
    var(--plus) border-box;
}

.identity {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 14px;
}

.stars {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text);
  font-weight: 600;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
</style>
