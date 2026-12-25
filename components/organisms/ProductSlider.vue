<script setup lang="ts">
import type { Product } from '~/types'

/** Yatay kayan ilan şeridi */
defineProps<{ title: string; products: Product[] }>()
const track = useTemplateRef('track')

const slide = (direction: 1 | -1) => {
  const el = track.value
  el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
}
</script>

<template>
  <section v-if="products.length">
    <div class="head">
      <SectionTitle>{{ title }}</SectionTitle>
      <div class="arrows">
        <IconButton label="Geri kaydır" @click="slide(-1)"><BaseIcon name="chevron-left" /></IconButton>
        <IconButton label="İleri kaydır" @click="slide(1)"><BaseIcon name="chevron-right" /></IconButton>
      </div>
    </div>
    <ul ref="track" class="track">
      <li v-for="product in products" :key="product.id"><ProductCard :product="product" /></li>
    </ul>
  </section>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
}

.arrows {
  display: flex;
  gap: 8px;
}

.arrows > * {
  border: 1px solid var(--line);
}

/* Üst ve alt boşluk, kart üzerine gelince çıkan gölge kesilmesin diye */
.track {
  display: flex;
  gap: 14px;
  margin-inline: -4px;
  padding: 10px 4px 26px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}

.track li {
  flex: 0 0 220px;
  scroll-snap-align: start;
}

@media (max-width: 600px) {
  .arrows {
    display: none;
  }

  .track li {
    flex-basis: 165px;
  }
}
</style>
