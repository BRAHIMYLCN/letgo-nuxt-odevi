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
  | 'pin'
  | 'truck'
  | 'shield'
  | 'alert'

export interface LinkItem {
  label: string
  to: string
}
