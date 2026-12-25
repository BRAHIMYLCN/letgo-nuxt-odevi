/** Katalog tipleri: vitrinde gördüğümüz her şey. */
import type { LocationQuery } from 'vue-router'

export type QueryValue = LocationQuery[string] | undefined

export type ProductCondition = 'sifir' | 'yeni-gibi' | 'iyi' | 'orta'

/** Satıcının üyelik türü; "bireysel" rozetsiz görünür. */
export type SellerKind = 'bireysel' | 'plus' | 'kurumsal'

/** Kargoda para güvencede bekler ya da elden teslimde kart geçer. */
export type PaymentKind = 'guvenli' | 'kartla'

export interface Subcategory {
  slug: string
  name: string
  productCount: number
}

export interface Category {
  slug: string
  name: string
  /** Kart ve rozetlerin zemin rengi */
  color: string
  image: string
  productCount: number
  subcategories: Subcategory[]
}

export interface Brand {
  slug: string
  name: string
  productCount: number
}

export interface Seller {
  id: string
  name: string
  kind: SellerKind
  memberSince: number
  rating: number
  verified: boolean
}

/** İlan kartında görünen kadarı */
export type SellerSummary = Pick<Seller, 'id' | 'name' | 'kind' | 'rating'>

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
  subcategory: Pick<Subcategory, 'slug' | 'name'>
  brandSlug: string
  brandName: string
  price: number
  /** Doluysa ürün indirimdedir */
  oldPrice: number | null
  /** Kalan stok adedi; sıfır ilanlarda birden fazla olabilir */
  stock: number
  condition: ProductCondition
  city: string
  district: string
  images: string[]
  variants: ProductVariant[]
  seller: SellerSummary
  freeShipping: boolean
  /** Boşsa ödeme alıcıyla satıcı arasındadır */
  payment: PaymentKind | null
  /** Kaç taksit yapılabildiği; 0 = taksit yok */
  installments: number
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

/** Ana sayfa üst slider banner'ı (/api/banners) */
export interface Banner {
  id: string
  /** İlk satır mercan-kırmızı vurgu başlığı (isteğe bağlı) */
  kicker?: string
  title: string
  subtitle: string
  ctaLabel: string
  to: string
  image: string
  /** Zemin geçişinin iki ucu */
  colors: [string, string]
}

export type SortOption = 'onerilen' | 'yeni' | 'fiyat-artan' | 'fiyat-azalan' | 'indirim'

export interface ProductFilters {
  kategori?: string
  altKategori?: string
  marka?: string[]
  sehir?: string
  ilce?: string
  durum?: ProductCondition[]
  min?: number
  max?: number
  indirimli?: boolean
  ucretsizKargo?: boolean
  satici?: SellerKind[]
  odeme?: PaymentKind[]
  /** Son kaç günde eklendiği */
  gun?: number
  /** En düşük satıcı puanı */
  puan?: number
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
export type Facets = Record<
  'kategori' | 'altKategori' | 'marka' | 'sehir' | 'ilce' | 'durum',
  FacetOption[]
>
