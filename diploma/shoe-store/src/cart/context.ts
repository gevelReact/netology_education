import { createContext } from 'react'

import type { CartLine } from './storage'

// The public interface of the cart: one position = a (product, size) pair.
export interface CartApi {
  lines: CartLine[]
  // Adding an existing (product, size) pair increments its quantity in
  // place (total capped at MAX_COUNT, price stays the original snapshot);
  // a new pair becomes a new row.
  add(line: CartLine): void
  remove(id: number, size: string): void
  // Checkout success: every position and its storage mirror go away.
  clear(): void
}

export const CartContext = createContext<CartApi | null>(null)
