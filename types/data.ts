/** Yalnız server-api/ içinde, JSON dosyalarını yazıp okurken kullanılan kalıplar. */
import type { Category, Product, Subcategory } from './catalog'

/** Ürün sayısı dosyada tutulmaz, API açılırken sayılır. */
export type Stored<T extends { productCount: number }> = Omit<T, 'productCount'>

export type StoredCategory = Omit<Stored<Category>, 'subcategories'> & {
  subcategories: Stored<Subcategory>[]
}

/** İlan markayı ve satıcıyı kısa adıyla tutar; görünen adları API açılırken eklenir. */
export type StoredProduct = Omit<Product, 'brandName' | 'seller'> & { sellerId: string }

export type VariantKey = 'hafiza' | 'ram' | 'beden' | 'numara' | 'renk'

/** Örnek veri üreticisindeki bir ilan satırı */
export type SeedRow = [
  title: string,
  subcategory: string,
  brand: string,
  price: number,
  /** 0 = indirim yok */
  oldPrice: number,
  condition: string,
  city: string,
  /** Boşlukla ayrılmış dosya adları */
  images: string,
  sellerNote: string,
  variants?: VariantKey[],
]
