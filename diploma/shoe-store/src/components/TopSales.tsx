import { useEffect, useState } from 'react'

import { errorText, getTopSales } from '../api'
import type { ItemCard } from '../api'
import Preloader from './Preloader'
import ProductCard from './ProductCard'

function TopSales() {
  const [items, setItems] = useState<ItemCard[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getTopSales(controller.signal)
      .then((loaded) => {
        // Aborted requests never resolve into component state.
        if (controller.signal.aborted) return
        setItems(loaded)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setError(errorText(reason))
      })
    return () => controller.abort()
  }, [])

  // Nothing to advertise: the section must not occupy any space at all.
  if (!error && items !== null && items.length === 0) return null

  return (
    <section className="top-sales">
      <h2 className="text-center">Хиты продаж!</h2>
      {error ? (
        <p className="text-center text-danger">{error}</p>
      ) : items === null ? (
        <Preloader />
      ) : (
        <div className="row">
          {items.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  )
}

export default TopSales
