import Preloader from '../components/Preloader'

function ProductPage() {
  // The product card (image, specs, sizes, quantity) arrives with issue 04.
  // Product photos are not vendored: the image will come from the API later.
  return (
    <section className="catalog-item">
      <Preloader />
    </section>
  )
}

export default ProductPage
