import { Route, Routes } from 'react-router-dom'

import { CartProvider } from './cart/CartProvider'
import Layout from './components/Layout'
import AboutPage from './pages/AboutPage'
import CatalogPage from './pages/CatalogPage'
import CartPage from './pages/CartPage'
import ContactsPage from './pages/ContactsPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ProductPage from './pages/ProductPage'

function App() {
  return (
    // The cart spans pages (header badge, product write, cart page), so its
    // context wraps the whole route tree.
    <CartProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog.html" element={<CatalogPage />} />
          <Route path="/products/:id.html" element={<ProductPage />} />
          <Route path="/cart.html" element={<CartPage />} />
          <Route path="/about.html" element={<AboutPage />} />
          <Route path="/contacts.html" element={<ContactsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </CartProvider>
  )
}

export default App
