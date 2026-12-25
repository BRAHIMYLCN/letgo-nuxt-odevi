<script setup lang="ts">
import type { LinkItem } from '~/types'

/** Son parça bulunulan sayfadır, link olmaz. */
defineProps<{ links: LinkItem[]; current: string }>()
</script>

<template>
  <nav class="breadcrumb" aria-label="Sayfa yolu">
    <ol>
      <li v-for="link in links" :key="link.to">
        <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
      </li>
      <li aria-current="page">{{ current }}</li>
    </ol>
  </nav>
</template>

<style scoped>
ol {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--muted);
  font-size: 13px;
}

li:not(:last-child)::after {
  content: '/';
  margin-inline: 8px;
}

a:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}
</style>
