<script setup lang="ts">
useHead({
  titleTemplate: (title) => (title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · ${SITE_SLOGAN}`),
})
useSeoMeta({ ogSiteName: SITE_NAME, ogLocale: 'tr_TR', ogType: 'website' })
</script>

<template>
  <NuxtLoadingIndicator color="#ff3f55" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
