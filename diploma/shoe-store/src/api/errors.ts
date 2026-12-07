export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export const SERVER_UNAVAILABLE_MESSAGE = 'Сервер недоступен'
export const NOT_FOUND_MESSAGE = 'Ничего не найдено'
export const PRODUCT_NOT_FOUND_MESSAGE = 'Товар не найден'

export function errorText(reason: unknown): string {
  return reason instanceof ApiError
    ? reason.message
    : SERVER_UNAVAILABLE_MESSAGE
}
