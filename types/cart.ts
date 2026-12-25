import type { PaymentKind, ProductVariant } from './catalog'

/** Sepet satırındaki seçili bir ürün seçeneği */
export type CartVariant = Pick<ProductVariant, 'id' | 'group' | 'label'>

/** Sepetteki bir ürün satırı; aynı ilanın farklı seçenekleri ayrı satır olur. */
export interface CartItem {
  /** Satır anahtarı: ilan numarası ve seçili seçenek kimlikleri */
  key: string
  id: number
  slug: string
  title: string
  image: string
  /** İlanın ana fiyatı (TL) */
  price: number
  /** Seçili seçeneklerin fiyat farkı toplamı (TL) */
  extra: number
  variants: CartVariant[]
  quantity: number
  stock: number
  freeShipping: boolean
  payment: PaymentKind
}

export type CartAddResult = 'added' | 'updated' | 'limit' | 'unavailable'

export interface CartSyncSummary {
  removed: number
  updated: number
}
