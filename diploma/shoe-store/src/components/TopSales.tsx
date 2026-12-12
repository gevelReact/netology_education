import { useEffect, useState, type ReactNode } from 'react'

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
        if (controller.signal.aborted) return
        setItems(loaded)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setError(errorText(reason))
      })
    return () => controller.abort()
  }, [])

  if (!error && items !== null && items.length === 0) return null

  let content: ReactNode

  if (error) {
    content = <p className="text-center text-danger">{error}</p>
  } else if (items === null) {
    content = <Preloader />
  } else {
    content = (
      <div className="row">
        {items.map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
      </div>
    )
  }

  return (
    <section className="top-sales">
      <h2 className="text-center">Хиты продаж!</h2>
      {content}
    </section>
  )
}

export default TopSales
