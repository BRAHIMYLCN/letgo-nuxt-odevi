import type { Request } from 'express'
import type {
  FacetOption,
  Facets,
  PaginatedResponse,
  Product,
  ProductFilters,
  ProductQuery,
  SortOption,
} from '../types'
import {
  CONDITION_LABELS,
  DEFAULT_SORT,
  isCondition,
  isPayment,
  isSellerKind,
  isSort,
  PAYMENT_LABELS,
  SELLER_LABELS,
  SORT_OPTIONS,
} from '../utils/labels'
import { brands, categories, cities, products } from './db'
import { invalid } from './errors'
import { normalize } from './text'

const MAX_PAGE_SIZE = 48
const DAY = 86_400_000

/** "?marka=apple,samsung" ve "?marka=apple&marka=samsung" aynı sonucu verir. */
function list(value: unknown): string[] {
  const parts = Array.isArray(value) ? value : [value]
  return parts
    .filter((v): v is string => typeof v === 'string')
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean)
}

/** Tek değerli alanlar; virgül burada ayraç değil, yazının parçasıdır. */
const text = (value: unknown) =>
  [value].flat().find((v) => typeof v === 'string')?.trim() || undefined

function number(value: unknown, name: string, min: number): number | undefined {
  const written = text(value)
  if (written === undefined) return undefined
  const n = Number(written)
  if (!Number.isInteger(n) || n < min) throw invalid(`"${name}" en az ${min} olan bir tam sayı olmalı.`)
  return n
}

/** Satıcı puanı küsuratlı olabilir (4.5). */
function rating(value: unknown): number | undefined {
  const written = text(value)
  if (written === undefined) return undefined
  const n = Number(written)
  if (!(n >= 0 && n <= 5)) throw invalid('"puan" 0 ile 5 arasında olmalı.')
  return n
}

/** Çoklu seçim: her değer izin verilenlerden biri olmalı. */
function choices<T extends string>(
  value: unknown,
  name: string,
  isAllowed: (v: string) => v is T,
  allowed: Record<T, string>,
): T[] {
  const chosen = list(value)
  if (!chosen.every(isAllowed)) {
    throw invalid(`"${name}" şunlardan seçilmeli: ${Object.keys(allowed).join(', ')}.`)
  }
  return chosen
}

/** Adres çubuğundan gelen metinleri doğrular ve tipli sorguya çevirir. */
export function parseQuery(query: Request['query']): ProductQuery {
  const sort = list(query.sirala)[0] ?? DEFAULT_SORT
  if (!isSort(sort)) {
    throw invalid(`"sirala" şunlardan biri olmalı: ${SORT_OPTIONS.map((o) => o.value).join(', ')}.`)
  }

  const min = number(query.min, 'min', 0)
  const max = number(query.max, 'max', 0)
  if (min !== undefined && max !== undefined && min > max) {
    throw invalid('En düşük fiyat, en yüksek fiyattan büyük olamaz.')
  }

  return {
    q: text(query.q),
    kategori: list(query.kategori)[0],
    altKategori: list(query.altKategori)[0],
    marka: list(query.marka),
    sehir: list(query.sehir)[0],
    ilce: list(query.ilce)[0],
    durum: choices(query.durum, 'durum', isCondition, CONDITION_LABELS),
    min,
    max,
    indirimli: list(query.indirimli)[0] === 'true',
    ucretsizKargo: list(query.ucretsizKargo)[0] === 'true',
    satici: choices(query.satici, 'satici', isSellerKind, SELLER_LABELS),
    odeme: choices(query.odeme, 'odeme', isPayment, PAYMENT_LABELS),
    gun: number(query.gun, 'gun', 1),
    puan: rating(query.puan),
    sirala: sort,
    sayfa: number(query.sayfa, 'sayfa', 1) ?? 1,
    adet: Math.min(number(query.adet, 'adet', 1) ?? 24, MAX_PAGE_SIZE),
  }
}

const brandNames = new Map(brands.map((b) => [b.slug, b.name]))
const categoryNames = new Map(categories.map((c) => [c.slug, c.name]))

function searchWords(p: Product): string[] {
  return normalize(
    [
      p.title,
      brandNames.get(p.brandSlug),
      categoryNames.get(p.categorySlug),
      p.subcategory.name,
    ].join(' '),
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

// Örnek veri sabit tarihli olduğu için "bugün", en yeni ilanın tarihidir.
// Gerçek saat kullanılsaydı birkaç hafta sonra "son 7 gün" filtresi hep boş dönerdi.
const today = Math.max(...products.map((p) => Date.parse(p.createdAt)))
const isWithinDays = (p: Product, days: number) => today - Date.parse(p.createdAt) <= days * DAY

export function filterProducts(items: Product[], f: ProductFilters & { q?: string }): Product[] {
  return items.filter(
    (p) =>
      (!f.kategori || p.categorySlug === f.kategori) &&
      (!f.altKategori || p.subcategory.slug === f.altKategori) &&
      (!f.marka?.length || f.marka.includes(p.brandSlug)) &&
      (!f.sehir || p.city === f.sehir) &&
      (!f.ilce || p.district === f.ilce) &&
      (!f.durum?.length || f.durum.includes(p.condition)) &&
      (f.min === undefined || p.price >= f.min) &&
      (f.max === undefined || p.price <= f.max) &&
      (!f.indirimli || p.oldPrice !== null) &&
      (!f.ucretsizKargo || p.freeShipping) &&
      (!f.satici?.length || f.satici.includes(p.seller.kind)) &&
      (!f.odeme?.length || (p.payment !== null && f.odeme.includes(p.payment))) &&
      (f.gun === undefined || isWithinDays(p, f.gun)) &&
      (f.puan === undefined || p.seller.rating >= f.puan) &&
      (!f.q || matchesSearch(p, f.q)),
  )
}

const discount = (p: Product) => (p.oldPrice ? (p.oldPrice - p.price) / p.oldPrice : 0)

const byNewest = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt)

const sorters: Record<SortOption, (a: Product, b: Product) => number> = {
  // Öne çıkan ilanlar başta, gerisi yeniden eskiye
  onerilen: (a, b) => Number(b.featured) - Number(a.featured) || byNewest(a, b),
  yeni: byNewest,
  'fiyat-artan': (a, b) => a.price - b.price,
  'fiyat-azalan': (a, b) => b.price - a.price,
  indirim: (a, b) => discount(b) - discount(a),
}

/** Filtrele → sırala → sayfala. Liste dönen bütün uçlar bunu kullanır. */
export function runQuery(items: Product[], query: ProductQuery): PaginatedResponse<Product> {
  const page = query.sayfa ?? 1
  const pageSize = query.adet ?? 24
  const found = filterProducts(items, query).sort(sorters[query.sirala ?? DEFAULT_SORT])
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
 * Alt kategoriler kategori, ilçeler şehir seçilince gelir.
 */
export function buildFacets(items: Product[], query: ProductQuery): Facets {
  const count = (
    field: keyof Facets,
    valueOf: (p: Product) => string,
    options: [value: string, label: string][],
    alsoClear?: keyof Facets,
  ): FacetOption[] => {
    const selected: string[] = [query[field] ?? []].flat()
    const relaxed: ProductQuery = { ...query, [field]: undefined }
    if (alsoClear) relaxed[alsoClear] = undefined
    const rest = filterProducts(items, relaxed)
    return options
      .map(([value, label]) => ({
        value,
        label,
        count: rest.filter((p) => valueOf(p) === value).length,
      }))
      .filter((o) => o.count > 0 || selected.includes(o.value))
  }

  const category = categories.find((c) => c.slug === query.kategori)
  const districts = query.sehir
    ? [...new Set(products.filter((p) => p.city === query.sehir).map((p) => p.district))]
    : []

  return {
    kategori: count('kategori', (p) => p.categorySlug, [...categoryNames], 'altKategori'),
    altKategori: count(
      'altKategori',
      (p) => p.subcategory.slug,
      category?.subcategories.map((s) => [s.slug, s.name]) ?? [],
    ),
    marka: count('marka', (p) => p.brandSlug, [...brandNames]),
    sehir: count('sehir', (p) => p.city, cities.map((c) => [c, c]), 'ilce'),
    ilce: count(
      'ilce',
      (p) => p.district,
      districts.sort((a, b) => a.localeCompare(b, 'tr')).map((d) => [d, d]),
    ),
    durum: count('durum', (p) => p.condition, Object.entries(CONDITION_LABELS)),
  }
}
