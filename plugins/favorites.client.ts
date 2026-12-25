const KEY = 'favoriler'

/** Favoriler tarayıcıda saklanır, sayfa yenilenince kaybolmaz. */
export default defineNuxtPlugin(() => {
  const favorites = useFavoritesStore()

  // Sunucu bu listeyi bilmez. İlk çizim sunucununkiyle aynı olsun diye
  // liste, sayfa hazır olduktan sonra okunur (Firebase eklentisi daha önce okuduysa tekrar etmez).
  onNuxtReady(() => {
    favorites.hydrateFromStorage()

    watch(
      () => favorites.ids,
      (ids) => {
        try {
          const serialized = JSON.stringify(ids)
          if (localStorage.getItem(KEY) !== serialized) localStorage.setItem(KEY, serialized)
        } catch {
          // Depolama doluysa ya da kapalıysa uygulama çalışmaya devam eder
        }
      },
    )
    // Başka sekmede yapılan değişiklik burada da görünür
    window.addEventListener('storage', (event) => {
      if (event.key === KEY || event.key === null) {
        favorites.loaded = false
        favorites.hydrateFromStorage()
      }
    })
  })
})
