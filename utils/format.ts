const number = new Intl.NumberFormat('tr-TR')

// Saat dilimi sabit: sunucu ile tarayıcı aynı günü yazsın
const date = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'Europe/Istanbul',
})

export const formatNumber = (value: number) => number.format(value)
export const formatPrice = (value: number) => `${number.format(value)} TL`
export const formatDate = (iso: string) => date.format(new Date(iso))

export const discountPercent = (price: number, oldPrice: number | null) =>
  oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0
