<template>
  <NuxtLink to="/" class="logo" :aria-label="`${SITE_NAME} ana sayfa`">{{ SITE_NAME }}</NuxtLink>
</template>

<style scoped>
.logo {
  color: var(--primary);
  font-size: 32px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -1.5px;
}
</style>
