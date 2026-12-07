// One cart position = a (product, size) pair.
// Price is snapshotted at add time and never re-derived from later
// fetches; count is the quantity within this position.
export interface CartLine {
  id: number
  title: string
  size: string
  price: number
  count: number
}

export const CART_STORAGE_KEY = 'bosanoga.cart'

export const MIN_COUNT = 1
export const MAX_COUNT = 10

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Record<string, unknown>
  return (
    Number.isInteger(line.id) &&
    typeof line.title === 'string' &&
    typeof line.size === 'string' &&
    typeof line.price === 'number' &&
    Number.isFinite(line.price) &&
    typeof line.count === 'number' &&
    Number.isFinite(line.count)
  )
}

export function clampCount(count: number): number {
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.floor(count)))
}

// If something wrong show empty cart not errors.
export function loadCart(): CartLine[] {
  let raw: string | null
  try {
    raw = localStorage.getItem(CART_STORAGE_KEY)
  } catch {
    return []
  }
  if (raw === null) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []
  const seen = new Set<string>()
  const lines: CartLine[] = []
  for (const entry of parsed) {
    if (!isCartLine(entry)) continue
    const key = `${entry.id}::${entry.size}`
    if (seen.has(key)) continue
    seen.add(key)
    lines.push({ ...entry, count: clampCount(entry.count) })
  }
  return lines
}

export function saveCart(lines: CartLine[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines))
  } catch {
  }
}
