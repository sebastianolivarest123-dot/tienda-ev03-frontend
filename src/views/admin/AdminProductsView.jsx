import { useState, useEffect } from 'react'
import productService from '../../services/productService'
import categoryService from '../../services/categoryService'
import { extractApiErrorMessage } from '../../services/apiClient'
import { formatCLP } from '../../utils/cartUtils'

const EMPTY_FORM = {
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
  imagenUrl: '/imagenes/Arreglos/arreglo_cat_1.jpg',
  categoriaId: '',
  activo: true,
}

function AdminProductsView() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [detailProduct, setDetailProduct] = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const [prods, cats] = await Promise.all([
        productService.getProducts(),
        categoryService.getCategories(),
      ])
      setProducts(prods)
      setCategories(cats)
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'No se pudieron cargar los productos.'),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([productService.getProducts(), categoryService.getCategories()])
      .then(([prods, cats]) => {
        if (active) {
          setProducts(prods)
          setCategories(cats)
        }
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: 'danger',
            text: extractApiErrorMessage(err, 'No se pudieron cargar los productos.'),
          })
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const openCreate = () => {
    setEditingId(null)
    setFormData({
      ...EMPTY_FORM,
      categoriaId: categories[0]?.id ? String(categories[0].id) : '',
    })
    setFeedback({ type: '', text: '' })
    setShowForm(true)
  }

  const openEdit = (prod) => {
    setEditingId(prod.numericId || Number(prod.id))
    setFormData({
      nombre: prod.nombre,
      descripcion: prod.descripcion,
      precio: String(prod.precio),
      stock: String(prod.stock),
      imagenUrl: prod.imagenUrl,
      categoriaId: prod.categoriaId ? String(prod.categoriaId) : '',
      activo: Boolean(prod.activo),
    })
    setFeedback({ type: '', text: '' })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: '', text: '' })

    const payload = {
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion.trim(),
      precio: Number(formData.precio),
      stock: Number(formData.stock),
      imagenUrl: formData.imagenUrl.trim(),
      categoriaId: Number(formData.categoriaId),
      activo: Boolean(formData.activo),
    }

    try {
      if (editingId) {
        await productService.updateProduct(editingId, payload)
        setFeedback({ type: 'success', text: 'Producto actualizado exitosamente.' })
      } else {
        await productService.createProduct(payload)
        setFeedback({ type: 'success', text: 'Producto creado exitosamente.' })
      }
      setShowForm(false)
      await loadData()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'Error al guardar el producto.'),
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (prod) => {
    if (!window.confirm(`¿Deseas eliminar el producto "${prod.nombre}"?`)) return
    setFeedback({ type: '', text: '' })
    try {
      await productService.deleteProduct(prod.id)
      setFeedback({ type: 'success', text: 'Producto eliminado correctamente.' })
      if (detailProduct?.id === prod.id) setDetailProduct(null)
      await loadData()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'No fue posible eliminar el producto.'),
      })
    }
  }

  return (
    <div className="custom-modal p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h2 className="h4 page-title mb-0">Gestión de Productos</h2>
        <button type="button" className="btn btn-sm custom-btn px-3 py-2" onClick={openCreate}>
          + Nuevo Producto
        </button>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} py-2 small`} role="alert">
          {feedback.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="border rounded-3 p-3 mb-4 bg-white bg-opacity-50">
          <h3 className="h6 page-title mb-3">
            {editingId ? `Editar Producto #${editingId}` : 'Crear Nuevo Producto'}
          </h3>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="prod-nombre" className="form-label small text-muted mb-1">
                Nombre del Arreglo
              </label>
              <input
                id="prod-nombre"
                type="text"
                className="form-control form-control-sm"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="prod-cat" className="form-label small text-muted mb-1">
                Categoría
              </label>
              <select
                id="prod-cat"
                className="form-select form-select-sm"
                value={formData.categoriaId}
                onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label htmlFor="prod-desc" className="form-label small text-muted mb-1">
                Descripción Floral
              </label>
              <textarea
                id="prod-desc"
                rows="2"
                className="form-control form-control-sm"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                required
              ></textarea>
            </div>

            <div className="col-6 col-md-3">
              <label htmlFor="prod-precio" className="form-label small text-muted mb-1">
                Precio (CLP)
              </label>
              <input
                id="prod-precio"
                type="number"
                min="1"
                className="form-control form-control-sm"
                value={formData.precio}
                onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                required
              />
            </div>

            <div className="col-6 col-md-3">
              <label htmlFor="prod-stock" className="form-label small text-muted mb-1">
                Stock
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                className="form-control form-control-sm"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="prod-img" className="form-label small text-muted mb-1">
                URL o Ruta de Imagen
              </label>
              <input
                id="prod-img"
                type="text"
                className="form-control form-control-sm"
                value={formData.imagenUrl}
                onChange={(e) => setFormData({ ...formData, imagenUrl: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-2 d-flex align-items-end">
              <div className="form-check mb-1">
                <input
                  id="prod-activo"
                  type="checkbox"
                  className="form-check-input"
                  checked={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                />
                <label htmlFor="prod-activo" className="form-check-label small">
                  Activo
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              type="button"
              className="btn btn-sm custom-btn-outline px-3"
              onClick={() => setShowForm(false)}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-sm custom-btn px-3"
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      )}

      {detailProduct && (
        <div className="border rounded-3 p-3 mb-4 bg-white bg-opacity-50">
          <div className="d-flex justify-content-between align-items-start">
            <div className="d-flex gap-3 align-items-center">
              <img
                src={detailProduct.img}
                alt={detailProduct.name}
                className="basket-item-img"
              />
              <div>
                <span className="badge-subtitle text-uppercase">{detailProduct.categoriaNombre}</span>
                <h3 className="h6 page-title mb-1">
                  #{detailProduct.id} &bull; {detailProduct.name}
                </h3>
                <p className="small text-muted mb-1">{detailProduct.flowers}</p>
                <span className="fw-bold small me-3">{formatCLP(detailProduct.price)}</span>
                <span className="small text-muted">Stock: {detailProduct.stock} u.</span>
              </div>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar detalle"
              onClick={() => setDetailProduct(null)}
            ></button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }} />
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => (
                <tr key={prod.id}>
                  <td>#{prod.id}</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <img src={prod.img} alt={prod.name} className="basket-item-img" />
                      <span className="fw-semibold">{prod.name}</span>
                    </div>
                  </td>
                  <td>{prod.categoriaNombre || '-'}</td>
                  <td>{formatCLP(prod.price)}</td>
                  <td>
                    <span className={`badge ${prod.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                      {prod.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${prod.activo ? 'bg-secondary' : 'bg-dark'}`}>
                      {prod.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm custom-btn-outline py-1 px-2"
                        onClick={() => setDetailProduct(prod)}
                      >
                        Ver
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm custom-btn-outline py-1 px-2"
                        onClick={() => openEdit(prod)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-1 px-2"
                        onClick={() => handleDelete(prod)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminProductsView
