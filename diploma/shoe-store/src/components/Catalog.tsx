import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { errorText, getCategories, getItems } from '../api'
import type { Category, ItemCard } from '../api'
import ProductCard from './ProductCard'
import Preloader from './Preloader'

// The list endpoint's page size; the client stays generic on purpose.
const PAGE_SIZE = 6

// id 0 is the client-side «Все» tab: the backend treats it as no filter.
const ALL_CATEGORIES: Category = { id: 0, title: 'Все' }

function Catalog() {
  const [categories, setCategories] = useState<Category[] | null>(null)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [categoryId, setCategoryId] = useState<number>(ALL_CATEGORIES.id)
  const [items, setItems] = useState<ItemCard[] | null>(null)
  const [itemsError, setItemsError] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  // Sticky per filter: the server handed us a short page, no more to come.
  const [exhausted, setExhausted] = useState(false)
  // The live grid request (initial or load-more); replaced on cancel/refetch.
  const requestRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getCategories(controller.signal)
      .then((loaded) => {
        // Aborted requests never resolve into component state.
        if (controller.signal.aborted) return
        setCategories(loaded)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setCategoriesError(errorText(reason))
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    // A new filter or remount cancels whatever grid request is live,
    // so stale results can never land in state.
    requestRef.current?.abort()
    requestRef.current = controller
    getItems({ categoryId, offset: 0 }, controller.signal)
      .then((loaded) => {
        if (controller.signal.aborted) return
        setItems(loaded)
        if (loaded.length < PAGE_SIZE) setExhausted(true)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setItemsError(errorText(reason))
      })
    // Abort whatever grid request is live at teardown — the initial fetch or
    // a «Загрузить ещё» page that replaced it — so none outlives the page.
    return () => requestRef.current?.abort()
  }, [categoryId])

  // Switching filters discards the previous results and pending paging
  // immediately; the categoryId effect then refetches from offset 0.
  const selectCategory = (id: number) => {
    if (id === categoryId) return
    setCategoryId(id)
    setItems(null)
    setItemsError(null)
    setExhausted(false)
    setLoadingMore(false)
  }

  const loadMore = () => {
    if (items === null || loadingMore || exhausted) return
    const controller = new AbortController()
    requestRef.current?.abort()
    requestRef.current = controller
    setLoadingMore(true)
    getItems({ categoryId, offset: items.length }, controller.signal)
      .then((loaded) => {
        if (controller.signal.aborted) return
        setLoadingMore(false)
        // A successful page buries any error from a previous attempt.
        setItemsError(null)
        setItems((previous) => [...(previous ?? []), ...loaded])
        if (loaded.length < PAGE_SIZE) setExhausted(true)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setLoadingMore(false)
        setItemsError(errorText(reason))
      })
  }

  return (
    <section className="catalog">
      <h2 className="text-center">Каталог</h2>
      {categoriesError ? (
        <p className="catalog-categories text-center text-danger">
          {categoriesError}
        </p>
      ) : categories === null ? (
        <div className="catalog-categories">
          <Preloader />
        </div>
      ) : (
        <ul className="catalog-categories nav justify-content-center">
          {[ALL_CATEGORIES, ...categories].map((category) => (
            <li key={category.id} className="nav-item">
              <a
                href="#"
                className={`nav-link${category.id === categoryId ? ' active' : ''}`}
                onClick={(event) => {
                  event.preventDefault()
                  selectCategory(category.id)
                }}
              >
                {category.title}
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="catalog-grid">
        {items === null && itemsError ? (
          <p className="text-center text-danger">{itemsError}</p>
        ) : items === null ? (
          <Preloader />
        ) : (
          <div className="row">
            {items.map((item) => (
              <ProductCard key={item.id} item={item}>
                <Link
                  to={`/products/${item.id}.html`}
                  className="btn btn-primary"
                >
                  Заказать
                </Link>
              </ProductCard>
            ))}
          </div>
        )}
      </div>
      {items !== null && !exhausted && (
        <div className="text-center catalog-load-more">
          {loadingMore && <Preloader />}
          {itemsError !== null && (
            <p className="text-danger">{itemsError}</p>
          )}
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={loadingMore}
            onClick={loadMore}
          >
            Загрузить ещё
          </button>
        </div>
      )}
    </section>
  )
}

export default Catalog
