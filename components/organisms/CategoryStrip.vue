<script setup lang="ts">
/** Ana sayfadaki "Trend Kategoriler" sırası */
const catalog = useCatalogStore()
</script>

<template>
  <ScrollRow v-if="catalog.categories.length" title="Trend Kategoriler" class="strip">
    <li v-for="category in catalog.categories" :key="category.slug">
      <CategoryTile :category="category" />
    </li>
  </ScrollRow>
</template>

<style scoped>
.strip {
  --item-width: 152px;
}

@media (max-width: 600px) {
  .strip {
    --item-width: 132px;
  }
}
</style>
