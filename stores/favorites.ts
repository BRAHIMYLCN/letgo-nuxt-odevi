/** Beğenilen ilanların numaraları; en son eklenen başta. */
export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<number[]>([])
  /** Kayıtlı liste tarayıcıdan okundu mu (plugins/favorites.client.ts) */
  const loaded = ref(false)

  const has = (id: number) => ids.value.includes(id)

  function toggle(id: number) {
    ids.value = has(id) ? ids.value.filter((other) => other !== id) : [id, ...ids.value]
  }

  return { ids, loaded, has, toggle }
})
