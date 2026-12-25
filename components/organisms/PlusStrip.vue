<script setup lang="ts">
import type { Product } from '~/types'

/** Gerçek letgo düzeninde "Plus Platinum İlanları" şeridi: başlık üst solda, Tümünü Gör üst sağda, solda taçlı telefon illüstrasyonlu promo kartı. */
withDefaults(defineProps<{ products: Product[]; compact?: boolean }>(), { compact: false })
</script>

<template>
  <section v-if="products.length" class="strip" :class="{ compact }" aria-labelledby="plus-baslik">
    <header class="head">
      <SectionTitle id="plus-baslik">Plus Platinum İlanları</SectionTitle>
      <NuxtLink :to="{ path: '/ara', query: { satici: 'plus' } }" class="all">
        Tümünü Gör
      </NuxtLink>
    </header>

    <div class="row">
      <NuxtLink to="/ilan-ver" class="promo">
        <strong>Plus Platinum'a geç, ilanın burada yayınlansın!</strong>
        <!-- Özgün geometrik vektör: taçlı vitrin telefonu + 3 renkli kıvılcım -->
        <svg class="promo-art" viewBox="0 0 110 86" fill="none" aria-hidden="true">
          <rect x="26" y="10" width="46" height="70" rx="8" fill="#1e56d9" transform="rotate(-7 49 45)" />
          <rect x="31" y="16" width="36" height="54" rx="4" fill="#eef4ff" transform="rotate(-7 49 45)" />
          <rect x="37" y="25" width="24" height="22" rx="4" fill="#1e56d9" transform="rotate(-7 49 36)" />
          <path d="M43 40l2-7 4 4 4-4 2 7z" fill="#ffc93c" transform="rotate(-7 49 36)" />
          <rect x="38" y="53" width="22" height="3.5" rx="1.75" fill="#93b4fb" transform="rotate(-7 49 55)" />
          <rect x="41" y="60" width="16" height="3.5" rx="1.75" fill="#c7d8fe" transform="rotate(-7 49 62)" />
          <circle cx="84" cy="24" r="6" fill="#ff3f55" />
          <circle cx="94" cy="39" r="5" fill="#22c55e" />
          <circle cx="80" cy="48" r="4.5" fill="#ffc93c" />
        </svg>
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

.compact {
  padding: 14px 16px 16px;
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
  flex: 0 0 168px;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  height: 196px;
  padding: 14px 12px 10px;
  border-radius: var(--radius);
  background: linear-gradient(175deg, #e0e8ff 0%, #f5dcff 100%);
  color: var(--plus-text);
  text-align: center;
  transition: transform 0.18s;
}

.promo:hover {
  transform: translateY(-2px);
}

.promo strong {
  font-size: 13.5px;
  font-weight: 800;
  line-height: 1.3;
}

.promo-art {
  width: 102px;
  height: 80px;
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

@media (min-width: 601px) {
  .compact .promo {
    flex-basis: 148px;
    height: 168px;
  }

  .compact .promo-art {
    width: 84px;
    height: 66px;
  }

  .compact li {
    flex-basis: 168px;
    height: 168px;
  }
}

@media (max-width: 600px) {
  .strip {
    padding: 14px;
  }

  .head {
    gap: 8px;
  }

  .head :deep(.title) {
    font-size: 16px;
  }

  .all {
    height: 30px;
    padding: 0 12px;
    font-size: 12px;
  }

  .row {
    flex-direction: column;
  }

  .promo {
    flex: none;
    flex-direction: row;
    height: auto;
    padding: 12px 14px;
    text-align: left;
  }

  .promo-art {
    width: 68px;
    height: 54px;
    flex: none;
  }

  li {
    flex-basis: 172px;
    height: 172px;
  }
}
</style>
