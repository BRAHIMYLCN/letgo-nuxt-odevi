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

const byNewest = (a: UserReview, b: UserReview) => b.createdAt.localeCompare(a.createdAt)

/** Kullanıcıların yazdığı ürün yorumları (Firestore reviews/{id} veya yerel demo kaydı) */
export const useReviewsStore = defineStore('reviews', () => {
  const byProduct = ref<Record<number, UserReview[]>>({})
  const userReviews = ref<UserReview[]>([])
  const loadingProduct = ref(false)
  const loadingUser = ref(false)
  const saving = ref(false)

  const forProduct = (productId: number): UserReview[] => byProduct.value[productId] ?? []

  function dbIfRemote() {
    const auth = useAuthStore()
    const { $firebase } = useNuxtApp()
    if (auth.configured && $firebase.db) return $firebase.db
    return null
  }

  async function loadForProduct(productId: number) {
    loadingProduct.value = true
    try {
      const db = dbIfRemote()
      const list = db
        ? await listProductReviews(db, productId)
        : readLocalReviews().filter((review) => review.productId === productId).sort(byNewest)
      byProduct.value = { ...byProduct.value, [productId]: list }
    } catch {
      // Ek yorumlar alınamazsa ürün sayfasının gerisi açık kalır
    } finally {
      loadingProduct.value = false
    }
  }

  async function loadForUser(uid: string) {
    if (!uid) {
      userReviews.value = []
      return
    }
    loadingUser.value = true
    try {
      const auth = useAuthStore()
      const db = auth.isDemo ? null : dbIfRemote()
      userReviews.value = db
        ? await listUserReviews(db, uid)
        : readLocalReviews().filter((review) => review.userId === uid).sort(byNewest)
    } catch {
      userReviews.value = []
    } finally {
      loadingUser.value = false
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
      rating: payload.rating,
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
      byProduct.value = { ...byProduct.value, [payload.productId]: [review, ...existing] }
      userReviews.value = [review, ...userReviews.value]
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
    userReviews.value = []
  }

  return {
    byProduct,
    userReviews,
    loadingProduct,
    loadingUser,
    saving,
    forProduct,
    loadForProduct,
    loadForUser,
    addReview,
    removeReview,
    clearUserReviews,
  }
})
