<script setup lang="ts">
import type { Review } from '~/types'

const props = defineProps<{ reviews: Review[]; rating: number }>()
const FIRST = 3
const showAll = ref(false)
const visible = computed(() => (showAll.value ? props.reviews : props.reviews.slice(0, FIRST)))
</script>

<template>
  <section id="yorumlar">
    <div class="head">
      <SectionTitle>Yorumlar ({{ reviews.length }})</SectionTitle>
      <span v-if="reviews.length"><StarRating :value="rating" /> {{ formatNumber(rating) }}</span>
    </div>
    <ReviewItem v-for="review in visible" :key="review.id" :review="review" />
    <p v-if="!reviews.length" class="empty">Bu ilana henüz yorum yazılmamış.</p>
    <BaseButton v-if="reviews.length > FIRST && !showAll" variant="soft" @click="showAll = true">
      Bütün yorumları göster
    </BaseButton>
  </section>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.empty {
  color: var(--muted);
}

/* Sabit header başlığın üstünü kapatmasın */
#yorumlar {
  scroll-margin-top: 130px;
}
</style>
