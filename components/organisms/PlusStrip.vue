<script setup lang="ts">
import type { Product } from '~/types'

/** Gerçek letgo düzeninde "Plus Platinum İlanları" şeridi: başlık üst solda, Tümünü Gör üst sağda. */
defineProps<{ products: Product[] }>()
</script>

<template>
  <section v-if="products.length" class="strip" aria-labelledby="plus-baslik">
    <header class="head">
      <SectionTitle id="plus-baslik">Plus Platinum İlanları</SectionTitle>
      <NuxtLink :to="{ path: '/ara', query: { satici: 'plus' } }" class="all">
        Tümünü Gör
      </NuxtLink>
    </header>

    <div class="row">
      <NuxtLink to="/ilan-ver" class="promo">
        <span class="promo-badge">Plus</span>
        <strong>Plus Platinum'a geç, ilanın burada yayınlansın!</strong>
        <span class="promo-cta">İlan ver <BaseIcon name="chevron-right" :size="14" /></span>
      </NuxtLink>

      <ul>
        <li v-for="product in products" :key="product.id"><PlusCard :product="product" /></li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.strip {
  display: grid;
  gap: 14px;
  padding: 18px 20px 20px;
  border-radius: var(--radius);
  background: var(--plus);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.all {
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--plus-btn);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.all:hover {
  filter: brightness(0.94);
}

.row {
  display: flex;
  gap: 12px;
  min-width: 0;
}

.promo {
  display: flex;
  flex: 0 0 176px;
  flex-direction: column;
  justify-content: space-between;
  height: 196px;
  padding: 16px 14px;
  border-radius: var(--radius);
  background: linear-gradient(160deg, #dce4ff 0%, #f4dcff 100%);
  color: var(--plus-text);
}

.promo-badge {
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--surface);
  font-size: 11.5px;
  font-weight: 800;
}

.promo strong {
  font-size: 14px;
  line-height: 1.35;
}

.promo-cta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
}

ul {
  display: flex;
  flex: 1;
  gap: 12px;
  min-width: 0;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}

li {
  flex: 0 0 196px;
  height: 196px;
  scroll-snap-align: start;
}

@media (max-width: 600px) {
  .strip {
    padding: 14px;
  }

  .row {
    flex-direction: column;
  }

  .promo {
    flex: none;
    height: auto;
    gap: 8px;
  }

  li {
    flex-basis: 172px;
    height: 172px;
  }
}
</style>
