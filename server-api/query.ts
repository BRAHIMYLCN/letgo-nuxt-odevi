import type { Request } from 'express'
import type {
  FacetOption,
  Facets,
  PaginatedResponse,
  Product,
  ProductCondition,
  ProductFilters,
  ProductQuery,
  SortOption,
} from '../types'
import { CONDITION_LABELS } from '../utils/labels'
import { brands, categories, cities } from './db'
import { invalid } from './errors'
import { normalize } from './text'

const SORTS: readonly SortOption[] = ['yeni', 'fiyat-artan', 'fiyat-azalan', 'indirim']
const CONDITIONS: readonly ProductCondition[] = ['sifir', 'yeni-gibi', 'iyi', 'orta']
const MAX_PAGE_SIZE = 48

const isSort = (v: string): v is SortOption => SORTS.some((s) => s === v)
const isCondition = (v: string): v is ProductCondition => CONDITIONS.some((c) => c === v)

/** "?marka=apple,samsung" ve "?marka=apple&marka=samsung" aynı sonucu verir. */
function list(value: unknown): string[] {
  const parts = Array.isArray(value) ? value : [value]
  return parts
    .filter((v): v is string => typeof v === 'string')
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean)
}

/** Arama metni; virgül burada ayraç değil, yazının parçasıdır. */
const text = (value: unknown) =>
  [value].flat().find((v) => typeof v === 'string')?.trim() || undefined

function number(value: unknown, name: string, min: number): number | undefined {
  const [first] = list(value)
  if (first === undefined) return undefined
  const n = Number(first)
  if (!Number.isFinite(n) || n < min) throw invalid(`"${name}" en az ${min} olan bir sayı olmalı.`)
  return n
}

/** Adres çubuğundan gelen metinleri doğrular ve tipli sorguya çevirir. */
export function parseQuery(query: Request['query']): ProductQuery {
  const sort = list(query.sirala)[0] ?? 'yeni'
  if (!isSort(sort)) throw invalid(`"sirala" şunlardan biri olmalı: ${SORTS.join(', ')}.`)

  const conditions = list(query.durum)
  if (!conditions.every(isCondition)) {
    throw invalid(`"durum" şunlardan seçilmeli: ${CONDITIONS.join(', ')}.`)
  }

  const min = number(query.min, 'min', 0)
  const max = number(query.max, 'max', 0)
  if (min !== undefined && max !== undefined && min > max) {
    throw invalid('En düşük fiyat, en yüksek fiyattan büyük olamaz.')
  }

  return {
    q: text(query.q),
    kategori: list(query.kategori)[0],
    marka: list(query.marka),
    sehir: list(query.sehir)[0],
    durum: conditions,
    min,
    max,
    indirimli: list(query.indirimli)[0] === 'true',
    ucretsizKargo: list(query.ucretsizKargo)[0] === 'true',
    sirala: sort,
    sayfa: Math.floor(number(query.sayfa, 'sayfa', 1) ?? 1),
    adet: Math.min(Math.floor(number(query.adet, 'adet', 1) ?? 24), MAX_PAGE_SIZE),
  }
}

const brandNames = new Map(brands.map((b) => [b.slug, b.name]))
const categoryNames = new Map(categories.map((c) => [c.slug, c.name]))

function searchWords(p: Product): string[] {
  return normalize(
    [p.title, brandNames.get(p.brandSlug), categoryNames.get(p.categorySlug)].join(' '),
  ).split(/[^a-z0-9]+/)
}

/**
 * Aranan her kelime, ilandaki bir kelimenin başıyla eşleşmeli.
 * İçinde geçmesi yetseydi "ışık" araması "b-isik-let" ilanlarını da getirirdi.
 */
export function matchesSearch(p: Product, q: string): boolean {
  const words = searchWords(p)
  const parts = normalize(q).split(/[^a-z0-9]+/).filter(Boolean)
  return parts.length > 0 && parts.every((part) => words.some((w) => w.startsWith(part)))
}

export function filterProducts(items: Product[], f: ProductFilters & { q?: string }): Product[] {
  return items.filter(
    (p) =>
      (!f.kategori || p.categorySlug === f.kategori) &&
      (!f.marka?.length || f.marka.includes(p.brandSlug)) &&
      (!f.sehir || p.city === f.sehir) &&
      (!f.durum?.length || f.durum.includes(p.condition)) &&
      (f.min === undefined || p.price >= f.min) &&
      (f.max === undefined || p.price <= f.max) &&
      (!f.indirimli || p.oldPrice !== null) &&
      (!f.ucretsizKargo || p.freeShipping) &&
      (!f.q || matchesSearch(p, f.q)),
  )
}

const discount = (p: Product) => (p.oldPrice ? (p.oldPrice - p.price) / p.oldPrice : 0)

const sorters: Record<SortOption, (a: Product, b: Product) => number> = {
  yeni: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'fiyat-artan': (a, b) => a.price - b.price,
  'fiyat-azalan': (a, b) => b.price - a.price,
  indirim: (a, b) => discount(b) - discount(a),
}

/** Filtrele → sırala → sayfala. Liste dönen bütün uçlar bunu kullanır. */
export function runQuery(items: Product[], query: ProductQuery): PaginatedResponse<Product> {
  const page = query.sayfa ?? 1
  const pageSize = query.adet ?? 24
  const found = filterProducts(items, query).sort(sorters[query.sirala ?? 'yeni'])
  return {
    data: found.slice((page - 1) * pageSize, page * pageSize),
    pagination: {
      page,
      pageSize,
      total: found.length,
      totalPages: Math.ceil(found.length / pageSize),
    },
  }
}

/**
 * Filtre panelindeki seçenekler ve sayıları. Her alan, kendi seçimi yok sayılarak sayılır:
 * "Apple" seçiliyken de "Samsung (5)" görünür, böylece ikisi birlikte seçilebilir.
 */
export function buildFacets(items: Product[], query: ProductQuery): Facets {
  const count = (
    field: keyof Facets,
    valueOf: (p: Product) => string,
    options: [value: string, label: string][],
  ): FacetOption[] => {
    const selected: string[] = [query[field] ?? []].flat()
    const rest = filterProducts(items, { ...query, [field]: undefined })
    return options
      .map(([value, label]) => ({
        value,
        label,
        count: rest.filter((p) => valueOf(p) === value).length,
      }))
      .filter((o) => o.count > 0 || selected.includes(o.value))
  }

  return {
    kategori: count('kategori', (p) => p.categorySlug, [...categoryNames]),
    marka: count('marka', (p) => p.brandSlug, [...brandNames]),
    sehir: count('sehir', (p) => p.city, cities.map((c) => [c, c])),
    durum: count('durum', (p) => p.condition, Object.entries(CONDITION_LABELS)),
  }
}
