<script setup lang="ts">
import type { Review } from '~/types'

defineProps<{ review: Review }>()
</script>

<template>
  <article class="review">
    <header>
      <strong>{{ review.author }}</strong>
      <StarRating :value="review.rating" />
      <time :datetime="review.createdAt">{{ formatDate(review.createdAt) }}</time>
    </header>
    <p>{{ review.comment }}</p>
  </article>
</template>

<style scoped>
.review {
  padding-block: 14px;
  border-top: 1px solid var(--line);
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  margin-bottom: 4px;
  font-size: 14px;
}

time {
  margin-left: auto;
  color: var(--muted);
  font-size: 13px;
}
</style>
