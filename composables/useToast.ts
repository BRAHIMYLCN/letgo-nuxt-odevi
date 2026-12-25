import type { ToastKind } from '~/types'

const DURATION = 3500
let lastId = 0

/** Ekranın altında kısa süre görünen bildirim. Kullanımı: useToast().show('Kaydedildi') */
export function useToast() {
  const ui = useUiStore()

  const dismiss = (id: number) => {
    ui.toasts = ui.toasts.filter((toast) => toast.id !== id)
  }

  function show(message: string, kind: ToastKind = 'success') {
    const id = ++lastId
    // En çok üç bildirim üst üste durur
    ui.toasts = [...ui.toasts, { id, kind, message }].slice(-3)
    setTimeout(() => dismiss(id), DURATION)
  }

  return { show, dismiss }
}
