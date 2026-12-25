import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFbProfile,
} from 'firebase/auth'
import type { UserProfile } from '~/types'

const DEMO_SESSION_KEY = 'demo_oturum'

function firebaseErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : ''

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta veya şifre hatalı.'
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi girin.'
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresiyle zaten bir hesap var.'
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalı.'
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.'
    case 'auth/network-request-failed':
      return 'İnternet bağlantısı kurulamadı.'
    default:
      return 'İşlem tamamlanamadı. Lütfen bilgilerini kontrol edip tekrar dene.'
  }
}

/** Firebase Auth ve profil işlemleri (.env boşken yerel demo test kullanıcısını destekler). */
export function useAuth() {
  const auth = useAuthStore()
  const cart = useCartStore()
  const favorites = useFavoritesStore()
  const checkout = useCheckoutStore()
  const reviews = useReviewsStore()
  const toast = useToast()
  const { $firebase } = useNuxtApp()

  function waitForUserHydration(expectedUid: string): Promise<boolean> {
    if (auth.user?.uid === expectedUid && auth.syncReady && !auth.syncError) {
      return Promise.resolve(true)
    }
    if (!auth.hydrating && auth.syncError) {
      return Promise.resolve(false)
    }
    return new Promise((resolve) => {
      let timer: ReturnType<typeof setTimeout> | null = null
      let stop: (() => void) | null = null
      let settled = false
      const finish = (ok: boolean) => {
        if (settled) return
        settled = true
        if (timer) clearTimeout(timer)
        stop?.()
        resolve(ok)
      }
      stop = watch(
        [() => auth.user?.uid, () => auth.syncReady, () => auth.hydrating, () => auth.syncError],
        ([uid, syncReady, hydrating, syncError]) => {
          if (uid === expectedUid && syncReady && !syncError) {
            finish(true)
          } else if (!hydrating && syncError) {
            finish(false)
          }
        },
        { immediate: true },
      )
      if (settled) {
        stop()
        return
      }
      timer = setTimeout(() => finish(false), 10000)
    })
  }

  async function retrySync(): Promise<boolean> {
    if (!auth.configured || auth.isDemo) return true
    return $firebase.retrySync()
  }

  async function login(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
    if (!auth.configured || !$firebase.auth) {
      return {
        ok: false,
        error: 'Firebase ayarları (.env) henüz tanımlanmadı. Aşağıdan demo test kullanıcısıyla devam edebilirsin.',
      }
    }

    auth.loading = true
    auth.syncError = ''
    try {
      const credential = await signInWithEmailAndPassword($firebase.auth, email.trim(), password)
      // Profil ve uzak veriler yüklenmeden başarılı dönüp /hesabim -> /giris sekmesi olmasın
      const synced = await waitForUserHydration(credential.user.uid)
      if (!synced || !auth.isAuthenticated || auth.user?.uid !== credential.user.uid) {
        return {
          ok: false,
          error: auth.syncError || 'Hesap verileri yüklenemedi. Lütfen tekrar dene.',
        }
      }
      toast.show('Tekrar hoş geldin!')
      return { ok: true }
    } catch (error) {
      return { ok: false, error: firebaseErrorMessage(error) }
    } finally {
      auth.loading = false
    }
  }

  async function register(
    displayName: string,
    email: string,
    password: string,
  ): Promise<{ ok: boolean; error?: string }> {
    if (!auth.configured || !$firebase.auth || !$firebase.db) {
      return {
        ok: false,
        error: 'Firebase ayarları (.env) henüz tanımlanmadı. Örnek test kullanıcısıyla inceleme yapabilirsin.',
      }
    }

    auth.loading = true
    auth.registering = true
    auth.syncError = ''
    let createdAuthUser = false
    try {
      const credential = await createUserWithEmailAndPassword(
        $firebase.auth,
        email.trim(),
        password,
      )
      createdAuthUser = true
      const cleanName = displayName.trim()
      const profile: UserProfile = {
        uid: credential.user.uid,
        email: email.trim(),
        displayName: cleanName,
        phone: '',
        city: '',
        createdAt: new Date().toISOString(),
      }
      await updateFbProfile(credential.user, { displayName: cleanName })
      await saveUserProfile($firebase.db, profile)
      auth.user = profile
      auth.registering = false
      const synced = await waitForUserHydration(credential.user.uid)
      if (!synced) {
        return {
          ok: false,
          error:
            auth.syncError ||
            'Hesabın açıldı fakat ilk eşitleme tamamlanamadı. Sayfayı yenileyip devam edebilirsin.',
        }
      }
      toast.show('Hesabın oluşturuldu, hoş geldin!')
      return { ok: true }
    } catch (error) {
      if (createdAuthUser) {
        return {
          ok: false,
          error:
            'Hesabın açıldı fakat profil kaydı tamamlanamadı. Giriş yaparak profil bilgilerini güncelleyebilirsin.',
        }
      }
      return { ok: false, error: firebaseErrorMessage(error) }
    } finally {
      auth.registering = false
      auth.loading = false
    }
  }

  async function resetPassword(email: string): Promise<{ ok: boolean; error?: string }> {
    if (!auth.configured || !$firebase.auth) {
      return {
        ok: false,
        error: 'Firebase ayarları (.env) tanımlı olmadığı için e-posta gönderilemiyor.',
      }
    }

    auth.loading = true
    try {
      await sendPasswordResetEmail($firebase.auth, email.trim())
      toast.show('Şifre sıfırlama bağlantısı gönderildi')
      return { ok: true }
    } catch (error) {
      return { ok: false, error: firebaseErrorMessage(error) }
    } finally {
      auth.loading = false
    }
  }

  async function updateProfile(fields: Pick<UserProfile, 'displayName' | 'phone' | 'city'>) {
    if (!auth.user) return false
    const updated: UserProfile = {
      ...auth.user,
      displayName: fields.displayName.trim(),
      phone: fields.phone.trim(),
      city: fields.city.trim(),
    }

    auth.loading = true
    try {
      if (auth.configured && !auth.isDemo && $firebase.db && $firebase.auth?.currentUser) {
        await Promise.all([
          updateFbProfile($firebase.auth.currentUser, { displayName: updated.displayName }),
          saveUserProfile($firebase.db, updated),
        ])
      } else {
        try {
          localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(updated))
        } catch {
          // Depolama doluysa bellek içi güncelleme kalır
        }
      }
      auth.user = updated
      toast.show('Profil bilgilerin güncellendi')
      return true
    } catch {
      toast.show('Profil güncellenemedi', 'error')
      return false
    } finally {
      auth.loading = false
    }
  }

  /** .env boşken tüm hesap, sipariş, adres ve yorum akışlarını denemek için yerel demo oturumu. */
  async function loginAsDemoUser() {
    checkout.hydrateFromStorage()
    const profile: UserProfile = { ...DEMO_USER_PROFILE }
    auth.user = profile
    setAllStorageOwners(profile.uid)
    try {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(profile))
    } catch {
      // Depolama kapalıysa yine bellekte çalışır
    }
    checkout.seedDemoOrderIfEmpty(profile.uid)
    await reviews.loadForUser(profile.uid)
    toast.show('Demo test kullanıcısıyla giriş yapıldı', 'info')
  }

  async function logout() {
    if (auth.configured && !auth.isDemo && $firebase.auth) {
      await signOut($firebase.auth)
    } else {
      try {
        localStorage.removeItem(DEMO_SESSION_KEY)
      } catch {
        // Yok sayılır
      }
      auth.syncReady = false
      auth.syncError = ''
      auth.user = null
      cart.clear()
      favorites.clear()
      checkout.clearSessionData()
      reviews.clearUserReviews()
      setAllStorageOwners(GUEST_OWNER)
    }
    toast.show('Çıkış yapıldı', 'info')
  }

  return {
    auth,
    login,
    register,
    resetPassword,
    updateProfile,
    loginAsDemoUser,
    logout,
    retrySync,
  }
}
