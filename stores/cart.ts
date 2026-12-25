import type {
  CartAddResult,
  CartItem,
  CartSyncSummary,
  CartVariant,
  Product,
  ProductVariant,
} from '~/types'

/** Sepet durumu: ürünler, adetler, tutar hesabı ve stok/fiyat güncelleme bilgisi. */
export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  /** Kayıtlı sepet tarayıcıdan okundu mu (plugins/cart.client.ts) */
  const loaded = ref(false)
  const syncing = ref(false)
  const syncError = ref(false)
  const notice = ref('')
  const lastSyncedAt = ref(0)

  const totalItems = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, item) => sum + cartLineTotal(item), 0))
  const shipping = computed(() => cartShippingCost(items.value))
  const total = computed(() => subtotal.value + shipping.value)
  const isEmpty = computed(() => items.value.length === 0)

  const find = (key: string) => items.value.find((item) => item.key === key)

  /** Aynı ilanın farklı varyant satırları dahil sepetteki toplam adedi */
  const quantityOfProduct = (productId: number) =>
    items.value.reduce((sum, item) => (item.id === productId ? sum + item.quantity : sum), 0)

  /** Route middleware'i onNuxtReady'den önce çalışır; tarayıcı kaydını eşzamanlı okur. */
  function hydrateFromStorage() {
    if (loaded.value || !import.meta.client) return
    try {
      items.value = parseStoredCart(localStorage.getItem('sepet'))
    } catch {
      items.value = []
    }
    loaded.value = true
  }

  function add(
    product: Product,
    selectedVariants: ProductVariant[] = [],
    quantity = 1,
  ): CartAddResult {
    if (!product.payment || product.stock <= 0) return 'unavailable'
    if (selectedVariants.some((variant) => !variant.inStock)) return 'unavailable'

    const variants: CartVariant[] = selectedVariants.map(({ id, group, label }) => ({
      id,
      group,
      label,
    }))
    const extra = selectedVariants.reduce((sum, variant) => sum + variant.priceDiff, 0)
    const key = cartItemKey(product.id, variants)
    const amount = Math.max(1, Math.trunc(quantity))
    const existing = find(key)
    const usedByProduct = quantityOfProduct(product.id)
    const remaining = product.stock - usedByProduct

    if (remaining <= 0) return 'limit'

    if (existing) {
      const nextQty = existing.quantity + Math.min(remaining, amount)
      items.value = items.value.map((item) =>
        item.key === key
          ? {
              ...item,
              title: product.title,
              slug: product.slug,
              image: product.images[0] ?? item.image,
              price: product.price,
              extra,
              stock: product.stock,
              freeShipping: product.freeShipping,
              payment: product.payment!,
              quantity: nextQty,
            }
          : item,
      )
      return 'updated'
    }

    const nextItem: CartItem = {
      key,
      id: product.id,
      slug: product.slug,
      title: product.title,
      image: product.images[0] ?? '',
      price: product.price,
      extra,
      variants,
      quantity: Math.min(remaining, amount),
      stock: product.stock,
      freeShipping: product.freeShipping,
      payment: product.payment,
    }
    items.value = [nextItem, ...items.value]
    return 'added'
  }

  function setQuantity(key: string, quantity: number) {
    const existing = find(key)
    if (!existing) return
    const nextQty = Math.trunc(quantity)
    if (nextQty <= 0) {
      remove(key)
      return
    }
    const usedByOthers = quantityOfProduct(existing.id) - existing.quantity
    const maxForLine = Math.max(0, existing.stock - usedByOthers)
    if (maxForLine <= 0) {
      remove(key)
      return
    }
    const clamped = Math.min(maxForLine, nextQty)
    if (clamped === existing.quantity) return
    items.value = items.value.map((item) =>
      item.key === key ? { ...item, quantity: clamped } : item,
    )
  }

  function remove(key: string) {
    items.value = items.value.filter((item) => item.key !== key)
  }

  function clear() {
    items.value = []
    notice.value = ''
    syncError.value = false
  }

  /** API'den gelen güncel ilanlarla fiyat, seçenek ve stok bilgisini yeniler. */
  function applyFreshProducts(
    freshProducts: Product[],
    queriedIds?: ReadonlySet<number>,
  ): CartSyncSummary {
    const byId = new Map(freshProducts.map((product) => [product.id, product]))
    const allocatedByProduct = new Map<number, number>()
    let removed = 0
    let updated = 0
    const next: CartItem[] = []

    for (const item of items.value) {
      // İstek sürerken yeni eklenmiş ve sorguda yer almayan ürün yanlışlıkla silinmesin
      if (queriedIds && !queriedIds.has(item.id)) {
        const used = allocatedByProduct.get(item.id) ?? 0
        allocatedByProduct.set(item.id, used + item.quantity)
        next.push(item)
        continue
      }

      const fresh = byId.get(item.id)
      if (!fresh || !fresh.payment || fresh.stock <= 0) {
        removed++
        continue
      }

      const used = allocatedByProduct.get(item.id) ?? 0
      const remaining = fresh.stock - used
      if (remaining <= 0) {
        removed++
        continue
      }

      const matchedVariants = item.variants.map((selected) =>
        fresh.variants.find((variant) => variant.id === selected.id),
      )
      if (matchedVariants.some((variant) => !variant || !variant.inStock)) {
        removed++
        continue
      }

      const extra = matchedVariants.reduce((sum, variant) => sum + (variant?.priceDiff ?? 0), 0)
      const quantity = Math.min(item.quantity, remaining)
      allocatedByProduct.set(item.id, used + quantity)
      const image = fresh.images[0] ?? item.image
      const changed =
        item.price !== fresh.price ||
        item.extra !== extra ||
        item.stock !== fresh.stock ||
        item.quantity !== quantity ||
        item.freeShipping !== fresh.freeShipping ||
        item.payment !== fresh.payment ||
        item.title !== fresh.title ||
        item.slug !== fresh.slug ||
        item.image !== image

      if (changed) updated++
      next.push({
        ...item,
        slug: fresh.slug,
        title: fresh.title,
        image,
        price: fresh.price,
        extra,
        quantity,
        stock: fresh.stock,
        freeShipping: fresh.freeShipping,
        payment: fresh.payment,
      })
    }

    if (removed > 0 || updated > 0) items.value = next
    return { removed, updated }
  }

  return {
    items,
    loaded,
    syncing,
    syncError,
    notice,
    lastSyncedAt,
    totalItems,
    subtotal,
    shipping,
    total,
    isEmpty,
    find,
    quantityOfProduct,
    hydrateFromStorage,
    add,
    setQuantity,
    remove,
    clear,
    applyFreshProducts,
  }
})
