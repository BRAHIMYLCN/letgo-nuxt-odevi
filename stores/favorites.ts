const FAVORITES_KEY = 'favoriler'

function readStoredFavorites(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((id): id is number => Number.isInteger(id)) : []
  } catch {
    return []
  }
}

/** Beğenilen ilanların numaraları; en son eklenen başta. */
export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<number[]>([])
  /** Kayıtlı liste tarayıcıdan okundu mu (plugins/favorites.client.ts) */
  const loaded = ref(false)

  const has = (id: number) => ids.value.includes(id)

  function hydrateFromStorage() {
    if (loaded.value || !import.meta.client) return
    ids.value = readStoredFavorites()
    loaded.value = true
  }

  function toggle(id: number) {
    ids.value = has(id) ? ids.value.filter((other) => other !== id) : [id, ...ids.value]
  }

  function clear() {
    ids.value = []
  }

  return { ids, loaded, has, hydrateFromStorage, toggle, clear }
})
