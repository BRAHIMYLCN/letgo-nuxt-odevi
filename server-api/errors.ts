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

function toApiError(err: unknown) {
  if (err instanceof ApiError) return err
  // Express bozuk JSON gövdesinde SyntaxError, bozuk adreste (%E0%A4%A) URIError fırlatır
  if (err instanceof SyntaxError) return invalid('Gönderilen JSON okunamadı.')
  if (err instanceof URIError) return invalid('Adres okunamadı.')
  return new ApiError(500, 'INTERNAL_ERROR', 'Beklenmeyen bir hata oluştu.')
}

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  const apiError = toApiError(err)
  if (apiError.status === 500) console.error(err)

  const body: ApiErrorResponse = { error: { code: apiError.code, message: apiError.message } }
  res.status(apiError.status).json(body)
}
