import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import productService from '../../services/productService'
import categoryService from '../../services/categoryService'
import { extractApiErrorMessage } from '../../services/apiClient'
import { formatCLP } from '../../utils/cartUtils'

function VendorProductsView() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    categoryService
      .getCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true

    const catParam = selectedCategoryId ? Number(selectedCategoryId) : null
    productService
      .getProducts(catParam)
      .then((data) => {
        if (active) {
          setProducts(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, 'Error al consultar el inventario de productos.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedCategoryId])

  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <section className="text-center mb-4">
        <span className="badge-subtitle text-uppercase">Panel Vendedor &bull; Solo Lectura</span>
        <h1 className="h2 page-title mt-2 mb-2">
          <em>Inventario de Productos</em>
        </h1>
        <p className="block-paragraph mx-auto" style={{ maxWidth: '600px' }}>
          Consulta de disponibilidad, precios y fichas florales vigentes del catálogo.
        </p>
      </section>

      <div className="custom-modal p-4">
        <div className="row align-items-center justify-content-between mb-3 g-2">
          <div className="col-12 col-md-5">
            <label htmlFor="vendor-cat-filter" className="form-label small text-muted mb-1">
              Filtrar por categoría
            </label>
            <select
              id="vendor-cat-filter"
              className="form-select form-select-sm"
              value={selectedCategoryId}
              onChange={(e) => {
                setLoading(true)
                setError('')
                setSelectedCategoryId(e.target.value)
              }}
            >
              <option value="">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-auto text-md-end">
            <span className="text-muted small">
              Total listados: <strong>{products.length}</strong>
            </span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }}>
              <span className="visually-hidden">Cargando...</span>
            </div>
          </div>
        ) : error ? (
          <div className="alert alert-danger mb-0" role="alert">
            {error}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Arreglo</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th className="text-end">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.id}>
                    <td>#{prod.id}</td>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={prod.img}
                          alt={prod.name}
                          className="basket-item-img"
                        />
                        <div>
                          <div className="fw-semibold">{prod.name}</div>
                          <small className="text-muted">{prod.flowers}</small>
                        </div>
                      </div>
                    </td>
                    <td>{prod.categoriaNombre || '-'}</td>
                    <td className="fw-semibold">{formatCLP(prod.price)}</td>
                    <td>
                      <span className={`badge ${prod.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                        {prod.stock} u.
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${prod.activo ? 'bg-secondary' : 'bg-dark'}`}>
                        {prod.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="text-end">
                      <Link
                        to={`/vendedor/productos/${prod.id}`}
                        className="btn btn-sm custom-btn-outline py-1 px-3"
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}

export default VendorProductsView
