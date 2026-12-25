import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore/lite'
import type { Firestore } from 'firebase/firestore/lite'
import type { Address, CartItem, Order, UserProfile, UserReview } from '~/types'

/** Yerel demo modu (.env boşken) için örnek test kullanıcısı, adres ve sipariş */
export const DEMO_USER_PROFILE: UserProfile = {
  uid: 'demo-test-user',
  email: 'test@letgo-odevi.local',
  displayName: 'Deniz Demir',
  phone: '0532 555 01 99',
  city: 'İstanbul',
  createdAt: '2026-12-20T10:00:00.000Z',
  isDemo: true,
}

export const DEMO_SAMPLE_ADDRESS: Address = {
  id: 'ADR-ORNEK-1',
  userId: DEMO_USER_PROFILE.uid,
  title: 'Ev (Örnek)',
  fullName: 'Deniz Demir',
  phone: '0532 555 01 99',
  city: 'İstanbul',
  district: 'Kadıköy',
  detail: 'Caferağa Mah. Moda Cad. No:42 D:6',
  postalCode: '34710',
  isDefault: true,
}

export function createSampleOrder(userId: string, address: Address = DEMO_SAMPLE_ADDRESS): Order {
  return {
    id: 'LTG-ORNEK-1001',
    userId,
    createdAt: '2026-12-24T14:30:00.000Z',
    status: 'kargoda',
    items: [
      {
        key: '107:hafiza-128-gb|renk-siyah',
        id: 107,
        slug: 'xiaomi-redmi-note-14-107',
        title: 'Xiaomi Redmi Note 14',
        image: '/images/urunler/redmi-note-14.webp',
        price: 11900,
        extra: 0,
        variants: [
          { id: 'hafiza-128-gb', group: 'Hafıza', label: '128 GB' },
          { id: 'renk-siyah', group: 'Renk', label: 'Siyah' },
        ],
        quantity: 1,
        stock: 5,
        freeShipping: true,
        payment: 'guvenli',
      },
    ],
    address: { ...address, userId },
    shippingOption: {
      id: 'standart',
      title: 'Standart kargo',
      description: 'Anlaşmalı kargo ile kapına teslim',
      eta: '2–4 iş günü',
      price: 0,
    },
    subtotal: 11900,
    shippingCost: 0,
    total: 11900,
    cardLast4: '9012',
    cardHolder: address.fullName,
  }
}

/** Yerel verilerin hangi kullanıcıya ait olduğunu izlemek için kullanılan anahtarlar */
export const OWNER_KEYS = {
  cart: 'sepet_sahibi',
  favorites: 'favoriler_sahibi',
  checkout: 'odeme_sahibi',
} as const

export const GUEST_OWNER = 'misafir'

export function readStorageOwner(key: string): string {
  if (!import.meta.client) return GUEST_OWNER
  try {
    return localStorage.getItem(key) || GUEST_OWNER
  } catch {
    return GUEST_OWNER
  }
}

export function writeStorageOwner(key: string, owner: string): void {
  if (!import.meta.client) return
  try {
    localStorage.setItem(key, owner)
  } catch {
    // Depolama kapalıysa uygulama bellekte devam eder
  }
}

export function setAllStorageOwners(owner: string): void {
  writeStorageOwner(OWNER_KEYS.cart, owner)
  writeStorageOwner(OWNER_KEYS.favorites, owner)
  writeStorageOwner(OWNER_KEYS.checkout, owner)
}

const byNewest = <T extends { createdAt: string }>(a: T, b: T) =>
  String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))

// ---------- Kullanıcı profili (users/{uid}) ----------
export async function getUserProfile(db: Firestore, uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export async function saveUserProfile(db: Firestore, profile: UserProfile): Promise<void> {
  await setDoc(doc(db, 'users', profile.uid), profile, { merge: true })
}

// ---------- Sepet (carts/{uid}) ----------
export async function getUserCart(db: Firestore, uid: string): Promise<CartItem[]> {
  const snap = await getDoc(doc(db, 'carts', uid))
  if (!snap.exists()) return []
  const data = snap.data()
  return Array.isArray(data.items) ? (data.items as CartItem[]) : []
}

export async function saveUserCart(db: Firestore, uid: string, items: CartItem[]): Promise<void> {
  await setDoc(doc(db, 'carts', uid), {
    userId: uid,
    items,
    updatedAt: new Date().toISOString(),
  })
}

// ---------- Favoriler (favorites/{uid}) ----------
export async function getUserFavorites(db: Firestore, uid: string): Promise<number[]> {
  const snap = await getDoc(doc(db, 'favorites', uid))
  if (!snap.exists()) return []
  const data = snap.data()
  return Array.isArray(data.ids)
    ? data.ids.filter((id): id is number => Number.isInteger(id))
    : []
}

export async function saveUserFavorites(db: Firestore, uid: string, ids: number[]): Promise<void> {
  await setDoc(doc(db, 'favorites', uid), {
    userId: uid,
    ids,
    updatedAt: new Date().toISOString(),
  })
}

// ---------- Adresler (addresses/{id}) ----------
// Bileşik indeks gerekmemesi için where + orderBy birlikte yazılmaz; sıralama istemcide yapılır.
export async function listUserAddresses(db: Firestore, uid: string): Promise<Address[]> {
  const q = query(collection(db, 'addresses'), where('userId', '==', uid))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as Address)
}

export async function saveUserAddress(db: Firestore, address: Address): Promise<void> {
  await setDoc(doc(db, 'addresses', address.id), address)
}

export async function deleteUserAddress(db: Firestore, addressId: string): Promise<void> {
  await deleteDoc(doc(db, 'addresses', addressId))
}

// ---------- Siparişler (orders/{id}) ----------
export async function listUserOrders(db: Firestore, uid: string): Promise<Order[]> {
  const q = query(collection(db, 'orders'), where('userId', '==', uid))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as Order).sort(byNewest)
}

export async function saveUserOrder(db: Firestore, order: Order): Promise<void> {
  await setDoc(doc(db, 'orders', order.id), order)
}

// ---------- Yorumlar (reviews/{id}) ----------
export async function listProductReviews(db: Firestore, productId: number): Promise<UserReview[]> {
  const q = query(collection(db, 'reviews'), where('productId', '==', productId))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as UserReview).sort(byNewest)
}

export async function listUserReviews(db: Firestore, uid: string): Promise<UserReview[]> {
  const q = query(collection(db, 'reviews'), where('userId', '==', uid))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as UserReview).sort(byNewest)
}

export async function saveUserReview(db: Firestore, review: UserReview): Promise<void> {
  await setDoc(doc(db, 'reviews', review.id), review)
}

export async function deleteUserReview(db: Firestore, reviewId: string): Promise<void> {
  await deleteDoc(doc(db, 'reviews', reviewId))
}
