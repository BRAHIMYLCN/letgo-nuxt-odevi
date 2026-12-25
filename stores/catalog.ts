import type { ApiResponse, Campaign, Category } from '~/types'

/** Her sayfada gereken, seyrek değişen listeler. Açılışta bir kez yüklenir. */
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const campaigns = ref<Campaign[]>([])
  const cities = ref<string[]>([])
  const loaded = ref(false)

  async function load() {
    const api = useApi()
    try {
      const [categoryList, campaignList, cityList] = await Promise.all([
        api<ApiResponse<Category[]>>('/categories'),
        api<ApiResponse<Campaign[]>>('/campaigns'),
        api<ApiResponse<string[]>>('/cities'),
      ])
      categories.value = categoryList.data
      campaigns.value = campaignList.data
      cities.value = cityList.data
      loaded.value = true
    } catch (error) {
      // API kapalıysa site yine açılsın; sayfa kendi hata durumunu gösterir
      console.error('Katalog yüklenemedi:', error instanceof Error ? error.message : error)
    }
  }

  const findCategory = (slug: string) => categories.value.find((c) => c.slug === slug)
  const findCampaign = (slug: string) => campaigns.value.find((c) => c.slug === slug)

  return { categories, campaigns, cities, loaded, load, findCategory, findCampaign }
})
