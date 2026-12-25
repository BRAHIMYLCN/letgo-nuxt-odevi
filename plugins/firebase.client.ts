import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore/lite'
import type { Address, CartItem, FirebaseServices, UserProfile } from '~/types'

const DEMO_SESSION_KEY = 'demo_oturum'

/** Misafir sepetiyle hesaptaki sepeti birleştirir; ürün bazlı stok sınırını aşmaz. */
function mergeCarts(remote: CartItem[], local: CartItem[]): CartItem[] {
  if (!local.length) return remote
  if (!remote.length) return local

  const result: CartItem[] = remote.map((item) => ({ ...item, variants: [...item.variants] }))
  const usedByProduct = new Map<number, number>()
  for (const item of result) {
    usedByProduct.set(item.id, (usedByProduct.get(item.id) ?? 0) + item.quantity)
  }

  for (const localItem of local) {
    const existing = result.find((item) => item.key === localItem.key)
    const used = usedByProduct.get(localItem.id) ?? 0
    const maxStock = Math.max(localItem.stock, existing?.stock ?? 0)
    const remaining = maxStock - used
    if (remaining <= 0) continue

    if (existing) {
      const addQty = Math.min(remaining, localItem.quantity)
      existing.quantity += addQty
      usedByProduct.set(localItem.id, used + addQty)
    } else {
      const qty = Math.min(remaining, localItem.quantity)
      result.unshift({ ...localItem, variants: [...localItem.variants], quantity: qty })
      usedByProduct.set(localItem.id, used + qty)
    }
  }
  return result
}

function readDemoSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'uid' in parsed &&
      'email' in parsed &&
      typeof (parsed as { uid: unknown }).uid === 'string' &&
      typeof (parsed as { email: unknown }).email === 'string'
    ) {
      return parsed as UserProfile
    }
  } catch {
    // Bozuk kayıt yok sayılır
  }
  return null
}

/**
 * Firebase Auth ve Firestore (lite) istemci eklentisi.
 * .env alanları boşsa asla çökmez; site açılır ve demo test modu çalışır.
 */
export default defineNuxtPlugin(async (nuxtApp) => {
  const config = useRuntimeConfig().public
  const authStore = useAuthStore()
  const cartStore = useCartStore()
  const favStore = useFavoritesStore()
  const checkoutStore = useCheckoutStore()
  const reviewsStore = useReviewsStore()

  // SSR sayfalarında sunucu oturumu bilmez; hidrasyon farkı olmaması için oturum
  // ilk çizimden sonra (onNuxtReady) okunur. CSR sayfalarında (/giris, /hesabim)
  // ise hidrasyon yoktur ve middleware beklediği için hemen çalışmalıdır.
  const runWhenSafe = async (init: () => void | Promise<void>) => {
    if (nuxtApp.payload.serverRendered) {
      onNuxtReady(() => void init())
      return
    }
    await init()
  }

  const hasConfig = Boolean(
    config.firebaseApiKey &&
      config.firebaseAuthDomain &&
      config.firebaseProjectId &&
      config.firebaseAppId,
  )

  if (!hasConfig) {
    authStore.configured = false
    await runWhenSafe(() => {
      const demoUser = readDemoSession()
      if (demoUser) {
        authStore.user = demoUser
        checkoutStore.hydrateFromStorage()
        void reviewsStore.loadForUser(demoUser.uid)
      }
      authStore.ready = true
    })

    const services: FirebaseServices = { configured: false, app: null, auth: null, db: null }
    return { provide: { firebase: services } }
  }

  const app = getApps().length
    ? getApp()
    : initializeApp({
        apiKey: config.firebaseApiKey,
        authDomain: config.firebaseAuthDomain,
        projectId: config.firebaseProjectId,
        storageBucket: config.firebaseStorageBucket || undefined,
        messagingSenderId: config.firebaseMessagingSenderId || undefined,
        appId: config.firebaseAppId,
      })

  const fbAuth = getAuth(app)
  const db = getFirestore(app)
  authStore.configured = true

  let previousAddressIds = new Set<string>()
  let previousOrderIds = new Set<string>()

  async function hydrateRemoteForUser(uid: string, email: string, displayName: string) {
    authStore.syncReady = false
    try {
      cartStore.hydrateFromStorage()
      checkoutStore.hydrateFromStorage()

      // KRİTİK SIRA: Önce uzak verileri oku → sonra birleştir → sonra yazma kilidini aç
      const [remoteProfile, remoteCart, remoteFavs, remoteAddresses, remoteOrders] =
        await Promise.all([
          getUserProfile(db, uid),
          getUserCart(db, uid),
          getUserFavorites(db, uid),
          listUserAddresses(db, uid),
          listUserOrders(db, uid),
        ])

      const profile: UserProfile = remoteProfile ?? {
        uid,
        email,
        displayName: displayName || email.split('@')[0] || 'Kullanıcı',
        phone: '',
        city: '',
        createdAt: new Date().toISOString(),
      }
      if (!remoteProfile) await saveUserProfile(db, profile)
      authStore.user = profile

      // Sepet ve favori birleştirme: boş yerel liste uzak listeyi asla ezmez
      const mergedCart = mergeCarts(remoteCart, cartStore.items)
      cartStore.items = mergedCart
      if (cartStore.items.length) await saveUserCart(db, uid, mergedCart)

      const mergedFavs = [...new Set([...favStore.ids, ...remoteFavs])]
      favStore.ids = mergedFavs
      if (mergedFavs.length) await saveUserFavorites(db, uid, mergedFavs)

      checkoutStore.addresses = remoteAddresses
      checkoutStore.orders = remoteOrders
      if (remoteAddresses.length) {
        checkoutStore.selectedAddressId =
          remoteAddresses.find((a) => a.isDefault)?.id ?? remoteAddresses[0]!.id
      }
      previousAddressIds = new Set(remoteAddresses.map((a) => a.id))
      previousOrderIds = new Set(remoteOrders.map((o) => o.id))

      await reviewsStore.loadForUser(uid)
      authStore.syncReady = true
    } catch (error) {
      console.error('Firebase kullanıcı verisi eşitlenemedi:', error)
    }
  }

  // Uzak değişiklik izleyicileri: yalnız auth.syncReady === true iken Firestore'a yazar
  watch(
    () => cartStore.items,
    (items) => {
      if (!authStore.syncReady || !authStore.user || authStore.isDemo) return
      void saveUserCart(db, authStore.user.uid, items)
    },
    { deep: true },
  )

  watch(
    () => favStore.ids,
    (ids) => {
      if (!authStore.syncReady || !authStore.user || authStore.isDemo) return
      void saveUserFavorites(db, authStore.user.uid, ids)
    },
    { deep: true },
  )

  watch(
    () => checkoutStore.addresses,
    (addresses) => {
      if (!authStore.syncReady || !authStore.user || authStore.isDemo) return
      const uid = authStore.user.uid
      const currentIds = new Set(addresses.map((a) => a.id))
      for (const oldId of previousAddressIds) {
        if (!currentIds.has(oldId)) void deleteUserAddress(db, oldId)
      }
      for (const address of addresses) {
        const owned: Address = { ...address, userId: uid }
        void saveUserAddress(db, owned)
      }
      previousAddressIds = currentIds
    },
    { deep: true },
  )

  watch(
    () => checkoutStore.orders,
    (orders) => {
      if (!authStore.syncReady || !authStore.user || authStore.isDemo) return
      const uid = authStore.user.uid
      for (const order of orders) {
        if (!previousOrderIds.has(order.id)) {
          void saveUserOrder(db, { ...order, userId: uid })
          previousOrderIds.add(order.id)
        }
      }
    },
    { deep: true },
  )

  let lastUid = ''
  await runWhenSafe(async () => {
    onAuthStateChanged(fbAuth, async (fbUser) => {
      if (fbUser) {
        if (fbUser.uid !== lastUid) {
          lastUid = fbUser.uid
          await hydrateRemoteForUser(fbUser.uid, fbUser.email ?? '', fbUser.displayName ?? '')
        }
      } else if (lastUid) {
        lastUid = ''
        authStore.syncReady = false
        authStore.user = null
        cartStore.clear()
        favStore.ids = []
        checkoutStore.clearSessionData()
        reviewsStore.clearUserReviews()
        previousAddressIds.clear()
        previousOrderIds.clear()
      }
      authStore.ready = true
    })

    try {
      await fbAuth.authStateReady()
    } catch {
      // İlk oturum kontrolü hata verse bile site açılır
    }
    authStore.ready = true
  })

  const services: FirebaseServices = { configured: true, app, auth: fbAuth, db }
  return { provide: { firebase: services } }
})
