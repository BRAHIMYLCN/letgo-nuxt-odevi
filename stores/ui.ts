import type { Toast } from '~/types'

/** Arayüzün açık/kapalı durumları ve ekrandaki bildirimler. */
export const useUiStore = defineStore('ui', () => {
  const menuOpen = ref(false)
  const filtersOpen = ref(false)
  const toasts = ref<Toast[]>([])

  return { menuOpen, filtersOpen, toasts }
})
