import { ApiError, NOT_FOUND_MESSAGE, SERVER_UNAVAILABLE_MESSAGE } from './errors'
import type { Category, Item, ItemCard, ItemsQuery, OrderPayload } from './types'

// Base URL comes from environment config; the reference backend is the default.
// Read per request so tests (and future env wiring) see updates.
function apiBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:7070'
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

async function request<T>(
  path: string,
  params?: URLSearchParams,
  init?: RequestInit,
): Promise<T> {
  const query = params?.toString()
  const url = query ? `${apiBaseUrl()}${path}?${query}` : `${apiBaseUrl()}${path}`
  let response: Response
  try {
    response = await fetch(url, init)
  } catch (error) {
    // An abort is the caller's doing and must stay distinguishable.
    if (isAbortError(error)) throw error
    // Connection dropped or server offline: fetch rejects with a raw TypeError.
    throw new ApiError(SERVER_UNAVAILABLE_MESSAGE)
  }
  if (!response.ok) {
    // Error bodies are unreliable (JSON strings, garbage): map by status only.
    throw new ApiError(
      response.status === 404 ? NOT_FOUND_MESSAGE : SERVER_UNAVAILABLE_MESSAGE,
      response.status,
    )
  }
  if (response.status === 204) {
    return undefined as T
  }
  try {
    return (await response.json()) as T
  } catch {
    // 200 with a body that is not JSON at all (html from a proxy, truncation).
    throw new ApiError(SERVER_UNAVAILABLE_MESSAGE)
  }
}

async function requestArray<T>(
  path: string,
  params?: URLSearchParams,
  init?: RequestInit,
): Promise<T[]> {
  const data = await request<unknown>(path, params, init)
  if (!Array.isArray(data)) {
    // 200 with a non-array body: fail as an error, never crash the caller.
    throw new ApiError(SERVER_UNAVAILABLE_MESSAGE)
  }
  return data as T[]
}

export async function getTopSales(signal?: AbortSignal): Promise<ItemCard[]> {
  return requestArray('/api/top-sales', undefined, { signal })
}

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  return requestArray('/api/categories', undefined, { signal })
}

export async function getItems(
  query: ItemsQuery,
  signal?: AbortSignal,
): Promise<ItemCard[]> {
  const params = new URLSearchParams()
  if (query.categoryId !== undefined) params.set('categoryId', String(query.categoryId))
  if (query.q !== undefined) params.set('q', query.q)
  if (query.offset !== undefined) params.set('offset', String(query.offset))
  return requestArray('/api/items', params, { signal })
}

export async function getItem(id: number, signal?: AbortSignal): Promise<Item> {
  return request(`/api/items/${id}`, undefined, { signal })
}

export async function createOrder(
  order: OrderPayload,
  signal?: AbortSignal,
): Promise<void> {
  await request<void>('/api/order', undefined, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
    signal,
  })
}
