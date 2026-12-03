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
// An unknown product id reads differently from an empty catalog search.
export const PRODUCT_NOT_FOUND_MESSAGE = 'Товар не найден'

// Every widget renders failures the same way: ApiError already carries a
// human Russian message; anything unexpected falls back to the safe default,
// so raw bodies like `"Internal server error"` can never reach the screen.
export function errorText(reason: unknown): string {
  return reason instanceof ApiError
    ? reason.message
    : SERVER_UNAVAILABLE_MESSAGE
}
