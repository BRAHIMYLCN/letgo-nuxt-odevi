import type { ApiResponse, Campaign, Category } from '~/types'

/** Her sayfada gereken, seyrek değişen listeler. Açılışta bir kez yüklenir. */
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const campaigns = ref<Campaign[]>([])
  const cities = ref<string[]>([])
  const loaded = ref(false)

  async function load() {
    const api = useApi()

    // Biri gelmezse ötekiler yine yüklenir. API kapalıysa da site açılır,
    // sayfa kendi hata durumunu gösterir.
    async function fill<T>(target: Ref<T[]>, path: string) {
      try {
        target.value = (await api<ApiResponse<T[]>>(path)).data
        return true
      } catch (error) {
        console.error(`${path} yüklenemedi:`, error instanceof Error ? error.message : error)
        return false
      }
    }

    const results = await Promise.all([
      fill(categories, '/categories'),
      fill(campaigns, '/campaigns'),
      fill(cities, '/cities'),
    ])
    loaded.value = results.every(Boolean)
  }

  const findCategory = (slug: string) => categories.value.find((c) => c.slug === slug)
  const findCampaign = (slug: string) => campaigns.value.find((c) => c.slug === slug)

  return { categories, campaigns, cities, loaded, load, findCategory, findCampaign }
})
