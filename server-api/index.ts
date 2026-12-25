import cors from 'cors'
import express from 'express'
import type { Response } from 'express'
import type {
  ApiResponse,
  Banner,
  Brand,
  Campaign,
  Category,
  Facets,
  PaginatedResponse,
  Product,
  ProductDetail,
  Review,
  Seller,
} from '../types'
import { banners, brands, campaigns, categories, cities, products, reviews, sellers } from './db'
import { errorHandler, invalid, notFound, unknownRoute } from './errors'
import { buildFacets, matchesSearch, parseQuery, runQuery } from './query'

const PORT = Number(process.env.API_PORT ?? 3001)

const app = express()
app.use(cors())
app.use(express.json())

/** Listede arar, yoksa 404 fırlatır. */
function findOr404<T>(items: T[], match: (item: T) => boolean, what: string): T {
  const item = items.find(match)
  if (!item) throw notFound(what)
  return item
}

const productBySlug = (slug: string) => findOr404(products, (p) => p.slug === slug, 'İlan')

const productReviews = (productId: number) =>
  reviews
    .filter((r) => r.productId === productId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

app.get('/api/health', (_req, res: Response<ApiResponse<{ status: string }>>) => {
  res.json({ data: { status: 'ok' } })
})

// ---------- İlanlar ----------
app.get('/api/products', (req, res: Response<PaginatedResponse<Product>>) => {
  res.json(runQuery(products, parseQuery(req.query)))
})

app.get('/api/products/featured', (_req, res: Response<ApiResponse<Product[]>>) => {
  res.json({ data: products.filter((p) => p.featured) })
})

app.get('/api/products/facets', (req, res: Response<ApiResponse<Facets>>) => {
  res.json({ data: buildFacets(products, parseQuery(req.query)) })
})

// Favoriler sayfası için; ilanlar istenen sırayla döner, kaldırılmış olan atlanır
app.get('/api/products/by-ids', (req, res: Response<ApiResponse<Product[]>>) => {
  const ids = String(req.query.ids ?? '').split(',').slice(0, 100)
  const found = ids.map((id) => products.find((p) => String(p.id) === id))
  res.json({ data: found.filter((p) => p !== undefined) })
})

app.get('/api/products/:slug', (req, res: Response<ApiResponse<ProductDetail>>) => {
  const product = productBySlug(req.params.slug)
  const own = productReviews(product.id)
  const total = own.reduce((sum, r) => sum + r.rating, 0)
  res.json({
    data: {
      ...product,
      category: findOr404(categories, (c) => c.slug === product.categorySlug, 'Kategori'),
      brand: findOr404(brands, (b) => b.slug === product.brandSlug, 'Marka'),
      seller: findOr404(sellers, (s) => s.id === product.seller.id, 'Satıcı'),
      rating: own.length ? Math.round((total / own.length) * 10) / 10 : 0,
      reviewCount: own.length,
    },
  })
})

app.get('/api/products/:slug/similar', (req, res: Response<ApiResponse<Product[]>>) => {
  const product = productBySlug(req.params.slug)
  // Aynı kategoridekiler; fiyatı en yakın olan önce gelir
  const similar = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price))
    .slice(0, 8)
  res.json({ data: similar })
})

app.get('/api/products/:slug/reviews', (req, res: Response<ApiResponse<Review[]>>) => {
  res.json({ data: productReviews(productBySlug(req.params.slug).id) })
})

// ---------- Arama ----------
app.get('/api/search', (req, res: Response<PaginatedResponse<Product>>) => {
  const query = parseQuery(req.query)
  if (!query.q) throw invalid('Aranacak kelime ("q") boş olamaz.')
  res.json(runQuery(products, query))
})

app.get('/api/search/suggestions', (req, res: Response<ApiResponse<string[]>>) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  const titles = q ? products.filter((p) => matchesSearch(p, q)).map((p) => p.title) : []
  res.json({ data: [...new Set(titles)].slice(0, 6) })
})

// ---------- Kategori, marka, kampanya, satıcı, şehir ----------
app.get('/api/categories', (_req, res: Response<ApiResponse<Category[]>>) => {
  res.json({ data: categories })
})

app.get('/api/categories/:slug', (req, res: Response<ApiResponse<Category>>) => {
  res.json({ data: findOr404(categories, (c) => c.slug === req.params.slug, 'Kategori') })
})

app.get('/api/brands', (_req, res: Response<ApiResponse<Brand[]>>) => {
  res.json({ data: brands })
})

app.get('/api/brands/:slug', (req, res: Response<ApiResponse<Brand>>) => {
  res.json({ data: findOr404(brands, (b) => b.slug === req.params.slug, 'Marka') })
})

app.get('/api/campaigns', (_req, res: Response<ApiResponse<Campaign[]>>) => {
  res.json({ data: campaigns })
})

app.get('/api/campaigns/:slug', (req, res: Response<ApiResponse<Campaign>>) => {
  res.json({ data: findOr404(campaigns, (c) => c.slug === req.params.slug, 'Kampanya') })
})

app.get('/api/banners', (_req, res: Response<ApiResponse<Banner[]>>) => {
  res.json({ data: banners })
})

app.get('/api/sellers/:id', (req, res: Response<ApiResponse<Seller>>) => {
  res.json({ data: findOr404(sellers, (s) => s.id === req.params.id, 'Satıcı') })
})

app.get('/api/sellers/:id/products', (req, res: Response<PaginatedResponse<Product>>) => {
  const seller = findOr404(sellers, (s) => s.id === req.params.id, 'Satıcı')
  res.json(runQuery(products.filter((p) => p.seller.id === seller.id), parseQuery(req.query)))
})

app.get('/api/cities', (_req, res: Response<ApiResponse<string[]>>) => {
  res.json({ data: cities })
})

app.use(unknownRoute)
app.use(errorHandler)

app.listen(PORT, (error?: Error) => {
  if (error) {
    console.error(`API başlatılamadı (port ${PORT}):`, error.message)
    process.exitCode = 1
    return
  }
  console.log(`API hazır: http://localhost:${PORT}/api (${products.length} ilan)`)
})
