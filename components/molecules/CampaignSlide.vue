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
      <h2>{{ banner.title }}</h2>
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
  grid-template-columns: 54% 46%;
  align-items: stretch;
  min-height: 260px;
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
  padding: 28px 40px 36px 48px;
  background: var(--hero-navy);
}

/* Gerçek letgo hero'sundaki dikişsiz koyu lacivert çapraz ayrım */
.copy::after {
  content: '';
  position: absolute;
  top: 0;
  right: -36px;
  bottom: 0;
  z-index: -1;
  width: 72px;
  background: var(--hero-navy);
  clip-path: polygon(0 0, 50% 0, 100% 50%, 50% 100%, 0 100%);
  pointer-events: none;
}

.copy h2 {
  font-size: 32px;
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.4px;
}

.copy p {
  max-width: 44ch;
  color: rgb(255 255 255 / 86%);
  font-size: 15px;
  line-height: 1.45;
}

.link {
  margin-top: 6px;
  padding: 10px 22px;
  border-radius: 999px;
  background: var(--primary-btn);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  transition: filter 0.15s;
}

.link:hover {
  filter: brightness(1.08);
}

.photo {
  position: relative;
  height: 260px;
  overflow: hidden;
  background: linear-gradient(135deg, var(--from), var(--to));
}

.photo :deep(.image) {
  object-fit: cover;
  object-position: center;
}

@media (max-width: 900px) {
  .slide {
    grid-template-columns: 58% 42%;
    min-height: 230px;
  }

  .copy {
    padding: 22px 24px 36px 26px;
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
    grid-template-columns: 1fr 38%;
    min-height: 216px;
  }

  .copy {
    gap: 6px;
    /* Alttaki slider noktalarıyla düğme çakışmasın ve metin kenara değmesin */
    padding: 18px 22px 42px 16px;
  }

  .copy::after {
    right: -14px;
    width: 28px;
  }

  .copy h2 {
    font-size: 19px;
  }

  .copy p {
    font-size: 12.5px;
    line-height: 1.35;
  }

  .link {
    margin-top: 4px;
    padding: 7px 14px;
    font-size: 12.5px;
  }
}
</style>
