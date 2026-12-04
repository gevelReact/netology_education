import { useEffect, useState, type ReactNode } from 'react'

import { CartContext } from './context'
import { clampCount, loadCart, saveCart, type CartLine } from './storage'

// Cart state lives in this Context; localStorage syncing happens in the
// effect below — components only ever read and mutate through useCart.
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(loadCart)

  useEffect(() => {
    saveCart(lines)
  }, [lines])

  const add = (line: CartLine) => {
    setLines((current) => {
      const index = current.findIndex(
        (existing) => existing.id === line.id && existing.size === line.size,
      )
      if (index === -1)
        return [...current, { ...line, count: clampCount(line.count) }]
      const merged = [...current]
      const existing = merged[index]
      merged[index] = {
        // The stored row keeps its original price and title; only the
        // quantity moves, clamped so a row never exceeds the cap.
        ...existing,
        count: clampCount(existing.count + line.count),
      }
      return merged
    })
  }

  const remove = (id: number, size: string) => {
    setLines((current) =>
      current.filter((line) => !(line.id === id && line.size === size)),
    )
  }

  // The storage-syncing effect below mirrors the empty cart automatically.
  const clear = () => setLines([])

  return (
    <CartContext.Provider value={{ lines, add, remove, clear }}>
      {children}
    </CartContext.Provider>
  )
}
