import type { ApiResponse, Facets, PaginatedResponse, Product, ProductFilters, ProductQuery } from '~/types'

/**
 * Liste sayfalarının verisi. Filtreler adres çubuğundan okunur; `base` sayfanın
 * kendi filtresidir (kategori sayfasında kategori gibi) ve adres çubuğunu ezer.
 */
export function useProducts(base: ProductFilters = {}) {
  const route = useRoute()
  const api = useApi()
  const catalog = useCatalogStore()
  const query = computed<ProductQuery>(() => ({ ...parseProductQuery(route.query), ...base }))

  const request = useAsyncData(
    `ilanlar:${route.path}`,
    async () => {
      const params = toQueryParams(query.value)
      const [list, facets] = await Promise.all([
        api<PaginatedResponse<Product>>(query.value.q ? '/search' : '/products', { query: params }),
        api<ApiResponse<Facets>>('/products/facets', { query: params }),
      ])
      return { ...list, facets: facets.data }
    },
    { watch: [query], lazy: true },
  )

  /** Listeyi ve açılışta gelmemiş kategori, şehir listelerini yeniden ister. */
  const retry = () => Promise.all([request.refresh(), catalog.load()])

  return { query, request, retry }
}
