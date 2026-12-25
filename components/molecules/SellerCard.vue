<script setup lang="ts">
import type { Seller } from '~/types'

defineProps<{ seller: Seller }>()
</script>

<template>
  <div class="seller">
    <UserAvatar :name="seller.name" />
    <div>
      <p class="name">
        {{ seller.name }}
        <BaseBadge v-if="seller.verified" tone="success">
          <BaseIcon name="shield" :size="12" /> Onaylı
        </BaseBadge>
      </p>
      <p class="since">Üyelik: {{ seller.memberSince }}</p>
    </div>
    <p class="rating"><StarRating :value="seller.rating" /> {{ formatNumber(seller.rating) }}</p>
  </div>
</template>

<style scoped>
.seller {
  display: flex;
  align-items: center;
  gap: 12px;
}

.name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.since {
  color: var(--muted);
  font-size: 13px;
}

.rating {
  margin-left: auto;
  font-size: 14px;
  white-space: nowrap;
}
</style>
