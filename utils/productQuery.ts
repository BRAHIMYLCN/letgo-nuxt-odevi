import type { LocationQuery } from 'vue-router'
import type { ProductQuery } from '../types'
import { DEFAULT_SORT, isCondition, isPayment, isSellerKind, isSort } from './labels'

type QueryValue = LocationQuery[string] | undefined

/** "?marka=apple,samsung" ve "?marka=apple&marka=samsung" aynı listeyi verir. */
const list = (value: QueryValue) => {
  const parts = [value].flat().flatMap((v) => v?.split(',') ?? [])
  return [...new Set(parts.map((v) => v.trim()).filter(Boolean))]
}

/** Tek değer beklenen alanlar; yoksa undefined. */
const text = (value: QueryValue) => [value].flat()[0]?.trim() || undefined

/** `least` ya da daha büyük tam sayı; değilse undefined. */
function whole(value: QueryValue, least: number) {
  const n = Number(text(value))
  return Number.isInteger(n) && n >= least ? n : undefined
}

/** Satıcı puanı küsuratlı olabilir (4.5). */
function rating(value: QueryValue) {
  const n = Number(text(value))
  return n > 0 && n <= 5 ? n : undefined
}

/**
 * Adres çubuğu → sorgu. Elle bozulmuş değer (?sirala=xyz) hata vermez, yok sayılır.
 */
export function parseProductQuery(query: LocationQuery): ProductQuery {
  const min = whole(query.min, 0)
  const max = whole(query.max, 0)
  const validRange = min === undefined || max === undefined || min <= max
  const sort = text(query.sirala)

  return {
    q: text(query.q),
    kategori: text(query.kategori),
    altKategori: text(query.altKategori),
    marka: list(query.marka),
    sehir: text(query.sehir),
    ilce: text(query.ilce),
    durum: list(query.durum).filter(isCondition),
    min: validRange ? min : undefined,
    max: validRange ? max : undefined,
    indirimli: text(query.indirimli) === 'true',
    ucretsizKargo: text(query.ucretsizKargo) === 'true',
    satici: list(query.satici).filter(isSellerKind),
    odeme: list(query.odeme).filter(isPayment),
    gun: whole(query.gun, 1),
    puan: rating(query.puan),
    sirala: sort && isSort(sort) ? sort : DEFAULT_SORT,
    sayfa: whole(query.sayfa, 1) ?? 1,
  }
}

/** Sorgu → adres çubuğu ve API. Boş ve varsayılan değerler yazılmaz, adres kısa kalır. */
export function toQueryParams(query: ProductQuery): Record<string, string> {
  const params: Record<string, string> = {}
  for (const [key, value] of Object.entries(query)) {
    const written = Array.isArray(value) ? value.join(',') : String(value ?? '')
    const isDefault =
      value === false || (key === 'sirala' && value === DEFAULT_SORT) || (key === 'sayfa' && value === 1)
    if (written && !isDefault) params[key] = written
  }
  return params
}
