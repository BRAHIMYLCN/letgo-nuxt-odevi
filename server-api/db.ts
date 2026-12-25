import { readFileSync } from 'node:fs'
import type {
  Banner,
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
export const banners = load<Banner[]>('banners.json')
const storedBrands = load<Stored<Brand>[]>('brands.json')

// Kart markayı ve satıcının adını da gösterir; her ilan için ayrı istek atılmasın diye burada eklenir.
export const products: Product[] = load<StoredProduct[]>('products.json').map(
  ({ sellerId, ...product }) => {
    const seller = sellers.find((s) => s.id === sellerId)
    const brand = storedBrands.find((b) => b.slug === product.brandSlug)
    if (!seller || !brand) throw new Error(`${product.slug} ilanının satıcısı ya da markası yok`)
    const { id, name, kind, rating } = seller
    return { ...product, brandName: brand.name, seller: { id, name, kind, rating } }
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

export const brands: Brand[] = storedBrands.map((b) => ({
  ...b,
  productCount: products.filter((p) => p.brandSlug === b.slug).length,
}))

export const cities = [...new Set(products.map((p) => p.city))].sort((a, b) =>
  a.localeCompare(b, 'tr'),
)
