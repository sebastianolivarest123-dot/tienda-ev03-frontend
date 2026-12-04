import ProductCard from '../components/catalog/ProductCard'

function CatalogView({ products = [], onAddToCart }) {
  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <section className="text-center mb-5">
        <span className="badge-subtitle text-uppercase">Notre Collection</span>
        <h1 className="h2 page-title mt-2 mb-3">
          <em>Arreglos Florales</em>
        </h1>
        <p className="block-paragraph mx-auto" style={{ maxWidth: '600px' }}>
          Diseños florales pensados para cada emoción. Selecciona el arreglo que mejor traduzca tus sentimientos.
        </p>
      </section>

      <div className="row g-4" data-testid="products-grid">
        {products.map((product) => (
          <div className="col-12 col-md-6 col-lg-4" key={product.id}>
            <ProductCard product={product} onAddToCart={onAddToCart} />
          </div>
        ))}
      </div>
    </main>
  )
}

export default CatalogView

