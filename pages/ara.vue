<script setup lang="ts">
const { query, request, retry } = useProducts()
const { data, status, error } = await request

const title = computed(() => (query.value.q ? `“${query.value.q}” için sonuçlar` : 'Tüm ilanlar'))
usePageSeo({
  title,
  description: 'Kategori, şehir, fiyat ve markaya göre süzülebilen ikinci el ilanlar.',
})
useSeoMeta({
  // Arama sonuçları arama motorunda ayrı sayfa olarak çıkmasın
  robots: () => (query.value.q ? 'noindex' : 'index'),
})
</script>

<template>
  <ProductListing
    :title="title"
    :query="query"
    :result="data ?? undefined"
    :pending="status === 'pending'"
    :failed="Boolean(error)"
    @retry="retry()"
  />
</template>
