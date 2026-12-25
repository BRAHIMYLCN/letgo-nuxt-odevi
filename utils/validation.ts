import type { ValidationRule } from '~/types'

/** Formlarda ortak kullanılan istemci taraflı doğrulama kuralları */

export const digitsOnly = (value: string) => value.replace(/\D/g, '')

export const required =
  (message = 'Bu alan boş bırakılamaz.'): ValidationRule =>
  (value) =>
    value.trim() ? '' : message

export const minLength =
  (min: number, message?: string): ValidationRule =>
  (value) =>
    value.trim().length >= min ? '' : (message ?? `En az ${min} karakter girin.`)

export const fullNameRule =
  (message = 'Ad ve soyadı birlikte girin.'): ValidationRule =>
  (value) => {
    const parts = value.trim().split(/\s+/).filter(Boolean)
    return parts.length >= 2 && parts.every((part) => part.length >= 2) ? '' : message
  }

export const emailRule =
  (message = 'Geçerli bir e-posta adresi girin.'): ValidationRule =>
  (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : message

export const phoneRule =
  (message = 'Geçerli bir telefon numarası girin (05XX XXX XX XX).'): ValidationRule =>
  (value) => {
    const digits = digitsOnly(value)
    // 05XXXXXXXXX (11 hane) veya 5XXXXXXXXX (10 hane)
    return /^(0?5\d{9})$/.test(digits) ? '' : message
  }

export const postalCodeRule =
  (message = 'Posta kodu 5 rakamdan oluşmalıdır.'): ValidationRule =>
  (value) => {
    const trimmed = value.trim()
    if (!trimmed) return ''
    return /^\d{5}$/.test(trimmed) ? '' : message
  }

export const cardNumberRule =
  (message = 'Kart numarası 16 rakam olmalıdır.'): ValidationRule =>
  (value) =>
    digitsOnly(value).length === 16 ? '' : message

export const cardExpiryRule =
  (message = 'Son kullanma tarihini AA/YY biçiminde girin.'): ValidationRule =>
  (value) => {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value.trim())
    if (!match) return message
    const month = Number(match[1])
    const year = 2000 + Number(match[2])
    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonth = now.getMonth() + 1
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return 'Kartın son kullanma tarihi geçmiş görünüyor.'
    }
    return ''
  }

export const cardCvcRule =
  (message = 'Güvenlik kodu 3 veya 4 rakam olmalıdır.'): ValidationRule =>
  (value) =>
    /^\d{3,4}$/.test(value.trim()) ? '' : message

export const matchesRule =
  (other: () => string, message = 'Girilen değerler uyuşmuyor.'): ValidationRule =>
  (value) =>
    value === other() ? '' : message

/** Kart numarasını okunur 4'lü gruplara böler (yalnız arayüz biçimlendirmesi). */
export function formatCardNumberInput(value: string): string {
  return digitsOnly(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** Son kullanma tarihini AA/YY biçiminde tutar. */
export function formatCardExpiryInput(value: string): string {
  const digits = digitsOnly(value).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}
