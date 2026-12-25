/** Kategori, kampanya ve şehirleri sunucuda bir kez yükler; tarayıcı aynı veriyi hazır alır. */
export default defineNuxtPlugin(async (nuxtApp) => {
  const catalog = useCatalogStore()
  if (catalog.loaded) return
  if (import.meta.client && nuxtApp.payload.serverRendered) {
    // Sunucu yükleyemediyse sayfa açıldıktan sonra tekrar dene
    onNuxtReady(() => catalog.load())
    return
  }
  await catalog.load()
})
