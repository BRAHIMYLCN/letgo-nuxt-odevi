import type { MaybeRefOrGetter } from 'vue'
import type { ProductFilters } from './catalog'

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  kind: ToastKind
  message: string
}

export interface SelectOption {
  value: string
  label: string
}

export type IconName =
  | 'search'
  | 'menu'
  | 'close'
  | 'filter'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'grid'
  | 'heart'
  | 'share'
  | 'bolt'
  | 'card'
  | 'pin'
  | 'truck'
  | 'shield'
  | 'alert'
  | 'cart'
  | 'user'
  | 'plus'
  | 'minus'
  | 'trash'
  | 'check'
  | 'box'
  | 'edit'
  | 'eye'
  | 'camera'
  | 'logout'

export interface LinkItem {
  label: string
  to: string
}

/** Listenin üstündeki, kaldırılabilen seçili filtre */
export interface FilterChip {
  field: keyof ProductFilters
  value: string
  label: string
}

/** usePageSeo'nun aldığı sayfa bilgisi */
export interface PageSeo {
  /** Arama sayfasında başlık kelimeyle değişir, o yüzden ref de olabilir. Ana sayfada verilmez. */
  title?: MaybeRefOrGetter<string>
  description: string
  /** Sitedeki yol: /images/... */
  image?: string
}
