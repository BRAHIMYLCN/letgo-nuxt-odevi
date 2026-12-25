import type { FirebaseApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore/lite'

/** Kullanıcı profili (Firestore users/{uid} veya yerel demo oturumu) */
export interface UserProfile {
  uid: string
  email: string
  displayName: string
  phone: string
  city: string
  createdAt: string
  /** .env boşken yerel test oturumunu ayırt eder */
  isDemo?: boolean
}

/** Kullanıcının ürün detayında yazdığı yorum (Firestore reviews/{id} veya yerel kayıt) */
export interface UserReview {
  id: string
  userId: string
  productId: number
  productSlug: string
  productTitle: string
  author: string
  rating: number
  comment: string
  createdAt: string
}

/** Firebase istemci servislerinin çalışma zamanı referansları */
export interface FirebaseServices {
  configured: boolean
  app: FirebaseApp | null
  auth: Auth | null
  db: Firestore | null
  retrySync: () => Promise<boolean>
}
