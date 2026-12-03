import type { ReactNode } from 'react'

import type { ItemCard } from '../api'
import { formatPrice } from '../utils/format'

// The card shape shared by the top-sales rail and the catalog grid: first
// image, title, Russian-formatted price, struck-through old price above it
// when present. A trailing slot carries per-context actions (Заказать).
function ProductCard({ item, children }: { item: ItemCard; children?: ReactNode }) {
  return (
    <div className="col-4">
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
          <p className="card-text">
            {item.oldPrice !== undefined && (
              <del className="d-block">{formatPrice(item.oldPrice)}</del>
            )}
            <span>{formatPrice(item.price)}</span>
          </p>
          {children}
        </div>
      </div>
    </div>
  )
}

export default ProductCard
