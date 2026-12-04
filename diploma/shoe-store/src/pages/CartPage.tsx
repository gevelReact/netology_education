import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { createOrder, errorText } from '../api'
import { useCart } from '../cart/useCart'
import Preloader from '../components/Preloader'
import { formatPrice } from '../utils/format'

const CART_HEADERS = [
  '#',
  'Название',
  'Размер',
  'Кол-во',
  'Стоимость',
  'Итого',
  'Действия',
]

function CartPage() {
  const { lines, remove, clear } = useCart()
  // Controlled checkout fields: the mockup ids stay, and a failed submit
  // must not cost the visitor their typing.
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [ordered, setOrdered] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The order request gets its own in-flight state; the controller ref lets
  // unmount (navigating away) abort whatever is pending.
  const [submitting, setSubmitting] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)

  // Navigating away aborts the request (the ticket demands this). Caveat the
  // contract cannot resolve: a POST already read by the backend may still
  // create an order while the client forgets it — the order endpoint has no
  // idempotency key, so this is the lesser evil over keeping a dead request.
  useEffect(() => () => controllerRef.current?.abort(), [])

  const canSubmit =
    phone.trim() !== '' && address.trim() !== '' && agreed

  const submitOrder = async () => {
    if (lines.length === 0 || submitting) return
    setError(null)
    const controller = new AbortController()
    controllerRef.current = controller
    setSubmitting(true)
    try {
      await createOrder(
        {
          owner: { phone: phone.trim(), address: address.trim() },
          items: lines.map(({ id, price, count }) => ({ id, price, count })),
        },
        controller.signal,
      )
      // Aborted navigations never settle into component state.
      if (controller.signal.aborted) return
      // 204 is the only success signal; clear cart + storage, show the alert.
      clear()
      setOrdered(true)
    } catch (reason: unknown) {
      if (controller.signal.aborted) return
      // A rejected request costs the visitor nothing: cart, inputs and the
      // tick all stay; only a safe message is added.
      setError(errorText(reason))
    } finally {
      if (!controller.signal.aborted) setSubmitting(false)
    }
  }

  return (
    <>
      <section className="cart">
        <h2 className="text-center">Корзина</h2>
        {lines.length === 0 ? (
          <p className="text-center">Корзина пуста</p>
        ) : (
          <table className="table table-bordered">
            <thead>
              <tr>
                {CART_HEADERS.map((header) => (
                  <th key={header} scope="col">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={`${line.id}::${line.size}`}>
                  <th scope="row">{index + 1}</th>
                  <td>
                    <Link to={`/products/${line.id}.html`}>{line.title}</Link>
                  </td>
                  <td>{line.size}</td>
                  <td>{line.count}</td>
                  <td>{formatPrice(line.price)}</td>
                  <td>{formatPrice(line.price * line.count)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      disabled={submitting}
                      onClick={() => remove(line.id, line.size)}
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={5} className="text-right">
                  Общая стоимость
                </td>
                {/* Summed at render from the rows; never stored anywhere. */}
                <td>
                  {formatPrice(
                    lines.reduce((sum, line) => sum + line.price * line.count, 0),
                  )}
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        )}
      </section>
      {(lines.length > 0 || ordered) && (
        <section className="order">
          <h2 className="text-center">Оформить заказ</h2>
          <div className="card" style={{ maxWidth: '30rem', margin: '0 auto' }}>
            {ordered ? (
              <div className="card-body">
                <p className="alert alert-success text-center">Заказ оформлен!</p>
              </div>
            ) : (
              <form
                className="card-body"
                onSubmit={(event) => {
                  event.preventDefault()
                  void submitOrder()
                }}
              >
                <div className="form-group">
                  <label htmlFor="phone">Телефон</label>
                  <input
                    className="form-control"
                    id="phone"
                    placeholder="Ваш телефон"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="address">Адрес доставки</label>
                  <input
                    className="form-control"
                    id="address"
                    placeholder="Адрес доставки"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                  />
                </div>
                <div className="form-group form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="agreement"
                    checked={agreed}
                    onChange={(event) => setAgreed(event.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="agreement">
                    Согласен с правилами доставки
                  </label>
                </div>
                <button
                  type="submit"
                  className="btn btn-outline-secondary"
                  disabled={!canSubmit || submitting}
                >
                  Оформить
                </button>
                {submitting && <Preloader />}
                {error && <p className="text-danger">{error}</p>}
              </form>
            )}
          </div>
        </section>
      )}
    </>
  )
}

export default CartPage
