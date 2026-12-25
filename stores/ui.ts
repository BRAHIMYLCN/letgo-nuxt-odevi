import type { Product, Toast } from '~/types'

/** Arayüzün açık/kapalı durumları ve ekrandaki bildirimler. */
export const useUiStore = defineStore('ui', () => {
  const menuOpen = ref(false)
  const filtersOpen = ref(false)
  const cartOpen = ref(false)
  const loginOpen = ref(false)
  const quickViewProduct = ref<Product | null>(null)
  const toasts = ref<Toast[]>([])

  return { menuOpen, filtersOpen, cartOpen, loginOpen, quickViewProduct, toasts }
})
