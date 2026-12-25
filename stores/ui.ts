/** Arayüzün açık/kapalı durumları. */
export const useUiStore = defineStore('ui', () => {
  const menuOpen = ref(false)
  const filtersOpen = ref(false)

  function closeAll() {
    menuOpen.value = false
    filtersOpen.value = false
  }

  return { menuOpen, filtersOpen, closeAll }
})
