import type { CartItem } from './cart'

/** Teslimat adresi (ödeme ve /hesabim/adresler arasında ortak) */
export interface Address {
  id: string
  /** Girişli kullanıcıda Firestore belge sahibi */
  userId?: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  detail: string
  postalCode: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id' | 'userId'>

export type ShippingOptionId = 'standart' | 'hizli' | 'elden'

export interface ShippingOption {
  id: ShippingOptionId
  title: string
  description: string
  eta: string
  price: number
}

export type OrderStatus = 'hazirlaniyor' | 'kargoda' | 'teslim'

/** Tamamlanan sipariş kaydı; kart numarası saklanmaz, yalnız son 4 hane tutulur. */
export interface Order {
  id: string
  userId?: string
  createdAt: string
  status: OrderStatus
  items: CartItem[]
  address: Address
  shippingOption: ShippingOption
  subtotal: number
  shippingCost: number
  total: number
  cardLast4: string
  cardHolder: string
}

export type CheckoutStep = 'adres' | 'kargo' | 'kart' | 'onay'

/** Boş metin geçerli, dolu metin kullanıcıya gösterilecek hata mesajıdır. */
export type ValidationRule<T = string> = (value: T) => string
