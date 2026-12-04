import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import productService from '../../services/productService'
import { extractApiErrorMessage } from '../../services/apiClient'
import { formatCLP } from '../../utils/cartUtils'

function VendorProductDetailView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    productService
      .getProductById(id)
      .then((data) => {
        if (active) {
          setProduct(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, 'Producto no encontrado.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <div className="mb-4">
        <button
          type="button"
          className="btn btn-sm custom-btn-outline px-3 py-2"
          onClick={() => navigate('/vendedor/productos')}
        >
          &larr; Volver a productos
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }}>
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : error || !product ? (
        <div className="alert alert-danger" role="alert">
          {error || 'No se pudo cargar la ficha del producto.'}
        </div>
      ) : (
        <div className="custom-modal p-4 p-md-5">
          <div className="row g-4 align-items-center">
            <div className="col-12 col-md-5 text-center">
              <div className="inspo-card-img shadow-sm">
                <img
                  src={product.img}
                  alt={product.name}
                  className="img-fluid rounded-4 inspo-img"
                />
              </div>
            </div>
            <div className="col-12 col-md-7">
              <span className="badge-subtitle text-uppercase d-block mb-1">
                Ficha Técnica &bull; ID #{product.id}
              </span>
              <h1 className="h3 page-title mb-3">
                <em>{product.name}</em>
              </h1>
              <p className="block-paragraph mb-3">{product.flowers}</p>

              <dl className="row mb-0">
                <dt className="col-sm-4 text-muted">Categoría:</dt>
                <dd className="col-sm-8">{product.categoriaNombre || '-'}</dd>

                <dt className="col-sm-4 text-muted">Precio de Venta:</dt>
                <dd className="col-sm-8 fw-bold arreglo-price">{formatCLP(product.price)}</dd>

                <dt className="col-sm-4 text-muted">Stock Actual:</dt>
                <dd className="col-sm-8">
                  <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                    {product.stock} unidades
                  </span>
                </dd>

                <dt className="col-sm-4 text-muted">Disponibilidad:</dt>
                <dd className="col-sm-8">
                  <span className={`badge ${product.activo ? 'bg-secondary' : 'bg-dark'}`}>
                    {product.activo ? 'Activo en catálogo' : 'Inactivo'}
                  </span>
                </dd>
              </dl>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default VendorProductDetailView
