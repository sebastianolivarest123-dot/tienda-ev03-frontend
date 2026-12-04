import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import productService from '../services/productService'
import { extractApiErrorMessage } from '../services/apiClient'
import { formatCLP } from '../utils/cartUtils'

function ProductDetailView({ onAddToCart }) {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    productService
      .getProductById(id)
      .then((data) => {
        if (active) {
          setProduct(data)
          setQuantity(1)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, 'No se encontró el arreglo floral solicitado.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const handleAdd = () => {
    if (!product || product.stock <= 0) return
    if (onAddToCart) {
      onAddToCart(product, quantity)
    }
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 1500)
  }

  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <div className="mb-4">
        <button
          type="button"
          className="btn btn-sm custom-btn-outline px-3 py-2"
          onClick={() => navigate('/arreglos')}
        >
          &larr; Volver al catálogo
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }}>
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : error || !product ? (
        <div className="alert alert-danger text-center py-4" role="alert">
          {error || 'Producto no disponible.'}
        </div>
      ) : (
        <div className="row g-5 align-items-center">
          <div className="col-12 col-md-6 text-center">
            <div className="inspo-card-img shadow-sm">
              <img
                src={product.img}
                alt={product.name}
                className="img-fluid rounded-4 inspo-img"
              />
            </div>
          </div>

          <div className="col-12 col-md-6">
            {product.categoriaNombre && (
              <span className="badge-subtitle text-uppercase d-block mb-2">
                {product.categoriaNombre}
              </span>
            )}
            <h1 className="h2 page-title mb-3">
              <em>{product.name}</em>
            </h1>
            <p className="block-paragraph mb-4">{product.flowers}</p>

            <p className="h4 arreglo-price mb-3">{formatCLP(product.price)}</p>

            <div className="mb-4">
              {product.stock > 0 ? (
                <span className="badge bg-success">
                  Stock disponible: {product.stock} unidades
                </span>
              ) : (
                <span className="badge bg-danger">Agotado temporalmente</span>
              )}
            </div>

            {product.stock > 0 && (
              <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="detail-qty" className="small text-muted mb-0">
                    Cantidad:
                  </label>
                  <input
                    id="detail-qty"
                    type="number"
                    min="1"
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => {
                      const val = Math.min(
                        product.stock,
                        Math.max(1, Number(e.target.value) || 1),
                      )
                      setQuantity(val)
                    }}
                    className="form-control form-control-sm text-center"
                    style={{ width: '75px' }}
                  />
                </div>

                <button
                  type="button"
                  className={`btn ${addedFeedback ? 'btn-success' : 'custom-btn'} px-4 py-2`}
                  onClick={handleAdd}
                >
                  {addedFeedback ? '¡Añadido a la cesta!' : 'Añadir a la cesta'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export default ProductDetailView
