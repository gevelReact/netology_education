import { useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useCart } from '../cart/useCart'
import logo from '../assets/img/header-logo.png'

// One shared path: the nav item and the header search both aim at it.
const CATALOG_PATH = '/catalog.html'

const NAV_ITEMS = [
  { to: '/', label: 'Главная' },
  { to: CATALOG_PATH, label: 'Каталог' },
  { to: '/about.html', label: 'О магазине' },
  { to: '/contacts.html', label: 'Контакты' },
]

function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { lines } = useCart()
  const [isSearchVisible, setIsSearchVisible] = useState(false)
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)

  const handleSearchToggle = () => {
    setIsSearchVisible((visible) => !visible)
    searchInputRef.current?.focus()
  }

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = query.trim()
    // The widget is one-shot: every submit collapses and wipes it, whether or
    // not it navigates.
    setIsSearchVisible(false)
    setQuery('')
    if (trimmed !== '') {
      navigate(`${CATALOG_PATH}?q=${encodeURIComponent(trimmed)}`)
    }
  }

  const handleCartClick = () => {
    navigate('/cart.html')
  }

  return (
    <header className="container">
      <div className="row">
        <div className="col">
          <nav className="navbar navbar-expand-sm navbar-light bg-light">
            <Link className="navbar-brand" to="/">
              <img src={logo} alt="Bosa Noga" />
            </Link>
            <div className="collapse navbar-collapse" id="navbarMain">
              <ul className="navbar-nav mr-auto">
                {NAV_ITEMS.map((item) => (
                  <li
                    key={item.to}
                    className={`nav-item${pathname === item.to ? ' active' : ''}`}
                  >
                    <Link className="nav-link" to={item.to}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div>
                <div className="header-controls-pics">
                  <div
                    role="button"
                    aria-label="Поиск"
                    className="header-controls-pic header-controls-search"
                    onClick={handleSearchToggle}
                  />
                  <div
                    role="button"
                    aria-label="Корзина"
                    className="header-controls-pic header-controls-cart"
                    onClick={handleCartClick}
                  >
                    {/* Badge counts positions (rows), absent when empty. */}
                    {lines.length > 0 && (
                      <div className="header-controls-cart-full">
                        {lines.length}
                      </div>
                    )}
                    <div className="header-controls-cart-menu" />
                  </div>
                </div>
                <form
                  className={`header-controls-search-form form-inline${isSearchVisible ? '' : ' invisible'}`}
                  onSubmit={handleSearchSubmit}
                >
                  <input
                    ref={searchInputRef}
                    className="form-control"
                    placeholder="Поиск"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </form>
              </div>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header
