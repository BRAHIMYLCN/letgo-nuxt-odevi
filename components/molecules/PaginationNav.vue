<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

const props = defineProps<{
  page: number
  totalPages: number
  linkTo: (page: number) => RouteLocationRaw
}>()

/** İlk, son ve bulunulan sayfanın komşuları; aradaki boşluk 0 ile gösterilir. */
const items = computed(() => {
  const pages = Array.from({ length: props.totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === props.totalPages || Math.abs(n - props.page) <= 1,
  )
  return pages.flatMap((n, i) => (n - (pages[i - 1] ?? 0) > 1 ? [0, n] : [n]))
})
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Sayfalar">
    <!-- NuxtLink "?sayfa=" farkına bakmaz, okları da bulunulan sayfa sayar; aria-current bu yüzden kapatılır -->
    <NuxtLink
      v-if="page > 1"
      :to="linkTo(Math.min(page - 1, totalPages))"
      aria-label="Önceki sayfa"
      :aria-current="undefined"
    >
      <BaseIcon name="chevron-left" :size="18" />
    </NuxtLink>
    <template v-for="(item, index) in items" :key="index">
      <span v-if="item === 0">…</span>
      <NuxtLink
        v-else
        :to="linkTo(item)"
        :class="{ current: item === page }"
        :aria-label="`${item}. sayfa`"
        :aria-current="item === page ? 'page' : undefined"
      >
        {{ item }}
      </NuxtLink>
    </template>
    <NuxtLink
      v-if="page < totalPages"
      :to="linkTo(page + 1)"
      aria-label="Sonraki sayfa"
      :aria-current="undefined"
    >
      <BaseIcon name="chevron-right" :size="18" />
    </NuxtLink>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.pagination a {
  display: grid;
  place-items: center;
  min-width: 40px;
  height: 40px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  font-size: 14px;
  font-weight: 500;
}

.pagination a:hover {
  border-color: var(--primary);
}

.pagination .current {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 700;
}
</style>
