import type { CartItem, CartVariant } from '~/types'

/** Ücretsiz kargosu olmayan ilanlarda uygulanan sabit kargo ücreti (TL) */
export const SHIPPING_FEE = 79

/** Aynı ilanın farklı seçeneklerini ayırmak için kararlı satır anahtarı üretir. */
export function cartItemKey(productId: number, variants: Pick<CartVariant, 'id'>[] = []): string {
  if (!variants.length) return String(productId)
  const suffix = [...variants]
    .map((v) => v.id)
    .sort()
    .join('|')
  return `${productId}:${suffix}`
}

export const cartUnitPrice = (item: Pick<CartItem, 'price' | 'extra'>) => item.price + item.extra

export const cartLineTotal = (item: Pick<CartItem, 'price' | 'extra' | 'quantity'>) =>
  cartUnitPrice(item) * item.quantity

export function cartShippingCost(items: Pick<CartItem, 'freeShipping'>[]): number {
  if (!items.length || items.every((item) => item.freeShipping)) return 0
  return SHIPPING_FEE
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseVariants(raw: unknown): CartVariant[] | null {
  if (!Array.isArray(raw)) return null
  const result: CartVariant[] = []
  for (const entry of raw) {
    if (
      !isRecord(entry) ||
      typeof entry.id !== 'string' ||
      typeof entry.group !== 'string' ||
      typeof entry.label !== 'string'
    ) {
      return null
    }
    result.push({ id: entry.id, group: entry.group, label: entry.label })
  }
  return result
}

/** Elle bozulmuş tarayıcı kaydı siteyi durdurmasın; geçersiz satırlar elenir. */
export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []

  const seen = new Set<string>()
  const items: CartItem[] = []
  for (const entry of parsed) {
    if (!isRecord(entry)) continue
    const variants = parseVariants(entry.variants)
    if (
      !variants ||
      typeof entry.id !== 'number' ||
      !Number.isInteger(entry.id) ||
      entry.id <= 0 ||
      typeof entry.slug !== 'string' ||
      !entry.slug ||
      typeof entry.title !== 'string' ||
      !entry.title ||
      typeof entry.image !== 'string' ||
      !entry.image ||
      typeof entry.price !== 'number' ||
      !Number.isFinite(entry.price) ||
      entry.price < 0 ||
      typeof entry.extra !== 'number' ||
      !Number.isFinite(entry.extra) ||
      typeof entry.quantity !== 'number' ||
      !Number.isInteger(entry.quantity) ||
      entry.quantity < 1 ||
      typeof entry.stock !== 'number' ||
      !Number.isInteger(entry.stock) ||
      entry.stock < 1 ||
      typeof entry.freeShipping !== 'boolean' ||
      (entry.payment !== 'guvenli' && entry.payment !== 'kartla')
    ) {
      continue
    }
    const key = cartItemKey(entry.id, variants)
    if (seen.has(key)) continue
    seen.add(key)
    items.push({
      key,
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      image: entry.image,
      price: entry.price,
      extra: entry.extra,
      variants,
      quantity: Math.min(entry.quantity, entry.stock),
      stock: entry.stock,
      freeShipping: entry.freeShipping,
      payment: entry.payment,
    })
  }
  return items
}
