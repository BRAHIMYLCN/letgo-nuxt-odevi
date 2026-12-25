<script setup lang="ts">
const slug = String(useRoute().params.slug)
const catalog = useCatalogStore()

const category = catalog.findCategory(slug)
if (!category) throw pageError(catalog.categories.length ? 404 : 503)

const { query, request, retry } = useProducts({ kategori: category.slug })
const { data, status, error } = await request

const title = `${category.name} ilanları`
const description = `İkinci el ${category.name.toLocaleLowerCase('tr')} ilanları: şehir, fiyat, marka ve duruma göre filtrele.`
usePageSeo({ title, description, image: category.image })
</script>

<template>
  <div>
    <BreadcrumbNav class="path" :links="[{ label: 'Ana sayfa', to: '/' }]" :current="category!.name" />
    <ProductListing
      :title="title"
      :query="query"
      :result="data ?? undefined"
      :pending="status === 'pending'"
      :failed="Boolean(error)"
      :locked="['kategori']"
      @retry="retry()"
    />
  </div>
</template>

<style scoped>
.path {
  margin-bottom: 14px;
}
</style>
