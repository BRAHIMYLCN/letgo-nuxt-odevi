<script setup lang="ts">
import type { ApiResponse, Brand } from '~/types'

// "..%2Fhealth" gibi bir adres API'de başka uca gitmesin
definePageMeta({ validate: (route) => /^[a-z0-9-]+$/.test(String(route.params.slug)) })

const slug = String(useRoute().params.slug)
const api = useApi()

const { query, request, retry } = useProducts({ marka: [slug] })
const [{ data: brand, error: brandError }, { data, status, error }] = await Promise.all([
  useAsyncData(`marka:${slug}`, () => api<ApiResponse<Brand>>(`/brands/${slug}`)),
  request,
])
if (!brand.value) throw pageError(brandError.value?.statusCode)

const name = brand.value.data.name
const title = `${name} ilanları`
const description = `İkinci el ${name} ürünleri: kategori, şehir ve fiyata göre filtrele.`
usePageSeo({ title, description })
</script>

<template>
  <div>
    <BreadcrumbNav class="path" :links="[{ label: 'Ana sayfa', to: '/' }]" :current="name" />
    <ProductListing
      :title="title"
      :query="query"
      :result="data ?? undefined"
      :pending="status === 'pending'"
      :failed="Boolean(error)"
      :locked="['marka']"
      @retry="retry()"
    />
  </div>
</template>

<style scoped>
.path {
  margin-bottom: 14px;
}
</style>
