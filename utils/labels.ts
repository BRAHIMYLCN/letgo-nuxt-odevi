import type {
  PaymentKind,
  ProductCondition,
  SelectOption,
  SellerKind,
  SortOption,
} from '../types'

export const CONDITION_LABELS: Record<ProductCondition, string> = {
  sifir: 'Sıfır',
  'yeni-gibi': 'Yeni gibi',
  iyi: 'İyi',
  orta: 'Orta',
}

export const SELLER_LABELS: Record<SellerKind, string> = {
  bireysel: 'Bireysel satıcı',
  plus: 'Plus satıcı',
  kurumsal: 'Kurumsal satıcı',
}

export const PAYMENT_LABELS: Record<PaymentKind, string> = {
  guvenli: 'Güvenli ödeme',
  kartla: 'Elden teslim, kart geçer',
}

const SORT_LABELS: Record<SortOption, string> = {
  onerilen: 'Önerilen sıralama',
  yeni: 'En yeni',
  'fiyat-artan': 'Fiyat: düşükten yükseğe',
  'fiyat-azalan': 'Fiyat: yüksekten düşüğe',
  indirim: 'İndirim oranı',
}

/** Adreste "sirala" yoksa geçerli olan; API ile sayfa aynı değeri kullanır. */
export const DEFAULT_SORT: SortOption = 'onerilen'

/** Etiket listesini seçim kutusu ve radyo seçeneklerine çevirir. */
const toOptions = (labels: Record<string, string>): SelectOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

export const SORT_OPTIONS = toOptions(SORT_LABELS)

/** Boş değer "filtre yok" demektir. */
export const DAY_OPTIONS: SelectOption[] = [
  { value: '', label: 'Tümü' },
  { value: '1', label: 'Son 24 saat' },
  { value: '3', label: 'Son 3 gün' },
  { value: '7', label: 'Son 7 gün' },
  { value: '15', label: 'Son 15 gün' },
]

export const RATING_OPTIONS: SelectOption[] = [
  { value: '', label: 'Tümü' },
  { value: '4.5', label: '4,5 ve üzeri' },
  { value: '4', label: '4 ve üzeri' },
]

/** Adresten gelen metnin izin verilen bir değer olup olmadığını denetler. */
const isKeyOf =
  <K extends string>(labels: Record<K, string>) =>
  (value: string): value is K =>
    Object.hasOwn(labels, value)

export const isCondition = isKeyOf(CONDITION_LABELS)
export const isSellerKind = isKeyOf(SELLER_LABELS)
export const isPayment = isKeyOf(PAYMENT_LABELS)
export const isSort = isKeyOf(SORT_LABELS)
