/** Giriş yapmış kullanıcıyı giriş/kayıt/şifre-sıfırla sayfalarından hesabına yönlendirir. */
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return

  const auth = useAuthStore()
  await auth.waitForReady()

  if (auth.isAuthenticated) return navigateTo('/hesabim')
})
