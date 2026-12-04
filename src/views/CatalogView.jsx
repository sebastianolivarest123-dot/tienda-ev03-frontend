import { useState, useEffect } from 'react'
import ProductCard from '../components/catalog/ProductCard'
import productService from '../services/productService'
import categoryService from '../services/categoryService'
import { extractApiErrorMessage } from '../services/apiClient'

function CatalogView({ products: initialProducts, onAddToCart }) {
  const hasPropProducts = Array.isArray(initialProducts)
  const [products, setProducts] = useState(hasPropProducts ? initialProducts : [])
  const [categories, setCategories] = useState([])
  const [selectedCategoryId, setSelectedCategoryId] = useState(null)
  const [loading, setLoading] = useState(!hasPropProducts)
  const [error, setError] = useState('')

  useEffect(() => {
    if (hasPropProducts) return undefined
    let active = true

    categoryService
      .getCategories()
      .then((cats) => {
        if (active) {
          setCategories(cats.filter((c) => c.activo !== false))
        }
      })
      .catch(() => {
        // Las categorías son opcionales para filtrar; si fallan, el catálogo principal maneja el error
      })

    return () => {
      active = false
    }
  }, [hasPropProducts])

  const handleCategoryChange = (catId) => {
    setSelectedCategoryId(catId)
    if (!hasPropProducts) {
      setLoading(true)
      setError('')
    }
  }

  const handleRetry = () => {
    if (hasPropProducts) return
    setLoading(true)
    setError('')
    productService
      .getProducts(selectedCategoryId)
      .then((data) => {
        setProducts(data.filter((item) => item.activo !== false))
      })
      .catch((err) => {
        setError(
          extractApiErrorMessage(
            err,
            'No se pudo cargar el catálogo de arreglos florales en este momento.',
          ),
        )
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    if (hasPropProducts) return undefined
    let active = true

    productService
      .getProducts(selectedCategoryId)
      .then((data) => {
        if (active) {
          setProducts(data.filter((item) => item.activo !== false))
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            extractApiErrorMessage(
              err,
              'No se pudo cargar el catálogo de arreglos florales en este momento.',
            ),
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [selectedCategoryId, hasPropProducts])

  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <section className="text-center mb-4">
        <span className="badge-subtitle text-uppercase">Notre Collection</span>
        <h1 className="h2 page-title mt-2 mb-3">
          <em>Arreglos Florales</em>
        </h1>
        <p className="block-paragraph mx-auto" style={{ maxWidth: '600px' }}>
          Diseños florales pensados para cada emoción. Selecciona el arreglo que mejor traduzca tus sentimientos.
        </p>

        {!hasPropProducts && categories.length > 0 && (
          <div
            className="d-flex flex-wrap justify-content-center gap-2 mt-4"
            role="group"
            aria-label="Filtrar por categoría"
          >
            <button
              type="button"
              className={`btn btn-sm ${selectedCategoryId === null ? 'custom-btn' : 'custom-btn-outline'} px-3 py-2`}
              onClick={() => handleCategoryChange(null)}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`btn btn-sm ${selectedCategoryId === cat.id ? 'custom-btn' : 'custom-btn-outline'} px-3 py-2`}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.nombre}
              </button>
            ))}
          </div>
        )}
      </section>

      {loading ? (
        <div className="text-center py-5" data-testid="catalog-loading">
          <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }}>
            <span className="visually-hidden">Cargando catálogo...</span>
          </div>
          <p className="mt-3 text-muted small">Cargando arreglos florales...</p>
        </div>
      ) : error ? (
        <div className="text-center py-4" data-testid="catalog-error">
          <div className="alert alert-danger d-inline-block px-4 py-3" role="alert">
            <p className="mb-2">{error}</p>
            <button
              type="button"
              className="btn btn-sm custom-btn"
              onClick={handleRetry}
            >
              Reintentar
            </button>
          </div>
        </div>
      ) : products.length === 0 ? (
        <p className="text-center text-muted py-5">
          No se encontraron arreglos disponibles en esta categoría.
        </p>
      ) : (
        <div className="row g-4" data-testid="products-grid">
          {products.map((product) => (
            <div className="col-12 col-md-6 col-lg-4" key={product.id}>
              <ProductCard product={product} onAddToCart={onAddToCart} />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

export default CatalogView
