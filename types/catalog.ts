/** Katalog tipleri: vitrinde gördüğümüz her şey. */

export type ProductCondition = 'sifir' | 'yeni-gibi' | 'iyi' | 'orta'

export interface Category {
  slug: string
  name: string
  /** Kart ve rozetlerin zemin rengi */
  color: string
  image: string
  productCount: number
}

export interface Brand {
  slug: string
  name: string
  productCount: number
}

export interface Seller {
  id: string
  name: string
  memberSince: number
  rating: number
  verified: boolean
}

export interface ProductVariant {
  id: string
  /** Örn. "Renk", "Hafıza", "Beden" */
  group: string
  label: string
  /** Ana fiyata eklenen fark (TL) */
  priceDiff: number
  inStock: boolean
}

export interface Product {
  id: number
  slug: string
  title: string
  description: string
  categorySlug: string
  brandSlug: string
  price: number
  /** Doluysa ürün indirimdedir */
  oldPrice: number | null
  condition: ProductCondition
  city: string
  images: string[]
  variants: ProductVariant[]
  sellerId: string
  freeShipping: boolean
  featured: boolean
  createdAt: string
}

/** Ürün detay ucu, marka/kategori/satıcı bilgisini de birlikte döner. */
export interface ProductDetail extends Product {
  category: Category
  brand: Brand
  seller: Seller
  rating: number
  reviewCount: number
}

export interface Review {
  id: number
  productId: number
  author: string
  rating: number
  comment: string
  createdAt: string
}

export interface Campaign {
  slug: string
  title: string
  subtitle: string
  image: string
  /** Zemin geçişinin iki ucu */
  colors: [string, string]
  /** Kampanyaya giren ürünleri seçen filtre */
  filter: ProductFilters
}

export type SortOption = 'yeni' | 'fiyat-artan' | 'fiyat-azalan' | 'indirim'

export interface ProductFilters {
  kategori?: string
  marka?: string[]
  sehir?: string
  durum?: ProductCondition[]
  min?: number
  max?: number
  indirimli?: boolean
  ucretsizKargo?: boolean
}

export interface ProductQuery extends ProductFilters {
  q?: string
  sirala?: SortOption
  sayfa?: number
  adet?: number
}

/** Filtre panelindeki bir seçenek: "Apple (7)" */
export interface FacetOption {
  value: string
  label: string
  count: number
}

/** Alan adları filtre adlarıyla aynıdır. */
export type Facets = Record<'kategori' | 'marka' | 'sehir' | 'durum', FacetOption[]>
