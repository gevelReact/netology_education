import { useRef, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'

import Catalog from '../components/Catalog'

function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = (inputRef.current?.value ?? '').trim()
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
