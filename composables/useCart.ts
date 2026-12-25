import type { ApiResponse, Product, ProductVariant } from '~/types'

/** Kısa aralıkta arka arkaya aynı stok/fiyat isteği atılmasın */
const SYNC_COOLDOWN_MS = 2000

/** Sepet işlemleri: ekle, adet değiştir, çıkar, bildir ve API'den tazele. */
export function useCart() {
  const store = useCartStore()
  const ui = useUiStore()
  const toast = useToast()
  const api = useApi()

  function add(product: Product, selectedVariants: ProductVariant[] = [], quantity = 1) {
    const result = store.add(product, selectedVariants, quantity)
    if (result === 'added') toast.show('Sepetine eklendi')
    else if (result === 'updated') toast.show('Sepetteki adet güncellendi')
    else if (result === 'limit') {
      toast.show(`Bu ilandan en fazla ${product.stock} adet eklenebilir`, 'info')
    } else {
      toast.show('Bu ilan sepete eklenemiyor', 'error')
    }
    return result
  }

  function setQuantity(key: string, quantity: number) {
    const item = store.find(key)
    if (!item) return
    if (quantity <= 0) {
      remove(key)
      return
    }
    const usedByOthers = store.quantityOfProduct(item.id) - item.quantity
    const maxForLine = Math.max(0, item.stock - usedByOthers)
    if (quantity > maxForLine) {
      toast.show(`Stokta bu ilan için en fazla ${item.stock} adet var`, 'info')
      store.setQuantity(key, maxForLine)
      return
    }
    store.setQuantity(key, quantity)
  }

  function remove(key: string) {
    if (!store.find(key)) return
    store.remove(key)
    toast.show('Ürün sepetten çıkarıldı', 'info')
  }

  function clear() {
    if (store.isEmpty) return
    store.clear()
    toast.show('Sepet temizlendi', 'info')
  }

  function openMiniCart() {
    ui.cartOpen = true
  }

  function closeMiniCart() {
    ui.cartOpen = false
  }

  /** Sepetteki ilanların güncel fiyat ve stok bilgisini API'den yeniler. */
  async function refresh(options?: { force?: boolean }): Promise<{
    ok: boolean
    removed: number
    updated: number
  }> {
    const ids = [...new Set(store.items.map((item) => item.id))].slice(0, 100)
    if (!ids.length) {
      store.syncError = false
      return { ok: true, removed: 0, updated: 0 }
    }
    if (store.syncing) return { ok: true, removed: 0, updated: 0 }
    if (!options?.force && Date.now() - store.lastSyncedAt < SYNC_COOLDOWN_MS) {
      return { ok: true, removed: 0, updated: 0 }
    }

    store.syncing = true
    store.syncError = false
    const queried = new Set(ids)
    try {
      const { data } = await api<ApiResponse<Product[]>>('/products/by-ids', {
        query: { ids: ids.join(',') },
      })
      const { removed, updated } = store.applyFreshProducts(data, queried)
      store.lastSyncedAt = Date.now()
      if (removed > 0 && updated > 0) {
        store.notice = `${removed} ilan satıştan kalktığı için çıkarıldı, ${updated} ilanın fiyat veya stok bilgisi güncellendi.`
      } else if (removed > 0) {
        store.notice = `${removed} ilan artık sepetle alınamadığı için çıkarıldı.`
      } else if (updated > 0) {
        store.notice = `${updated} ilanın fiyat veya stok bilgisi güncellendi.`
      }
      return { ok: true, removed, updated }
    } catch {
      store.syncError = true
      return { ok: false, removed: 0, updated: 0 }
    } finally {
      store.syncing = false
    }
  }

  return {
    store,
    add,
    setQuantity,
    remove,
    clear,
    refresh,
    openMiniCart,
    closeMiniCart,
  }
}
