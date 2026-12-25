import type { UserReview } from '~/types'

const STORAGE_KEY = 'kullanici_yorumlari'

function readLocalReviews(): UserReview[] {
  if (!import.meta.client) return []
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as UserReview[]) : []
  } catch {
    return []
  }
}

function writeLocalReviews(reviews: UserReview[]) {
  if (!import.meta.client) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews))
  } catch {
    // Depolama doluysa uygulama yine çalışır
  }
}

const byNewest = (a: UserReview, b: UserReview) =>
  String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))

function mergeById(primary: UserReview[], secondary: UserReview[]): UserReview[] {
  const map = new Map<string, UserReview>()
  for (const item of secondary) map.set(item.id, item)
  for (const item of primary) map.set(item.id, item)
  return [...map.values()].sort(byNewest)
}

/** Kullanıcıların yazdığı ürün yorumları (Firestore reviews/{id} veya yerel demo kaydı) */
export const useReviewsStore = defineStore('reviews', () => {
  const byProduct = ref<Record<number, UserReview[]>>({})
  const userReviews = ref<UserReview[]>([])
  const loadingByProduct = ref<Record<number, boolean>>({})
  const errorByProduct = ref<Record<number, string>>({})
  const loadingUser = ref(false)
  const saving = ref(false)
  const userError = ref('')

  const productSeq = new Map<number, number>()
  const sessionAddedIds = new Set<string>()
  const sessionRemovedIds = new Set<string>()
  let userSeq = 0

  const forProduct = (productId: number): UserReview[] => byProduct.value[productId] ?? []
  const isLoadingProduct = (productId: number): boolean => Boolean(loadingByProduct.value[productId])
  const errorForProduct = (productId: number): string => errorByProduct.value[productId] ?? ''

  function dbIfRemote() {
    const auth = useAuthStore()
    const { $firebase } = useNuxtApp()
    if (auth.configured && $firebase.db) return $firebase.db
    return null
  }

  async function loadForProduct(productId: number) {
    const seq = (productSeq.get(productId) ?? 0) + 1
    productSeq.set(productId, seq)
    loadingByProduct.value = { ...loadingByProduct.value, [productId]: true }
    errorByProduct.value = { ...errorByProduct.value, [productId]: '' }
    try {
      const db = dbIfRemote()
      const list = db
        ? await listProductReviews(db, productId)
        : readLocalReviews().filter((review) => review.productId === productId).sort(byNewest)
      if (productSeq.get(productId) !== seq) return
      // Yükleme sürerken eklenmiş yeni yorumların ezilmesini ve silinenlerin geri gelmesini önle
      const existing = byProduct.value[productId] ?? []
      const filteredRemote = list.filter((item) => !sessionRemovedIds.has(item.id))
      const pendingLocal = existing.filter((item) => sessionAddedIds.has(item.id))
      const merged = db ? mergeById(filteredRemote, pendingLocal) : filteredRemote
      byProduct.value = { ...byProduct.value, [productId]: merged }
    } catch {
      if (productSeq.get(productId) !== seq) return
      errorByProduct.value = {
        ...errorByProduct.value,
        [productId]: 'Kullanıcı yorumları şu anda alınamadı.',
      }
    } finally {
      if (productSeq.get(productId) === seq) {
        loadingByProduct.value = { ...loadingByProduct.value, [productId]: false }
      }
    }
  }

  async function loadForUser(uid: string) {
    if (!uid) {
      userSeq++
      userReviews.value = []
      userError.value = ''
      loadingUser.value = false
      return
    }
    const seq = ++userSeq
    loadingUser.value = true
    userError.value = ''
    try {
      const auth = useAuthStore()
      const db = auth.isDemo ? null : dbIfRemote()
      const list = db
        ? await listUserReviews(db, uid)
        : readLocalReviews().filter((review) => review.userId === uid).sort(byNewest)
      if (seq !== userSeq) return
      userReviews.value = list
    } catch {
      if (seq !== userSeq) return
      userError.value = 'Yorumların şu anda yüklenemedi.'
    } finally {
      if (seq === userSeq) loadingUser.value = false
    }
  }

  async function addReview(payload: {
    productId: number
    productSlug: string
    productTitle: string
    rating: number
    comment: string
  }): Promise<UserReview | null> {
    const auth = useAuthStore()
    if (!auth.user) return null
    saving.value = true
    const review: UserReview = {
      id: `REV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      userId: auth.user.uid,
      productId: payload.productId,
      productSlug: payload.productSlug,
      productTitle: payload.productTitle,
      author: auth.user.displayName || auth.user.email,
      rating: Math.min(5, Math.max(1, Math.trunc(payload.rating))),
      comment: payload.comment.trim(),
      createdAt: new Date().toISOString(),
    }

    try {
      const db = auth.isDemo ? null : dbIfRemote()
      if (db) {
        await saveUserReview(db, review)
      } else {
        const next = [review, ...readLocalReviews()]
        writeLocalReviews(next)
      }

      const existing = byProduct.value[payload.productId] ?? []
      sessionAddedIds.add(review.id)
      sessionRemovedIds.delete(review.id)
      byProduct.value = { ...byProduct.value, [payload.productId]: mergeById([review], existing) }
      userReviews.value = mergeById([review], userReviews.value)
      return review
    } finally {
      saving.value = false
    }
  }

  async function removeReview(review: UserReview) {
    const auth = useAuthStore()
    if (!auth.user || auth.user.uid !== review.userId) return
    const db = auth.isDemo ? null : dbIfRemote()
    if (db) {
      await deleteUserReview(db, review.id)
    } else {
      writeLocalReviews(readLocalReviews().filter((item) => item.id !== review.id))
    }

    sessionAddedIds.delete(review.id)
    sessionRemovedIds.add(review.id)
    userReviews.value = userReviews.value.filter((item) => item.id !== review.id)
    const prodList = byProduct.value[review.productId]
    if (prodList) {
      byProduct.value = {
        ...byProduct.value,
        [review.productId]: prodList.filter((item) => item.id !== review.id),
      }
    }
  }

  function clearUserReviews() {
    userSeq++
    sessionAddedIds.clear()
    sessionRemovedIds.clear()
    userReviews.value = []
    userError.value = ''
  }

  return {
    byProduct,
    userReviews,
    loadingByProduct,
    errorByProduct,
    loadingUser,
    saving,
    userError,
    forProduct,
    isLoadingProduct,
    errorForProduct,
    loadForProduct,
    loadForUser,
    addReview,
    removeReview,
    clearUserReviews,
  }
})
