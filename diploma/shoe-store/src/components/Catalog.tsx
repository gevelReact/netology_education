import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { errorText, getCategories, getItems } from '../api'
import type { Category, ItemCard } from '../api'
import ProductCard from './ProductCard'
import Preloader from './Preloader'

const PAGE_SIZE = 6

const ALL_CATEGORIES: { id: number | null; title: string } = {
  id: null,
  title: 'Все',
}

interface CatalogProps {
  // searchQuery
  q?: string
  search?: ReactNode
}

interface GridState {
  key: string
  // null: the first page for this filter has not arrived yet.
  items: ItemCard[] | null
  error: string | null
  loadingMore: boolean
  exhausted: boolean
}

function blankGrid(key: string): GridState {
  return { key, items: null, error: null, loadingMore: false, exhausted: false }
}

function Catalog({ q = '', search }: CatalogProps) {
  const [categories, setCategories] = useState<Category[] | null>(null)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [categoryId, setCategoryId] = useState<number | null>(ALL_CATEGORIES.id)
  const [grid, setGrid] = useState<GridState>(() =>
    blankGrid(`${categoryId ?? 'all'}|${q}`),
  )
  // The live grid request (initial or load-more); replaced on cancel/refetch.
  const requestRef = useRef<AbortController | null>(null)

  const gridKey = `${categoryId ?? 'all'}|${q}`
  const state = grid.key === gridKey ? grid : blankGrid(gridKey)

  useEffect(() => {
    const controller = new AbortController()
    getCategories(controller.signal)
      .then((loaded) => {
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
    const key = `${categoryId ?? 'all'}|${q}`
    getItems(
      { categoryId: categoryId ?? undefined, q: q || undefined, offset: 0 },
      controller.signal,
    )
      .then((loaded) => {
        if (controller.signal.aborted) return
        setGrid({
          key,
          items: loaded,
          error: null,
          loadingMore: false,
          exhausted: loaded.length < PAGE_SIZE,
        })
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setGrid({
          key,
          items: null,
          error: errorText(reason),
          loadingMore: false,
          exhausted: false,
        })
      })
    return () => requestRef.current?.abort()
  }, [categoryId, q])

  const selectCategory = (id: number | null) => {
    if (id === categoryId) return
    setCategoryId(id)
  }

  const loadMore = () => {
    if (state.items === null || state.loadingMore || state.exhausted) return
    const controller = new AbortController()
    requestRef.current?.abort()
    requestRef.current = controller
    const key = gridKey
    const offset = state.items.length
    setGrid((previous) =>
      previous.key === key ? { ...previous, loadingMore: true } : previous,
    )
    getItems(
      { categoryId: categoryId ?? undefined, q: q || undefined, offset },
      controller.signal,
    )
      .then((loaded) => {
        if (controller.signal.aborted) return
        setGrid((previous) =>
          previous.key === key
            ? {
                ...previous,
                // A successful page buries any error from a previous attempt.
                items: [...(previous.items ?? []), ...loaded],
                error: null,
                loadingMore: false,
                exhausted: loaded.length < PAGE_SIZE,
              }
            : previous,
        )
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setGrid((previous) =>
          previous.key === key
            ? { ...previous, error: errorText(reason), loadingMore: false }
            : previous,
        )
      })
  }

  return (
    <section className="catalog">
      <h2 className="text-center">Каталог</h2>
      {search}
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
            <li key={category.id ?? 'all'} className="nav-item">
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
        {state.items === null && state.error ? (
          <p className="text-center text-danger">{state.error}</p>
        ) : state.items === null ? (
          <Preloader />
        ) : (
          <div className="row">
            {state.items.map((item) => (
              <ProductCard key={item.id} item={item}>
                <Link
                  to={`/products/${item.id}.html`}
                  className="btn btn-outline-primary"
                >
                  Заказать
                </Link>
              </ProductCard>
            ))}
          </div>
        )}
      </div>
      {state.items !== null && !state.exhausted && (
        <div className="text-center catalog-load-more">
          {state.loadingMore && <Preloader />}
          {state.error !== null && <p className="text-danger">{state.error}</p>}
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={state.loadingMore}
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
