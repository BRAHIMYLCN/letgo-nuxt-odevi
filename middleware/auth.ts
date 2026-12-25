/** Giriş gerektiren hesap sayfalarını korur; Firebase oturum kontrolünü bekler. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const auth = useAuthStore()
  await auth.waitForReady()

  if (!auth.isAuthenticated) {
    useToast().show('Bu sayfayı görmek için giriş yapmalısın', 'info')
    return navigateTo({ path: '/giris', query: { yonlendir: to.fullPath } })
  }
})
