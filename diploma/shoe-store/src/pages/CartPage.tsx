import { Link } from 'react-router-dom'

import { useCart } from '../cart/useCart'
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
  const { lines, remove } = useCart()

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
      <section className="order">
        <h2 className="text-center">Оформить заказ</h2>
        <div className="card" style={{ maxWidth: '30rem', margin: '0 auto' }}>
          <form
            className="card-body"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="form-group">
              <label htmlFor="phone">Телефон</label>
              <input
                className="form-control"
                id="phone"
                placeholder="Ваш телефон"
              />
            </div>
            <div className="form-group">
              <label htmlFor="address">Адрес доставки</label>
              <input
                className="form-control"
                id="address"
                placeholder="Адрес доставки"
              />
            </div>
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="agreement"
              />
              <label className="form-check-label" htmlFor="agreement">
                Согласен с правилами доставки
              </label>
            </div>
            <button type="submit" className="btn btn-outline-secondary">
              Оформить
            </button>
          </form>
        </div>
      </section>
    </>
  )
}

export default CartPage
