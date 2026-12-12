import type { ReactNode } from 'react'

import type { ItemCard } from '../api'
import { formatPrice } from '../utils/format'

function ProductCard({ item, children }: { item: ItemCard; children?: ReactNode }) {
  return (
    <div className="col-4">
      <div className="card catalog-item-card h-100">
        {item.images[0] !== undefined && (
          <img
            src={item.images[0]}
            className="card-img-top img-fluid catalog-item-img"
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
