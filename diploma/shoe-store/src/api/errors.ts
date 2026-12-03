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
