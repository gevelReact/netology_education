import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { ApiError, errorText, getItem, PRODUCT_NOT_FOUND_MESSAGE } from '../api'
import type { Item } from '../api'
import { useCart } from '../cart/useCart'
import Preloader from '../components/Preloader'
import NotFoundPage from './NotFoundPage'

// The mockup's specs table: exactly these rows in this order, heel size is
// deliberately absent. A field missing from the response renders an empty
// cell — the row never disappears.
type SpecField = 'sku' | 'manufacturer' | 'color' | 'material' | 'season' | 'reason'

const SPEC_ROWS: Array<{ label: string; field: SpecField }> = [
  { label: 'Артикул', field: 'sku' },
  { label: 'Производитель', field: 'manufacturer' },
  { label: 'Цвет', field: 'color' },
  { label: 'Материалы', field: 'material' },
  { label: 'Сезон', field: 'season' },
  { label: 'Повод', field: 'reason' },
]

const MIN_QUANTITY = 1
const MAX_QUANTITY = 10

// Product URLs are /products/<digits>.html; a non-numeric id is not a
// product at all, so the page falls through to the site-wide 404 screen.
function parseProductId(raw: string | undefined): number | null {
  return raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : null
}

// Mounted fresh for each product id (keyed by ProductPage), so loading state,
// size choice and quantity always start clean on a product switch and the
// unmount aborts whatever request the previous product still had in flight.
function ProductView({ productId }: { productId: number }) {
  const [item, setItem] = useState<Item | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const cart = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()
    getItem(productId, controller.signal)
      .then((loaded) => {
        // Aborted requests never resolve into component state.
        if (controller.signal.aborted) return
        setItem(loaded)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        // A missing product gets its own message in place of the content
        // block; every other failure keeps the shared widget wording.
        setError(
          reason instanceof ApiError && reason.status === 404
            ? PRODUCT_NOT_FOUND_MESSAGE
            : errorText(reason),
        )
      })
    return () => controller.abort()
  }, [productId])

  const availableSizes = item?.sizes.filter((size) => size.available) ?? []

  return (
    <section className="catalog-item">
      {error ? (
        <p className="text-center text-danger">{error}</p>
      ) : item === null ? (
        <Preloader />
      ) : (
        <>
          <h2 className="text-center">{item.title}</h2>
          <div className="row">
            <div className="col-5">
              {item.images[0] !== undefined && (
                <img src={item.images[0]} className="img-fluid" alt={item.title} />
              )}
            </div>
            <div className="col-7">
              <table className="table table-bordered">
                <tbody>
                  {SPEC_ROWS.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td>{item[row.field] ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Nothing in stock: the whole ordering UI (sizes, quantity,
                  buy) is gone — only the specs remain. */}
              {availableSizes.length > 0 && (
                <>
                  <div className="text-center">
                    <p>
                      Размеры в наличии:{' '}
                      {availableSizes.map((size) => (
                        <span
                          key={size.size}
                          role="button"
                          tabIndex={0}
                          aria-pressed={selectedSize === size.size}
                          className={`catalog-item-size${
                            selectedSize === size.size ? ' selected' : ''
                          }`}
                          onClick={() => setSelectedSize(size.size)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              setSelectedSize(size.size)
                            }
                          }}
                        >
                          {size.size}
                        </span>
                      ))}
                    </p>
                    <p>
                      Количество:{' '}
                      <span className="btn-group btn-group-sm pl-2">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          aria-label="Уменьшить количество"
                          disabled={quantity <= MIN_QUANTITY}
                          onClick={() => setQuantity((q) => Math.max(MIN_QUANTITY, q - 1))}
                        >
                          -
                        </button>
                        <span className="btn btn-outline-primary">{quantity}</span>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          aria-label="Увеличить количество"
                          disabled={quantity >= MAX_QUANTITY}
                          onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
                        >
                          +
                        </button>
                      </span>
                    </p>
                  </div>
                  {/* Adds the position (price snapshotted from the loaded
                      item, never re-derived later) and shows the cart. */}
                  <button
                    type="button"
                    className="btn btn-danger btn-block btn-lg"
                    disabled={selectedSize === null}
                    onClick={() => {
                      if (item === null || selectedSize === null) return
                      cart.add({
                        id: item.id,
                        title: item.title,
                        size: selectedSize,
                        price: item.price,
                        count: quantity,
                      })
                      navigate('/cart.html')
                    }}
                  >
                    В корзину
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  )
}

function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const productId = parseProductId(id)

  if (productId === null) return <NotFoundPage />
  return <ProductView key={productId} productId={productId} />
}

export default ProductPage
