import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore/lite'
import type { Address, CartItem, FirebaseServices, Order, UserProfile } from '~/types'

const DEMO_SESSION_KEY = 'demo_oturum'

/** Misafir sepetiyle hesaptaki sepeti birleştirir; stok üst sınırını muhafazakâr tutar. */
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
    const maxStock = existing ? Math.min(localItem.stock, existing.stock) : localItem.stock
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

function mergeByIdWithOwnership<T extends { id: string; userId?: string }>(
  remote: T[],
  localGuest: T[],
  uid: string,
): { merged: T[]; added: T[] } {
  const remoteIds = new Set(remote.map((item) => item.id))
  const added = localGuest
    .filter((item) => !item.userId && !remoteIds.has(item.id))
    .map((item) => ({ ...item, userId: uid }))
  return {
    merged: [...added, ...remote],
    added,
  }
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
  const toast = useToast()
  const { refresh: refreshCart } = useCart()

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
    const services: FirebaseServices = {
      configured: false,
      app: null,
      auth: null,
      db: null,
      retrySync: async () => true,
    }
    nuxtApp.provide('firebase', services)

    await runWhenSafe(() => {
      const demoUser = readDemoSession()
      if (demoUser) {
        authStore.user = demoUser
        setAllStorageOwners(demoUser.uid)
        checkoutStore.hydrateFromStorage()
        void reviewsStore.loadForUser(demoUser.uid)
      }
      authStore.ready = true
    })

    return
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
  let sessionEpoch = 0
  let lastUid = ''
  let applyingRemoteState = false
  let activeHydration: Promise<void> | null = null

  // Hidrasyon sırasında gelen kullanıcı değişiklikleri kaybolmasın diye işaretlenir
  let dirtyCart = false
  let dirtyFavs = false
  let dirtyAddresses = false
  let dirtyOrders = false

  // Firestore yazmaları sıraya alınır; yavaş eski yazma yeniyi ezmez
  let cartWriteQueue: Promise<void> = Promise.resolve()
  let favWriteQueue: Promise<void> = Promise.resolve()
  let addressWriteQueue: Promise<void> = Promise.resolve()
  let orderWriteQueue: Promise<void> = Promise.resolve()

  function runHydration(uid: string, email: string, displayName: string): Promise<void> {
    const task = hydrateRemoteForUser(uid, email, displayName)
    activeHydration = task
    void task.finally(() => {
      if (activeHydration === task) activeHydration = null
    })
    return task
  }

  async function retrySync(): Promise<boolean> {
    const current = fbAuth.currentUser
    if (!current) return false
    if (activeHydration) {
      await activeHydration
      return authStore.syncReady && !authStore.syncError
    }
    lastUid = current.uid
    await runHydration(current.uid, current.email ?? '', current.displayName ?? '')
    return authStore.syncReady && !authStore.syncError
  }

  // Servisler ilk hidrasyondan önce sağlanır; CSR'da $firebase.db hemen hazırdır
  const services: FirebaseServices = { configured: true, app, auth: fbAuth, db, retrySync }
  nuxtApp.provide('firebase', services)

  function clearActiveSession() {
    sessionEpoch++
    activeHydration = null
    authStore.hydrating = false
    authStore.syncReady = false
    authStore.syncError = ''
    authStore.user = null
    cartStore.clear()
    favStore.clear()
    checkoutStore.clearSessionData()
    reviewsStore.clearUserReviews()
    previousAddressIds.clear()
    previousOrderIds.clear()
    dirtyCart = false
    dirtyFavs = false
    dirtyAddresses = false
    dirtyOrders = false
    setAllStorageOwners(GUEST_OWNER)
  }

  function isSessionCurrent(epoch: number, uid: string): boolean {
    return epoch === sessionEpoch && fbAuth.currentUser?.uid === uid
  }

  function waitUntilNotRegistering(): Promise<void> {
    if (!authStore.registering) return Promise.resolve()
    return new Promise((resolve) => {
      const stop = watch(
        () => authStore.registering,
        (busy) => {
          if (!busy) {
            stop()
            resolve()
          }
        },
        { immediate: true },
      )
    })
  }

  function queueCartSync(uid: string, items: CartItem[]) {
    const snapshot = items.map((item) => ({ ...item, variants: [...item.variants] }))
    const epoch = sessionEpoch
    cartWriteQueue = cartWriteQueue
      .catch(() => undefined)
      .then(async () => {
        if (!isSessionCurrent(epoch, uid)) return
        await saveUserCart(db, uid, snapshot)
      })
      .catch(() => {
        if (isSessionCurrent(epoch, uid)) {
          toast.show('Sepet buluta kaydedilemedi. Bağlantını kontrol et.', 'error')
        }
      })
  }

  function queueFavSync(uid: string, ids: number[]) {
    const snapshot = [...ids]
    const epoch = sessionEpoch
    favWriteQueue = favWriteQueue
      .catch(() => undefined)
      .then(async () => {
        if (!isSessionCurrent(epoch, uid)) return
        await saveUserFavorites(db, uid, snapshot)
      })
      .catch(() => {
        if (isSessionCurrent(epoch, uid)) {
          toast.show('Favoriler buluta kaydedilemedi.', 'error')
        }
      })
  }

  async function syncAddresses(uid: string, addresses: Address[], epoch: number) {
    const currentIds = new Set(addresses.map((a) => a.id))
    let failed = false

    for (const oldId of [...previousAddressIds]) {
      if (!currentIds.has(oldId)) {
        try {
          if (!isSessionCurrent(epoch, uid)) return
          await deleteUserAddress(db, oldId)
          previousAddressIds.delete(oldId)
        } catch {
          failed = true
        }
      }
    }

    for (const address of addresses) {
      const owned: Address = { ...address, userId: uid }
      try {
        if (!isSessionCurrent(epoch, uid)) return
        await saveUserAddress(db, owned)
        previousAddressIds.add(owned.id)
      } catch {
        failed = true
      }
    }

    if (failed && isSessionCurrent(epoch, uid)) {
      toast.show('Bazı adres değişiklikleri buluta kaydedilemedi.', 'error')
    }
  }

  async function syncOrders(uid: string, orders: Order[], epoch: number) {
    let failed = false
    for (const order of orders) {
      if (previousOrderIds.has(order.id)) continue
      if (checkoutStore.syncedOrderIds.includes(order.id)) {
        previousOrderIds.add(order.id)
        continue
      }
      const owned: Order = {
        ...order,
        userId: uid,
        address: { ...order.address, userId: uid },
      }
      try {
        if (!isSessionCurrent(epoch, uid)) return
        await saveUserOrder(db, owned)
        previousOrderIds.add(owned.id)
      } catch {
        failed = true
      }
    }

    if (failed && isSessionCurrent(epoch, uid)) {
      toast.show('Sipariş buluta kaydedilemedi. Daha sonra tekrar kontrol et.', 'error')
    }
  }

  function queueAddressSync(uid: string, addresses: Address[], epoch: number) {
    const snapshot = addresses.map((a) => ({ ...a }))
    addressWriteQueue = addressWriteQueue
      .catch(() => undefined)
      .then(() => syncAddresses(uid, snapshot, epoch))
  }

  function queueOrderSync(uid: string, orders: Order[], epoch: number) {
    const snapshot = orders.map((o) => ({
      ...o,
      items: o.items.map((item) => ({ ...item, variants: [...item.variants] })),
      address: { ...o.address },
      shippingOption: { ...o.shippingOption },
    }))
    orderWriteQueue = orderWriteQueue
      .catch(() => undefined)
      .then(() => syncOrders(uid, snapshot, epoch))
  }

  async function hydrateRemoteForUser(uid: string, email: string, displayName: string) {
    const epoch = ++sessionEpoch
    authStore.syncReady = false
    authStore.hydrating = true
    authStore.syncError = ''
    dirtyCart = false
    dirtyFavs = false
    dirtyAddresses = false
    dirtyOrders = false

    try {
      // Kayıt işlemi sürüyorsa gerçek displayName profilinin yazılmasını bekle
      if (authStore.registering) {
        await waitUntilNotRegistering()
        if (!isSessionCurrent(epoch, uid)) return
      }

      const resolvedDisplayName = fbAuth.currentUser?.displayName || displayName

      cartStore.hydrateFromStorage()
      favStore.hydrateFromStorage()
      checkoutStore.hydrateFromStorage()

      const cartOwner = readStorageOwner(OWNER_KEYS.cart)
      const favOwner = readStorageOwner(OWNER_KEYS.favorites)
      const checkoutOwner = readStorageOwner(OWNER_KEYS.checkout)

      // KRİTİK SIRA: Önce uzak verileri oku → sahip kuralıyla birleştir → sonra yazma kilidini aç
      const [remoteProfile, remoteCart, remoteFavs, remoteAddresses, remoteOrders] =
        await Promise.all([
          getUserProfile(db, uid),
          getUserCart(db, uid),
          getUserFavorites(db, uid),
          listUserAddresses(db, uid),
          listUserOrders(db, uid),
        ])

      if (!isSessionCurrent(epoch, uid)) return

      const profile: UserProfile = remoteProfile ?? {
        uid,
        email,
        displayName: resolvedDisplayName || email.split('@')[0] || 'Kullanıcı',
        phone: '',
        city: '',
        createdAt: new Date().toISOString(),
      }
      if (!remoteProfile) {
        await saveUserProfile(db, profile)
        if (!isSessionCurrent(epoch, uid)) return
      }
      authStore.user = profile

      const runLocalApply = (fn: () => void) => {
        applyingRemoteState = true
        try {
          fn()
        } finally {
          applyingRemoteState = false
        }
      }

      // Sepet: önce buluta yaz, sonra yereli güncelle; böylece başarısız denemede adet katlanmaz
      const hasGuestCart = cartOwner === GUEST_OWNER && cartStore.items.length > 0
      const nextCart = hasGuestCart ? mergeCarts(remoteCart, cartStore.items) : remoteCart
      if (hasGuestCart) {
        await saveUserCart(db, uid, nextCart)
        if (!isSessionCurrent(epoch, uid)) return
      }
      runLocalApply(() => {
        cartStore.items = nextCart
      })
      writeStorageOwner(OWNER_KEYS.cart, uid)

      // Favoriler: aynı güvenli sıra
      const hasGuestFavs = favOwner === GUEST_OWNER && favStore.ids.length > 0
      const nextFavs = hasGuestFavs ? [...new Set([...favStore.ids, ...remoteFavs])] : remoteFavs
      if (hasGuestFavs) {
        await saveUserFavorites(db, uid, nextFavs)
        if (!isSessionCurrent(epoch, uid)) return
      }
      runLocalApply(() => {
        favStore.ids = nextFavs
      })
      writeStorageOwner(OWNER_KEYS.favorites, uid)

      // Adresler ve siparişler: yalnız misafir (userId boş) kayıtları taşı; önce buluta yaz, sonra uygula
      const guestAddresses = checkoutOwner === GUEST_OWNER ? checkoutStore.addresses : []
      const guestOrders = checkoutOwner === GUEST_OWNER ? checkoutStore.orders : []
      const { merged: mergedAddresses, added: addedAddresses } = mergeByIdWithOwnership(
        remoteAddresses,
        guestAddresses,
        uid,
      )
      const { merged: mergedOrders, added: addedOrders } = mergeByIdWithOwnership(
        remoteOrders,
        guestOrders,
        uid,
      )

      const syncedAddresses = new Set(remoteAddresses.map((a) => a.id))
      const syncedOrders = new Set(remoteOrders.map((o) => o.id))

      for (const addr of addedAddresses) {
        await saveUserAddress(db, addr)
        if (!isSessionCurrent(epoch, uid)) return
        syncedAddresses.add(addr.id)
      }
      for (const order of addedOrders) {
        const ownedOrder: Order = {
          ...order,
          userId: uid,
          address: { ...order.address, userId: uid },
        }
        await saveUserOrder(db, ownedOrder)
        if (!isSessionCurrent(epoch, uid)) return
        syncedOrders.add(ownedOrder.id)
      }

      runLocalApply(() => {
        const prevSelected = checkoutStore.selectedAddressId
        checkoutStore.addresses = mergedAddresses
        checkoutStore.orders = mergedOrders
        const hasPrev = mergedAddresses.some((a) => a.id === prevSelected)
        checkoutStore.selectedAddressId = hasPrev
          ? prevSelected
          : mergedAddresses.length
            ? (mergedAddresses.find((a) => a.isDefault)?.id ?? mergedAddresses[0]!.id)
            : ''
      })

      previousAddressIds = syncedAddresses
      previousOrderIds = syncedOrders
      writeStorageOwner(OWNER_KEYS.checkout, uid)

      await reviewsStore.loadForUser(uid)
      if (!isSessionCurrent(epoch, uid)) return

      authStore.syncReady = true

      // Birleştirme sonrası ürün bazlı güncel stok ve fiyatları API'den doğrula
      if (cartStore.items.length) void refreshCart({ force: true })

      // Hidrasyon sürerken gelen kullanıcı değişikliklerini hemen gönder
      if (dirtyCart) {
        dirtyCart = false
        queueCartSync(uid, cartStore.items)
      }
      if (dirtyFavs) {
        dirtyFavs = false
        queueFavSync(uid, favStore.ids)
      }
      if (dirtyAddresses) {
        dirtyAddresses = false
        queueAddressSync(uid, checkoutStore.addresses, epoch)
      }
      if (dirtyOrders) {
        dirtyOrders = false
        queueOrderSync(uid, checkoutStore.orders, epoch)
      }
    } catch (error) {
      if (epoch === sessionEpoch) {
        lastUid = ''
        authStore.syncReady = false
        authStore.syncError = 'Hesap verilerin sunucudan alınamadı. Lütfen tekrar dene.'
        toast.show(authStore.syncError, 'error')
      }
      console.error('Firebase kullanıcı verisi eşitlenemedi:', error)
    } finally {
      if (epoch === sessionEpoch) {
        authStore.hydrating = false
        authStore.ready = true
      }
    }
  }

  // Uzak değişiklik izleyicileri: flush: 'sync' ile runLocalApply sırasında yanlışlıkla dirty işaretlenmez
  watch(
    () => cartStore.items,
    (items) => {
      if (applyingRemoteState || !authStore.user || authStore.isDemo) return
      if (!authStore.syncReady) {
        if (authStore.hydrating) dirtyCart = true
        return
      }
      queueCartSync(authStore.user.uid, items)
    },
    { deep: true, flush: 'sync' },
  )

  watch(
    () => favStore.ids,
    (ids) => {
      if (applyingRemoteState || !authStore.user || authStore.isDemo) return
      if (!authStore.syncReady) {
        if (authStore.hydrating) dirtyFavs = true
        return
      }
      queueFavSync(authStore.user.uid, ids)
    },
    { deep: true, flush: 'sync' },
  )

  watch(
    () => checkoutStore.addresses,
    (addresses) => {
      if (applyingRemoteState || !authStore.user || authStore.isDemo) return
      if (!authStore.syncReady) {
        if (authStore.hydrating) dirtyAddresses = true
        return
      }
      queueAddressSync(authStore.user.uid, addresses, sessionEpoch)
    },
    { deep: true, flush: 'sync' },
  )

  watch(
    () => checkoutStore.orders,
    (orders) => {
      if (applyingRemoteState || !authStore.user || authStore.isDemo) return
      if (!authStore.syncReady) {
        if (authStore.hydrating) dirtyOrders = true
        return
      }
      queueOrderSync(authStore.user.uid, orders, sessionEpoch)
    },
    { deep: true, flush: 'sync' },
  )

  await runWhenSafe(async () => {
    let firstEventHandled = false
    let initialResolve: (() => void) | null = null
    const firstEventDone = new Promise<void>((resolve) => {
      initialResolve = resolve
    })

    onAuthStateChanged(fbAuth, async (fbUser) => {
      try {
        if (fbUser) {
          if (fbUser.uid !== lastUid) {
            if (lastUid) clearActiveSession()
            lastUid = fbUser.uid
            await runHydration(fbUser.uid, fbUser.email ?? '', fbUser.displayName ?? '')
          }
        } else if (lastUid || authStore.user) {
          lastUid = ''
          clearActiveSession()
        }
      } finally {
        if (!firstEventHandled) {
          firstEventHandled = true
          authStore.ready = true
          initialResolve?.()
        }
      }
    })

    try {
      await Promise.all([fbAuth.authStateReady(), firstEventDone])
    } catch {
      authStore.ready = true
    }
  })
})
