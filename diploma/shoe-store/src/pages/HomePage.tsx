import Preloader from '../components/Preloader'
import TopSales from '../components/TopSales'

function HomePage() {
  return (
    <>
      <TopSales />
      <section className="catalog">
        <h2 className="text-center">Каталог</h2>
        <Preloader />
      </section>
    </>
  )
}

export default HomePage
