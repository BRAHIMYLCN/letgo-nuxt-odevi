<script setup lang="ts">
import type { Product } from '~/types'

/** Plus satıcıların ilanları; renk geçişli zemin üzerinde yatay kayar. */
defineProps<{ products: Product[] }>()
</script>

<template>
  <section v-if="products.length" class="strip" aria-labelledby="plus-baslik">
    <div class="intro">
      <SectionTitle id="plus-baslik">Plus satıcılar</SectionTitle>
      <p>İlanlarını özenle hazırlayan, mesajlara çabuk dönen satıcılar.</p>
      <NuxtLink :to="{ path: '/ara', query: { satici: 'plus' } }" class="all">
        Tümünü gör <BaseIcon name="chevron-right" :size="14" />
      </NuxtLink>
    </div>
    <ul>
      <li v-for="product in products" :key="product.id"><PlusCard :product="product" /></li>
    </ul>
  </section>
</template>

<style scoped>
.strip {
  display: flex;
  gap: 20px;
  padding: 20px;
  border-radius: var(--radius);
  background: var(--plus);
}

.intro {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 10px;
  flex: 0 0 210px;
  color: var(--plus-text);
}

.intro p {
  font-size: 14px;
}

.all {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: 999px;
  background: var(--plus-text);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

ul {
  display: flex;
  flex: 1;
  gap: 12px;
  min-width: 0;
  overflow-x: auto;
  border-radius: var(--radius);
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}

li {
  flex: 0 0 240px;
  height: 210px;
  scroll-snap-align: start;
}

@media (max-width: 600px) {
  .strip {
    flex-direction: column;
    gap: 14px;
    padding: 16px;
  }

  .intro {
    flex-basis: auto;
  }

  ul {
    flex: none;
  }

  li {
    flex-basis: 210px;
    height: 180px;
  }
}
</style>
