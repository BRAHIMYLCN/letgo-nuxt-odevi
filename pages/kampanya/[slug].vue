<script setup lang="ts">
import type { ProductFilters } from '~/types'

const slug = String(useRoute().params.slug)
const catalog = useCatalogStore()

const campaign = catalog.findCampaign(slug)
if (!campaign) throw pageError(catalog.campaigns.length ? 404 : 503)

const locked = Object.keys(campaign.filter) as (keyof ProductFilters)[]
const { query, request, retry } = useProducts(campaign.filter)
const { data, status, error } = await request

usePageSeo({ title: campaign.title, description: campaign.subtitle, image: campaign.image })
</script>

<template>
  <div>
    <div class="banner" :style="{ '--from': campaign!.colors[0], '--to': campaign!.colors[1] }">
      <h1 class="name">{{ campaign!.title }}</h1>
      <p>{{ campaign!.subtitle }}</p>
    </div>
    <ProductListing
      title="Kampanyadaki ilanlar"
      :title-level="2"
      :query="query"
      :result="data ?? undefined"
      :pending="status === 'pending'"
      :failed="Boolean(error)"
      :locked="locked"
      @retry="retry()"
    />
  </div>
</template>

<style scoped>
.banner {
  margin-bottom: 20px;
  padding: 28px;
  border-radius: 16px;
  background: linear-gradient(100deg, var(--from) 45%, var(--to));
  color: #fff;
  font-weight: 500;
}

.name {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.2;
}
</style>
