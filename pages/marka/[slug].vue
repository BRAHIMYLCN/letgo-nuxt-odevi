<script setup lang="ts">
import type { ApiResponse, Brand } from '~/types'

const slug = String(useRoute().params.slug)
const api = useApi()

const { query, request } = useProducts({ marka: [slug] })
const [{ data: brand, error: brandError }, { data, status, error, refresh }] = await Promise.all([
  useAsyncData(`marka:${slug}`, () => api<ApiResponse<Brand>>(`/brands/${slug}`)),
  request,
])
if (!brand.value) throw pageError(brandError.value?.statusCode)

const name = brand.value.data.name
const title = `${name} ilanları`
const description = `İkinci el ${name} ürünleri: kategori, şehir ve fiyata göre filtrele.`
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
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
      @retry="refresh()"
    />
  </div>
</template>

<style scoped>
.path {
  margin-bottom: 14px;
}
</style>
