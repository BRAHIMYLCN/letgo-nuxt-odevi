<script setup lang="ts">
import type { LinkItem } from '~/types'

defineProps<{ title: string; links: LinkItem[] }>()
</script>

<template>
  <nav :aria-label="title">
    <SectionTitle :level="2" class="heading">{{ title }}</SectionTitle>
    <ul>
      <li v-for="link in links" :key="link.to">
        <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
nav .heading {
  margin-bottom: 8px;
  font-size: 15px;
}

li a {
  display: inline-block;
  padding-block: 4px;
  color: var(--muted);
  font-size: 13px;
}

li a:hover {
  color: var(--primary-dark);
}
</style>
