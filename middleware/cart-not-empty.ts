/**
 * Boş sepetle ödeme adımlarına girilmesini engeller.
 * onNuxtReady beklenmeden yerel kayıt eşzamanlı okunur, sayfa yenilemede yarış oluşmaz.
 */
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return

  const cart = useCartStore()
  const checkout = useCheckoutStore()
  cart.hydrateFromStorage()
  checkout.hydrateFromStorage()

  if (cart.isEmpty) {
    useToast().show('Ödeme adımları için sepetinde en az bir ürün olmalı', 'info')
    return navigateTo('/sepet')
  }
})
