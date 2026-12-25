<script setup lang="ts">
import type { Campaign } from '~/types'

defineProps<{ campaign: Campaign; eager?: boolean }>()
</script>

<template>
  <article
    class="slide"
    :style="{ '--from': campaign.colors[0], '--to': campaign.colors[1] }"
  >
    <div class="text">
      <h2>{{ campaign.title }}</h2>
      <p>{{ campaign.subtitle }}</p>
      <NuxtLink :to="`/kampanya/${campaign.slug}`" class="link">İlanlara bak</NuxtLink>
    </div>
    <div class="photo"><ProductImage :src="campaign.image" alt="" :eager="eager" /></div>
  </article>
</template>

<style scoped>
.slide {
  display: grid;
  grid-template-columns: 1fr 42%;
  align-items: center;
  height: 260px;
  background: linear-gradient(100deg, var(--from) 45%, var(--to));
  color: #fff;
}

.text {
  display: grid;
  justify-items: start;
  gap: 8px;
  padding-left: 48px;
}

.text h2 {
  font-size: 34px;
  font-weight: 800;
  line-height: 1.1;
}

.text p {
  font-size: 16px;
  font-weight: 500;
}

.link {
  margin-top: 8px;
  padding: 9px 20px;
  border-radius: 999px;
  background: #fff;
  color: #222;
  font-size: 14px;
  font-weight: 700;
}

.photo {
  height: 100%;
  overflow: hidden;
  border-radius: 130px 0 0 130px;
}

@media (max-width: 600px) {
  .slide {
    grid-template-columns: 1fr 38%;
    height: 200px;
  }

  .text {
    gap: 6px;
    padding-left: 18px;
  }

  .text h2 {
    font-size: 22px;
  }

  .text p {
    font-size: 13px;
  }

  .photo {
    border-radius: 100px 0 0 100px;
  }
}
</style>
