<script setup lang="ts">
import type { ApiResponse, Product } from '~/types'

// Hesap layout'u kullanılır ama auth middleware konmaz: misafir favorileri bozulmasın
definePageMeta({ layout: 'account' })

const favorites = useFavoritesStore()
const api = useApi()

usePageSeo({ title: 'Favorilerim', description: 'Kalbe basarak ayırdığın ilanlar.' })
useSeoMeta({ robots: 'noindex' })

const { data, error, status, execute } = useAsyncData(
  'favoriler',
  async () => {
    const ids = favorites.ids
    if (!ids.length) return { data: [] as Product[] }
    const chunks: number[][] = []
    for (let i = 0; i < ids.length; i += 100) chunks.push(ids.slice(i, i + 100))
    const responses = await Promise.all(
      chunks.map((chunk) =>
        api<ApiResponse<Product[]>>('/products/by-ids', { query: { ids: chunk.join(',') } }),
      ),
    )
    return { data: responses.flatMap((res) => res.data) }
  },
  { immediate: false },
)

// Kayıtlı liste tarayıcıdan okununca ve her değişiklikte ilanlar istenir
watch(
  () => favorites.loaded && favorites.ids,
  (ids) => {
    if (ids) execute()
  },
  { immediate: true },
)

/** Kalbi kaldırılan ilan, cevap beklenmeden listeden düşer. */
const products = computed(() => data.value?.data.filter((p) => favorites.has(p.id)))
</script>

<template>
  <div>
    <SectionTitle :level="1" class="heading">Favorilerim</SectionTitle>
    <ProductGrid
      :products="products"
      :pending="status === 'pending'"
      :failed="Boolean(error)"
      :skeletons="4"
      @retry="execute()"
    >
      <template #empty>
        <StatusMessage
          icon="heart"
          title="Henüz favorin yok"
          text="Beğendiğin ilanın köşesindeki kalbe bas, burada seni beklesin."
        >
          <BaseButton to="/ara">İlanlara bak</BaseButton>
        </StatusMessage>
      </template>
    </ProductGrid>
  </div>
</template>

<style scoped>
.heading {
  margin-bottom: 16px;
}
</style>
