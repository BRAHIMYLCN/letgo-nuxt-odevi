import type { ProductCondition, SelectOption, SortOption } from '~/types'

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

const toOptions = (labels: Record<string, string>): SelectOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

export const CONDITION_OPTIONS = toOptions(CONDITION_LABELS)
export const SORT_OPTIONS = toOptions(SORT_LABELS)
