<script setup lang="ts">
import type { Seller } from '~/types'

withDefaults(defineProps<{ seller: Seller; linkable?: boolean }>(), { linkable: true })
</script>

<template>
  <div class="seller">
    <div class="row">
      <UserAvatar :name="seller.name" />
      <div class="details">
        <p class="name">
          <NuxtLink v-if="linkable" :to="`/satici/${seller.id}`" class="seller-link">
            {{ seller.name }}
          </NuxtLink>
          <span v-else>{{ seller.name }}</span>
          <BaseBadge v-if="seller.kind !== 'bireysel'" tone="plus">
            {{ SELLER_LABELS[seller.kind] }}
          </BaseBadge>
          <BaseBadge v-if="seller.verified" tone="success">
            <BaseIcon name="shield" :size="12" /> Onaylı
          </BaseBadge>
        </p>
        <p class="since">Üyelik: {{ seller.memberSince }}</p>
      </div>
      <p class="rating"><StarRating :value="seller.rating" /> {{ formatNumber(seller.rating) }}</p>
    </div>
    <NuxtLink v-if="linkable" :to="`/satici/${seller.id}`" class="profile-link">
      <span>Satıcı profilini ve tüm ilanlarını gör</span>
      <BaseIcon name="chevron-right" :size="15" />
    </NuxtLink>
  </div>
</template>

<style scoped>
.seller {
  display: grid;
  gap: 12px;
}

.row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.details {
  min-width: 0;
}

.name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}

.seller-link:hover {
  color: var(--primary-dark);
  text-decoration: underline;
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

.profile-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  border-radius: var(--radius-small);
  background: var(--field);
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  transition: background 0.15s, color 0.15s;
}

.profile-link:hover {
  background: var(--primary-soft);
  color: var(--primary-dark);
}
</style>
