import type {
  Address,
  AddressInput,
  CartItem,
  Order,
  ShippingOption,
  ShippingOptionId,
} from '~/types'

const ADDRESSES_KEY = 'adresler'
const ORDERS_KEY = 'siparisler'
const STATE_KEY = 'odeme_durumu'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseAddresses(raw: string | null): Address[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is Address =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.fullName === 'string' &&
        typeof item.phone === 'string' &&
        typeof item.city === 'string' &&
        typeof item.district === 'string' &&
        typeof item.detail === 'string' &&
        typeof item.postalCode === 'string' &&
        typeof item.isDefault === 'boolean',
    )
  } catch {
    return []
  }
}

function parseOrders(raw: string | null): Order[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is Order =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.createdAt === 'string' &&
        Array.isArray(item.items) &&
        isRecord(item.address) &&
        isRecord(item.shippingOption) &&
        typeof item.total === 'number' &&
        typeof item.cardLast4 === 'string',
    )
  } catch {
    return []
  }
}

function createId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`
}

/**
 * Adres, kargo seçimi ve sipariş geçmişini yönetir.
 * Girişli kullanıcıda Firebase istemci eklentisi aracılığıyla Firestore ile eşitlenir.
 */
export const useCheckoutStore = defineStore('checkout', () => {
  const addresses = ref<Address[]>([])
  const orders = ref<Order[]>([])
  const selectedAddressId = ref('')
  const selectedShippingId = ref<ShippingOptionId>('standart')
  const loaded = ref(false)
  /** Çift tıklamayla ikinci sipariş oluşmasını önler */
  const submitting = ref(false)
  /** Doğrudan Firestore'a yazılmış siparişler (watcher tekrar yazmasın) */
  const syncedOrderIds = ref<string[]>([])

  function markOrderSynced(orderId: string) {
    if (!syncedOrderIds.value.includes(orderId)) {
      syncedOrderIds.value = [...syncedOrderIds.value, orderId]
    }
  }

  const selectedAddress = computed(
    () =>
      addresses.value.find((address) => address.id === selectedAddressId.value) ??
      addresses.value.find((address) => address.isDefault) ??
      addresses.value[0] ??
      null,
  )

  function shippingOptionsFor(cartShipping: number): ShippingOption[] {
    return [
      {
        id: 'standart',
        title: 'Standart kargo',
        description: 'Anlaşmalı kargo ile kapına teslim',
        eta: '2–4 iş günü',
        price: cartShipping,
      },
      {
        id: 'hizli',
        title: 'Hızlı kargo',
        description: 'Öncelikli çıkış ve ertesi gün sevk',
        eta: '1–2 iş günü',
        price: cartShipping === 0 ? 49 : 129,
      },
      {
        id: 'elden',
        title: 'Elden teslim',
        description: 'Satıcıyla buluşup ürünü görerek teslim al',
        eta: 'Satıcıyla kararlaştırılır',
        price: 0,
      },
    ]
  }

  function selectedShippingFor(cartShipping: number): ShippingOption {
    const options = shippingOptionsFor(cartShipping)
    return options.find((option) => option.id === selectedShippingId.value) ?? options[0]!
  }

  /** Ödeme sayfaları yenilenince yerel adres, sipariş ve seçimler eşzamanlı geri gelir. */
  function hydrateFromStorage() {
    if (loaded.value || !import.meta.client) return
    try {
      addresses.value = parseAddresses(localStorage.getItem(ADDRESSES_KEY))
      orders.value = parseOrders(localStorage.getItem(ORDERS_KEY))
      const saved: unknown = JSON.parse(localStorage.getItem(STATE_KEY) ?? '{}')
      if (isRecord(saved)) {
        if (typeof saved.selectedAddressId === 'string') {
          selectedAddressId.value = saved.selectedAddressId
        }
        if (
          saved.selectedShippingId === 'standart' ||
          saved.selectedShippingId === 'hizli' ||
          saved.selectedShippingId === 'elden'
        ) {
          selectedShippingId.value = saved.selectedShippingId
        }
      }
    } catch {
      // Depolama engelli veya bozuksa uygulama boş varsayılanlarla devam eder
    }
    if (!selectedAddressId.value && addresses.value.length) {
      selectedAddressId.value =
        addresses.value.find((address) => address.isDefault)?.id ?? addresses.value[0]!.id
    }
    loaded.value = true
  }

  function saveAddress(input: AddressInput, editId?: string, userId?: string): Address {
    const shouldBeDefault = input.isDefault || addresses.value.length === 0
    const normalized: Address = {
      ...input,
      id: editId ?? createId('ADR'),
      userId,
      title: input.title.trim(),
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      city: input.city.trim(),
      district: input.district.trim(),
      detail: input.detail.trim(),
      postalCode: input.postalCode.trim(),
      isDefault: shouldBeDefault,
    }

    const base = shouldBeDefault
      ? addresses.value.map((address) => ({ ...address, isDefault: false }))
      : [...addresses.value]

    const exists = editId ? base.some((address) => address.id === editId) : false
    const updated = exists
      ? base.map((address) => (address.id === editId ? normalized : address))
      : [normalized, ...base]

    // Varsayılan adresin işareti kaldırıldıysa başka bir adresi varsayılan yap
    if (updated.length && !updated.some((address) => address.isDefault)) {
      const fallbackIdx = updated.findIndex((address) => address.id !== normalized.id)
      const targetIdx = fallbackIdx >= 0 ? fallbackIdx : 0
      updated[targetIdx] = { ...updated[targetIdx]!, isDefault: true }
    }

    addresses.value = updated
    selectedAddressId.value = normalized.id
    return normalized
  }

  function deleteAddress(id: string) {
    const remaining = addresses.value.filter((address) => address.id !== id)
    if (remaining.length && !remaining.some((address) => address.isDefault)) {
      remaining[0] = { ...remaining[0]!, isDefault: true }
    }
    addresses.value = remaining
    if (selectedAddressId.value === id) {
      selectedAddressId.value = remaining[0]?.id ?? ''
    }
  }

  function setDefaultAddress(id: string) {
    addresses.value = addresses.value.map((address) => ({
      ...address,
      isDefault: address.id === id,
    }))
    selectedAddressId.value = id
  }

  function createOrderDraft(payload: {
    items: CartItem[]
    address: Address
    shippingOption: ShippingOption
    subtotal: number
    cardLast4: string
    cardHolder: string
    userId?: string
  }): Order {
    const ownerId = payload.userId ?? payload.address.userId
    return {
      id: createId('LTG'),
      userId: ownerId,
      createdAt: new Date().toISOString(),
      status: 'hazirlaniyor',
      // Sepet temizlense de sipariş satırları bozulmasın diye kopyalanır
      items: payload.items.map((item) => ({ ...item, variants: [...item.variants] })),
      address: { ...payload.address, userId: ownerId },
      shippingOption: { ...payload.shippingOption },
      subtotal: payload.subtotal,
      shippingCost: payload.shippingOption.price,
      total: payload.subtotal + payload.shippingOption.price,
      cardLast4: payload.cardLast4,
      cardHolder: payload.cardHolder.trim(),
    }
  }

  function recordOrder(order: Order): Order {
    orders.value = [order, ...orders.value]
    return order
  }

  function placeOrder(payload: {
    items: CartItem[]
    address: Address
    shippingOption: ShippingOption
    subtotal: number
    cardLast4: string
    cardHolder: string
    userId?: string
  }): Order {
    return recordOrder(createOrderDraft(payload))
  }

  function seedDemoOrderIfEmpty(userId: string) {
    if (!addresses.value.length) {
      const sampleAddr: Address = { ...DEMO_SAMPLE_ADDRESS, userId }
      addresses.value = [sampleAddr]
      selectedAddressId.value = sampleAddr.id
    }
    if (!orders.value.length) {
      const addr = selectedAddress.value ?? { ...DEMO_SAMPLE_ADDRESS, userId }
      orders.value = [createSampleOrder(userId, addr)]
    }
  }

  function clearSessionData() {
    addresses.value = []
    orders.value = []
    selectedAddressId.value = ''
    selectedShippingId.value = 'standart'
    syncedOrderIds.value = []
  }

  const findOrder = (id: string) => orders.value.find((order) => order.id === id)

  return {
    addresses,
    orders,
    selectedAddressId,
    selectedShippingId,
    selectedAddress,
    loaded,
    submitting,
    syncedOrderIds,
    shippingOptionsFor,
    selectedShippingFor,
    hydrateFromStorage,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    createOrderDraft,
    recordOrder,
    placeOrder,
    markOrderSynced,
    seedDemoOrderIfEmpty,
    clearSessionData,
    findOrder,
  }
})
