import { readFileSync } from 'node:fs'
import type { Brand, Campaign, Category, Product, Review, Seller } from '../types'

function load<T>(file: string): T {
  return JSON.parse(readFileSync(new URL(`./data/${file}`, import.meta.url), 'utf8')) as T
}

type Stored<T> = Omit<T, 'productCount'>

export const products = load<Product[]>('products.json')
export const sellers = load<Seller[]>('sellers.json')
export const reviews = load<Review[]>('reviews.json')
export const campaigns = load<Campaign[]>('campaigns.json')

// Ürün sayıları dosyada tutulmaz, ürün listesinden sayılır; böylece hiç eskimez.
export const categories: Category[] = load<Stored<Category>[]>('categories.json').map((c) => ({
  ...c,
  productCount: products.filter((p) => p.categorySlug === c.slug).length,
}))

export const brands: Brand[] = load<Stored<Brand>[]>('brands.json').map((b) => ({
  ...b,
  productCount: products.filter((p) => p.brandSlug === b.slug).length,
}))

export const cities = [...new Set(products.map((p) => p.city))].sort((a, b) =>
  a.localeCompare(b, 'tr'),
)
