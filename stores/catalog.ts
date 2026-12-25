import type { ApiResponse, Banner, Campaign, Category } from '~/types'

/** Her sayfada gereken, seyrek değişen listeler. Açılışta bir kez yüklenir. */
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const campaigns = ref<Campaign[]>([])
  const banners = ref<Banner[]>([])
  const cities = ref<string[]>([])
  const loaded = computed(() =>
    [categories, campaigns, banners, cities].every((list) => list.value.length > 0),
  )

  /** Yalnız eksik listeleri ister; "Tekrar dene" düğmeleri de bunu çağırır. */
  async function load() {
    const api = useApi()

    // Biri gelmezse ötekiler yine yüklenir. API kapalıysa da site açılır,
    // sayfa kendi hata durumunu gösterir.
    async function fill<T>(target: Ref<T[]>, path: string) {
      if (target.value.length) return
      try {
        target.value = (await api<ApiResponse<T[]>>(path)).data
      } catch (error) {
        console.error(`${path} yüklenemedi:`, error instanceof Error ? error.message : error)
      }
    }

    await Promise.all([
      fill(categories, '/categories'),
      fill(campaigns, '/campaigns'),
      fill(banners, '/banners'),
      fill(cities, '/cities'),
    ])
  }

  const findCategory = (slug: string) => categories.value.find((c) => c.slug === slug)
  const findCampaign = (slug: string) => campaigns.value.find((c) => c.slug === slug)

  return { categories, campaigns, banners, cities, loaded, load, findCategory, findCampaign }
})
