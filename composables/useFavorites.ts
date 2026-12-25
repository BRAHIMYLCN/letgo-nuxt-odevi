/** Kalp düğmesinin işi: listeyi değiştirir ve bildirim gösterir. */
export function useFavorites() {
  const store = useFavoritesStore()
  const toast = useToast()

  function toggle(id: number) {
    store.toggle(id)
    toast.show(store.has(id) ? 'Favorilerine eklendi' : 'Favorilerinden çıkarıldı')
  }

  return { has: store.has, toggle }
}
