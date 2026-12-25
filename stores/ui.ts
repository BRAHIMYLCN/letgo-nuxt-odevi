/** Arayüzün açık/kapalı durumları. */
export const useUiStore = defineStore('ui', () => {
  const menuOpen = ref(false)
  const filtersOpen = ref(false)

  return { menuOpen, filtersOpen }
})
