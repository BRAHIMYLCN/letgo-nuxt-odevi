import { readFileSync } from 'node:fs'
import type {
  Brand,
  Campaign,
  Category,
  Product,
  Review,
  Seller,
  Stored,
  StoredCategory,
  StoredProduct,
} from '../types'

function load<T>(file: string): T {
  return JSON.parse(readFileSync(new URL(`./data/${file}`, import.meta.url), 'utf8')) as T
}

export const sellers = load<Seller[]>('sellers.json')
export const reviews = load<Review[]>('reviews.json')
export const campaigns = load<Campaign[]>('campaigns.json')

// Kart satıcının adını ve rozetini de gösterir; her ilan için ayrı istek atılmasın diye burada eklenir.
export const products: Product[] = load<StoredProduct[]>('products.json').map(
  ({ sellerId, ...product }) => {
    const seller = sellers.find((s) => s.id === sellerId)
    if (!seller) throw new Error(`${product.slug} ilanının satıcısı yok: ${sellerId}`)
    const { id, name, kind, rating } = seller
    return { ...product, seller: { id, name, kind, rating } }
  },
)

// Ürün sayıları dosyada tutulmaz, ürün listesinden sayılır; böylece hiç eskimez.
export const categories: Category[] = load<StoredCategory[]>('categories.json').map((c) => {
  const own = products.filter((p) => p.categorySlug === c.slug)
  return {
    ...c,
    productCount: own.length,
    subcategories: c.subcategories.map((s) => ({
      ...s,
      productCount: own.filter((p) => p.subcategory.slug === s.slug).length,
    })),
  }
})

export const brands: Brand[] = load<Stored<Brand>[]>('brands.json').map((b) => ({
  ...b,
  productCount: products.filter((p) => p.brandSlug === b.slug).length,
}))

export const cities = [...new Set(products.map((p) => p.city))].sort((a, b) =>
  a.localeCompare(b, 'tr'),
)
