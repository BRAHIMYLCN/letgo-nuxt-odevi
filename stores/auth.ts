import type { UserProfile } from '~/types'

/** Kimlik doğrulama ve kullanıcı profili durumu */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserProfile | null>(null)
  /** .env içinde Firebase web ayarları tanımlı mı */
  const configured = ref(false)
  /** İlk oturum kontrolü tamamlandı mı (middleware'ler bunu bekler) */
  const ready = ref(false)
  const loading = ref(false)
  /** Uzak veriler okunup birleştirilmeden Firestore'a yazmayı önleyen kilit */
  const syncReady = ref(false)
  /** Aktif kullanıcı hidrasyonu sürüyor mu */
  const hydrating = ref(false)
  /** Kayıt akışı sürerken onAuthStateChanged'in varsayılan profil yazmasını önler */
  const registering = ref(false)
  /** Son hidrasyon veya eşitleme hatası */
  const syncError = ref('')

  const isAuthenticated = computed(() => user.value !== null)
  const uid = computed(() => user.value?.uid ?? '')
  const isDemo = computed(() => Boolean(user.value?.isDemo))
  const shortName = computed(() => {
    const raw = user.value?.displayName.trim()
    if (!raw) return 'Hesabım'
    return raw.split(/\s+/)[0] ?? 'Hesabım'
  })

  function waitForReady(): Promise<void> {
    if ((ready.value && !hydrating.value && !registering.value) || !import.meta.client) {
      return Promise.resolve()
    }
    return new Promise((resolve) => {
      const stop = watch(
        [ready, hydrating, registering],
        ([isReady, isHydrating, isRegistering]) => {
          if (isReady && !isHydrating && !isRegistering) {
            stop()
            resolve()
          }
        },
        { immediate: true },
      )
    })
  }

  return {
    user,
    configured,
    ready,
    loading,
    syncReady,
    hydrating,
    registering,
    syncError,
    isAuthenticated,
    uid,
    isDemo,
    shortName,
    waitForReady,
  }
})
