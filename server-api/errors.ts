import type { ErrorRequestHandler, RequestHandler } from 'express'
import type { ApiErrorCode, ApiErrorResponse } from '../types'

/** Rotalar hata durumunda bunu fırlatır; yanıta çevirme işi tek yerde yapılır. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message)
  }
}

export const notFound = (what: string) => new ApiError(404, 'NOT_FOUND', `${what} bulunamadı.`)
export const invalid = (message: string) => new ApiError(400, 'VALIDATION_ERROR', message)

export const unknownRoute: RequestHandler = () => {
  throw notFound('Adres')
}

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  // Express'in JSON ayrıştırıcısı bozuk gövdede SyntaxError fırlatır
  const known = err instanceof SyntaxError ? invalid('Gönderilen JSON okunamadı.') : err
  const apiError =
    known instanceof ApiError
      ? known
      : new ApiError(500, 'INTERNAL_ERROR', 'Beklenmeyen bir hata oluştu.')
  if (apiError.status === 500) console.error(err)

  const body: ApiErrorResponse = { error: { code: apiError.code, message: apiError.message } }
  res.status(apiError.status).json(body)
}
