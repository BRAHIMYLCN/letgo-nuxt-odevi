const KEY = 'favoriler'

/** Elle bozulmuş kayıt siteyi durdurmasın; numara olmayanlar atılır. */
function read(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((id) => Number.isInteger(id)) : []
  } catch {
    return []
  }
}

/** Favoriler tarayıcıda saklanır, sayfa yenilenince kaybolmaz. */
export default defineNuxtPlugin(() => {
  const favorites = useFavoritesStore()

  // Sunucu bu listeyi bilmez. İlk çizim sunucununkiyle aynı olsun diye
  // liste, sayfa hazır olduktan sonra okunur.
  onNuxtReady(() => {
    favorites.ids = read()
    favorites.loaded = true

    watch(
      () => favorites.ids,
      (ids) => localStorage.setItem(KEY, JSON.stringify(ids)),
    )
    // Başka sekmede yapılan değişiklik burada da görünür
    window.addEventListener('storage', (event) => {
      if (event.key === KEY || event.key === null) favorites.ids = read()
    })
  })
})
