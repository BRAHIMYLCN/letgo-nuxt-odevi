const KEY = 'sepet'

/** Sepet tarayıcıda saklanır, sayfa yenilenince kalır ve fiyat/stok API'den tazelenir. */
export default defineNuxtPlugin(() => {
  const cart = useCartStore()
  const { refresh } = useCart()

  // Sunucu tarayıcıdaki sepeti bilmez. Hidrasyon farkı olmasın diye
  // kayıt, sayfa hazır olduktan sonra okunur.
  onNuxtReady(() => {
    cart.items = parseStoredCart(localStorage.getItem(KEY))
    cart.loaded = true
    if (cart.items.length) void refresh({ force: true })

    watch(
      () => cart.items,
      (items) => {
        try {
          const serialized = JSON.stringify(items)
          if (localStorage.getItem(KEY) !== serialized) localStorage.setItem(KEY, serialized)
        } catch {
          // Depolama doluysa ya da kapalıysa uygulama yine çalışmaya devam eder
        }
      },
    )

    // Başka sekmede yapılan sepet değişikliği burada da güncellenir
    window.addEventListener('storage', (event) => {
      if (event.key === KEY || event.key === null) {
        cart.items = parseStoredCart(localStorage.getItem(KEY))
        if (cart.items.length) void refresh({ force: true })
      }
    })
  })
})
