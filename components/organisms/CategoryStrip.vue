<script setup lang="ts">
/** Ana sayfadaki "Trend kategoriler" sırası */
const catalog = useCatalogStore()
</script>

<template>
  <ScrollRow v-if="catalog.categories.length" title="Trend kategoriler" class="strip">
    <li v-for="category in catalog.categories" :key="category.slug">
      <CategoryTile :category="category" />
    </li>
  </ScrollRow>
</template>

<style scoped>
.strip {
  --item-width: 161px;
}

@media (max-width: 600px) {
  .strip {
    --item-width: 128px;
  }
}
</style>
