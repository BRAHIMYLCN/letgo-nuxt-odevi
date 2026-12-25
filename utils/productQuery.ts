import type { LocationQuery } from 'vue-router'
import type { ProductQuery } from '../types'
import { isCondition, isSort } from './labels'

/** Adres çubuğundaki değeri tek metne çevirir; yoksa undefined. */
const text = (value: LocationQuery[string] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() || undefined

const list = (value: LocationQuery[string] | undefined) =>
  text(value)?.split(',').filter(Boolean) ?? []

function positive(value: LocationQuery[string] | undefined) {
  const n = Number(text(value))
  return Number.isInteger(n) && n > 0 ? n : undefined
}

/**
 * Adres çubuğu → sorgu. Elle bozulmuş değer (?sirala=xyz) hata vermez, yok sayılır.
 */
export function parseProductQuery(query: LocationQuery): ProductQuery {
  const min = positive(query.min)
  const max = positive(query.max)
  const validRange = min === undefined || max === undefined || min <= max
  const sort = text(query.sirala)

  return {
    q: text(query.q),
    kategori: text(query.kategori),
    marka: list(query.marka),
    sehir: text(query.sehir),
    durum: list(query.durum).filter(isCondition),
    min: validRange ? min : undefined,
    max: validRange ? max : undefined,
    indirimli: text(query.indirimli) === 'true',
    ucretsizKargo: text(query.ucretsizKargo) === 'true',
    sirala: sort && isSort(sort) ? sort : 'yeni',
    sayfa: positive(query.sayfa) ?? 1,
  }
}

/** Sorgu → adres çubuğu ve API. Boş ve varsayılan değerler yazılmaz, adres kısa kalır. */
export function toQueryParams(query: ProductQuery): Record<string, string> {
  const params: Record<string, string> = {}
  for (const [key, value] of Object.entries(query)) {
    const written = Array.isArray(value) ? value.join(',') : String(value || '')
    const isDefault = (key === 'sirala' && value === 'yeni') || (key === 'sayfa' && value === 1)
    if (written && !isDefault) params[key] = written
  }
  return params
}
