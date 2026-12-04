import { useRef, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'

import Catalog from '../components/Catalog'

function CatalogPage() {
  // The URL query parameter is the single source of truth for the search:
  // deep links, F5 and header searches all arrive here as ?q=…, and the
  // visible field plus the very first grid request follow it.
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = (inputRef.current?.value ?? '').trim()
    // Submitting writes the query back to the URL; the grid refetches on the
    // q change. Submitting nothing (or only spaces) clears the filter, and
    // resubmitting the same query is a deliberate URL no-op — the results
    // it would fetch are the ones already on screen.
    setSearchParams(trimmed === '' ? {} : { q: trimmed })
  }

  return (
    <Catalog
      q={q}
      search={
        <form className="catalog-search-form form-inline" onSubmit={handleSubmit}>
          {/*
            Uncontrolled, keyed on the URL query: typing is a pure DOM draft
            that never refetches, while every URL change — deep link, F5, a
            header search while already here — remounts the field prefilled.
          */}
          <input
            ref={inputRef}
            key={q}
            className="form-control"
            placeholder="Поиск"
            defaultValue={q}
          />
        </form>
      }
    />
  )
}

export default CatalogPage
