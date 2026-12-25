import type { ProductCondition, SelectOption, SortOption } from '../types'

export const CONDITION_LABELS: Record<ProductCondition, string> = {
  sifir: 'Sıfır',
  'yeni-gibi': 'Yeni gibi',
  iyi: 'İyi',
  orta: 'Orta',
}

const SORT_LABELS: Record<SortOption, string> = {
  yeni: 'En yeni',
  'fiyat-artan': 'Fiyat: düşükten yükseğe',
  'fiyat-azalan': 'Fiyat: yüksekten düşüğe',
  indirim: 'İndirim oranı',
}

export const SORT_OPTIONS: SelectOption[] = Object.entries(SORT_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export const isCondition = (value: string): value is ProductCondition =>
  Object.hasOwn(CONDITION_LABELS, value)

export const isSort = (value: string): value is SortOption => Object.hasOwn(SORT_LABELS, value)
