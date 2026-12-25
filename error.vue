<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)

const content = computed(() =>
  notFound.value
    ? { title: 'Aradığın sayfa bulunamadı', text: 'İlan yayından kalkmış ya da adres yanlış olabilir.' }
    : { title: 'Bir şeyler ters gitti', text: 'Sunucuya ulaşılamadı. Biraz sonra tekrar dene.' },
)

useSeoMeta({
  title: () => content.value.title,
  titleTemplate: `%s · ${SITE_NAME}`,
  robots: 'noindex',
})

// Sayfa açılırken hata çıkarsa Nuxt başlattığı sayfa geçişini bitirmez. Eski sayfanın başlığını
// silmek ve başa kaymak bu bitişi beklediği için ikisi de askıda kalırdı; kapanırken biz bitiriyoruz.
const nuxtApp = useNuxtApp()
onBeforeUnmount(() => {
  nuxtApp['~transitionFinish']?.()
  delete nuxtApp['~transitionFinish']
  delete nuxtApp['~transitionPromise']
})

/** Aynı adresi baştan yükler; API düzeldiyse sayfa açılır. */
const reload = () => window.location.reload()
</script>

<template>
  <NuxtLayout name="default">
    <StatusMessage
      :level="1"
      :icon="notFound ? 'search' : 'alert'"
      :title="content.title"
      :text="content.text"
    >
      <p class="code">Hata {{ error.statusCode }}</p>
      <div class="actions">
        <BaseButton v-if="!notFound" @click="reload">Tekrar dene</BaseButton>
        <BaseButton :variant="notFound ? 'primary' : 'soft'" @click="clearError({ redirect: '/' })">
          Ana sayfaya dön
        </BaseButton>
      </div>
    </StatusMessage>
  </NuxtLayout>
</template>

<style scoped>
.code {
  font-size: 13px;
}

.actions {
  display: flex;
  gap: 10px;
}
</style>
