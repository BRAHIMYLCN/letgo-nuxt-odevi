/** Express API'ye istek atan tek yer. Kullanımı: api<ApiResponse<Category[]>>('/categories') */
export function useApi() {
  return $fetch.create({ baseURL: useRuntimeConfig().public.apiBase })
}
