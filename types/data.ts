/** Yalnız server-api/ içinde, JSON dosyalarını yazıp okurken kullanılan kalıplar. */

/** Ürün sayısı dosyada tutulmaz, API açılırken sayılır. */
export type Stored<T extends { productCount: number }> = Omit<T, 'productCount'>

export type VariantKey = 'hafiza' | 'ram' | 'beden' | 'numara' | 'renk'

/** Örnek veri üreticisindeki bir ilan satırı */
export type SeedRow = [
  title: string,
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
