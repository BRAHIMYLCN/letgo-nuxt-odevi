<template>
  <NuxtLink to="/" class="logo" :aria-label="`${SITE_NAME} ana sayfa`">{{ SITE_NAME }}</NuxtLink>
</template>

<style scoped>
.logo {
  display: inline-block;
  color: var(--primary);
  font-size: 33px;
  font-weight: 900;
  font-style: italic;
  line-height: 0.95;
  letter-spacing: -1.8px;
  transform: skewX(-4deg);
}
</style>
