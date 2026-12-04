import { useContext } from 'react'

import { CartContext, type CartApi } from './context'

export function useCart(): CartApi {
  const cart = useContext(CartContext)
  if (cart === null) {
    throw new Error('useCart must be used inside a CartProvider')
  }
  return cart
}
