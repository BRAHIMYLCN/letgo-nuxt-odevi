/** Sayfanın ana verisi gelmediyse error.vue açılır: 404 aynen kalır, gerisi 503 olur. */
export const pageError = (statusCode?: number) =>
  createError({
    statusCode: statusCode === 404 ? 404 : 503,
    message: statusCode === 404 ? 'Sayfa bulunamadı' : 'Sunucuya ulaşılamadı',
    fatal: true,
  })
