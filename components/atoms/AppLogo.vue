<template>
  <NuxtLink to="/" class="logo" :aria-label="`${SITE_NAME} ana sayfa`">{{ SITE_NAME }}</NuxtLink>
</template>

<style scoped>
.logo {
  display: inline-block;
  color: var(--primary);
  font-family: 'Lobster Two', Georgia, cursive;
  font-size: 40px;
  font-weight: 700;
  font-style: italic;
  line-height: 0.9;
  letter-spacing: -0.5px;
  text-shadow: 0 1px 0 rgb(255 255 255 / 60%);
}
</style>
