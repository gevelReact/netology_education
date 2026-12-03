import Preloader from '../components/Preloader'

const CATEGORIES = [
  'Все',
  'Женская обувь',
  'Мужская обувь',
  'Обувь унисекс',
  'Детская обувь',
]

function CatalogPage() {
  return (
    <section className="catalog">
      <h2 className="text-center">Каталог</h2>
      <form
        className="catalog-search-form form-inline"
        onSubmit={(event) => event.preventDefault()}
      >
        <input className="form-control" placeholder="Поиск" />
      </form>
      <ul className="catalog-categories nav justify-content-center">
        {CATEGORIES.map((category, index) => (
          <li key={category} className="nav-item">
            <a
              href="#"
              className={`nav-link${index === 0 ? ' active' : ''}`}
            >
              {category}
            </a>
          </li>
        ))}
      </ul>
      {/* Product cards arrive with the catalog data (issue 03) */}
      <Preloader />
      <div className="text-center">
        <button type="button" className="btn btn-outline-primary">
          Загрузить ещё
        </button>
      </div>
    </section>
  )
}

export default CatalogPage
