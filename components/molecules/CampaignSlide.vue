<script setup lang="ts">
import type { Banner } from '~/types'

defineProps<{ banner: Banner; eager?: boolean }>()
</script>

<template>
  <article
    class="slide"
    :style="{ '--from': banner.colors[0], '--to': banner.colors[1] }"
  >
    <div class="copy">
      <h2>
        <span v-if="banner.kicker" class="kicker">{{ banner.kicker }}</span>
        <span>{{ banner.title }}</span>
      </h2>
      <p>{{ banner.subtitle }}</p>
      <NuxtLink :to="banner.to" class="link">{{ banner.ctaLabel }}</NuxtLink>
    </div>
    <div class="photo">
      <ProductImage :src="banner.image" alt="" :eager="eager" />
    </div>
  </article>
</template>

<style scoped>
.slide {
  position: relative;
  display: grid;
  grid-template-columns: 45% 55%;
  align-items: stretch;
  width: 100%;
  max-width: 100%;
  min-height: 268px;
  overflow: hidden;
  background: var(--hero-navy);
  color: #fff;
}

.copy {
  position: relative;
  z-index: 2;
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 10px;
  min-width: 0;
  padding: 26px 26px 34px 44px;
  background: var(--hero-navy);
}

/* Gerçek letgo hero'sundaki dikişsiz koyu lacivert ok ucu */
.copy::after {
  content: '';
  position: absolute;
  top: 0;
  right: -46px;
  bottom: 0;
  z-index: -1;
  width: 92px;
  background: var(--hero-navy);
  clip-path: polygon(0 0, 50% 0, 100% 50%, 50% 100%, 0 100%);
  pointer-events: none;
}

.copy h2 {
  display: grid;
  gap: 2px;
  font-size: 32px;
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.5px;
}

.kicker {
  color: var(--primary);
}

.copy p {
  max-width: 36ch;
  color: rgb(255 255 255 / 88%);
  font-size: 14.5px;
  line-height: 1.4;
}

.link {
  margin-top: 6px;
  padding: 11px 28px;
  border-radius: 999px;
  background: var(--primary-btn);
  color: #fff;
  font-size: 14.5px;
  font-weight: 700;
  transition: filter 0.15s;
}

.link:hover {
  filter: brightness(1.08);
}

.photo {
  position: relative;
  min-width: 0;
  height: 268px;
  overflow: hidden;
  background: var(--hero-navy);
}

.photo :deep(.image) {
  object-fit: cover;
  object-position: center;
}

@media (max-width: 900px) {
  .slide {
    grid-template-columns: 52% 48%;
    min-height: 236px;
  }

  .copy {
    padding: 22px 22px 36px 24px;
  }

  .copy h2 {
    font-size: 24px;
  }

  .photo {
    height: auto;
  }
}

@media (max-width: 600px) {
  .slide {
    grid-template-columns: 58% 42%;
    min-height: 218px;
  }

  .copy {
    gap: 6px;
    padding: 18px 20px 42px 16px;
  }

  .copy::after {
    right: -14px;
    width: 28px;
  }

  .copy h2 {
    font-size: 18.5px;
  }

  .copy p {
    font-size: 12px;
    line-height: 1.35;
  }

  .link {
    margin-top: 4px;
    padding: 7px 16px;
    font-size: 12.5px;
  }
}
</style>
