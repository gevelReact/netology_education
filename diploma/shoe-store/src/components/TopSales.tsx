import { useEffect, useState } from 'react'

import { getTopSales, SERVER_UNAVAILABLE_MESSAGE } from '../api'
import type { ItemCard } from '../api'
import Preloader from './Preloader'

function formatPrice(price: number): string {
  // Group thousands with plain spaces, like the mockup: 34 000 руб.
  return `${String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} руб.`
}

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
        setError(reason instanceof Error ? reason.message : SERVER_UNAVAILABLE_MESSAGE)
      })
    return () => controller.abort()
  }, [])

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
            <div className="col-4" key={item.id}>
              <div className="card">
                {item.images[0] !== undefined && (
                  <img
                    src={item.images[0]}
                    className="card-img-top img-fluid"
                    alt={item.title}
                  />
                )}
                <div className="card-body">
                  <h3 className="card-text h6">{item.title}</h3>
                  <p className="card-text">{formatPrice(item.price)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default TopSales
