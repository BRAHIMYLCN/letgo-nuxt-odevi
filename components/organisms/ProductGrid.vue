<script setup lang="ts">
import type { Product } from '~/types'

/** İlan ızgarası; yükleniyor, hata ve boş durumlarını da kendisi gösterir. */
withDefaults(
  defineProps<{
    products?: Product[]
    pending?: boolean
    failed?: boolean
    skeletons?: number
    /** İlk satırın resimleri hemen yüklensin */
    eager?: boolean
    /** Öne çıkan ilanlar iki sütun kaplar */
    highlight?: boolean
  }>(),
  { products: undefined, skeletons: 8 },
)
defineEmits<{ retry: [] }>()
const { has, toggle } = useFavorites()
const ui = useUiStore()
</script>

<template>
  <StatusMessage
    v-if="failed"
    icon="alert"
    title="İlanlar yüklenemedi"
    text="Sunucuya ulaşılamadı. Biraz sonra tekrar dene."
  >
    <BaseButton @click="$emit('retry')">Tekrar dene</BaseButton>
  </StatusMessage>

  <ul v-else-if="!products" class="grid" aria-label="İlanlar yükleniyor" aria-busy="true">
    <li v-for="n in skeletons" :key="n"><ProductCardSkeleton /></li>
  </ul>

  <slot v-else-if="!products.length" name="empty">
    <StatusMessage title="Burada henüz ilan yok" />
  </slot>

  <ul v-else class="grid" :class="{ pending }" :aria-busy="pending">
    <li
      v-for="(product, index) in products"
      :key="product.id"
      :class="{ wide: highlight && product.featured }"
    >
      <ProductCard
        :product="product"
        :eager="eager && index < 4"
        :favorite="has(product.id)"
        @toggle-favorite="toggle(product.id)"
        @quick-view="ui.quickViewProduct = product"
      />
    </li>
  </ul>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(var(--card-width, 245px), 1fr));
  grid-auto-flow: dense; /* geniş kartın yanında boşluk kalırsa sonraki ilan doldurur */
  gap: 16px;
  transition: opacity 0.15s;
}

.grid > li {
  min-width: 0;
}

.wide {
  grid-column: span 2;
}

.pending {
  opacity: 0.5;
}

@media (max-width: 600px) {
  .grid {
    --card-photo: 160px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}
</style>
