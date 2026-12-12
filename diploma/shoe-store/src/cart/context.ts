import { createContext } from 'react'

import type { CartLine } from './storage'

export interface CartApi {
  lines: CartLine[]
  add(line: CartLine): void
  remove(id: number, size: string): void
  clear(): void
}

export const CartContext = createContext<CartApi | null>(null)
