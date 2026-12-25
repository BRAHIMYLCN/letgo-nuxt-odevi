const ADDRESSES_KEY = 'adresler'
const ORDERS_KEY = 'siparisler'
const STATE_KEY = 'odeme_durumu'

function saveJson(key: string, value: unknown) {
  try {
    const serialized = JSON.stringify(value)
    if (localStorage.getItem(key) !== serialized) localStorage.setItem(key, serialized)
  } catch {
    // Depolama doluysa uygulama yine çalışır
  }
}

/** Kayıtlı adresleri, siparişleri ve ödeme adım seçimlerini tarayıcıda saklar. */
export default defineNuxtPlugin(() => {
  const checkout = useCheckoutStore()

  onNuxtReady(() => {
    checkout.hydrateFromStorage()

    watch(() => checkout.addresses, (value) => saveJson(ADDRESSES_KEY, value))
    watch(() => checkout.orders, (value) => saveJson(ORDERS_KEY, value))
    watch(
      () => ({
        selectedAddressId: checkout.selectedAddressId,
        selectedShippingId: checkout.selectedShippingId,
      }),
      (value) => saveJson(STATE_KEY, value),
    )
  })
})
