import { useState, useEffect } from 'react'
import categoryService from '../../services/categoryService'
import { extractApiErrorMessage } from '../../services/apiClient'

const EMPTY_CAT = {
  nombre: '',
  descripcion: '',
  activo: true,
}

function AdminCategoriesView() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState(EMPTY_CAT)
  const [saving, setSaving] = useState(false)

  const loadCategories = async () => {
    setLoading(true)
    try {
      const data = await categoryService.getCategories()
      setCategories(data)
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'Error al cargar las categorías.'),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    categoryService
      .getCategories()
      .then((data) => {
        if (active) setCategories(data)
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: 'danger',
            text: extractApiErrorMessage(err, 'Error al cargar las categorías.'),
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
    setFormData(EMPTY_CAT)
    setFeedback({ type: '', text: '' })
    setShowForm(true)
  }

  const openEdit = (cat) => {
    setEditingId(cat.id)
    setFormData({
      nombre: cat.nombre,
      descripcion: cat.descripcion || '',
      activo: Boolean(cat.activo),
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
      activo: Boolean(formData.activo),
    }

    try {
      if (editingId) {
        await categoryService.updateCategory(editingId, payload)
        setFeedback({ type: 'success', text: 'Categoría actualizada exitosamente.' })
      } else {
        await categoryService.createCategory(payload)
        setFeedback({ type: 'success', text: 'Categoría creada exitosamente.' })
      }
      setShowForm(false)
      await loadCategories()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'No fue posible guardar la categoría.'),
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`¿Deseas eliminar la categoría "${cat.nombre}"?`)) return
    setFeedback({ type: '', text: '' })
    try {
      await categoryService.deleteCategory(cat.id)
      setFeedback({ type: 'success', text: 'Categoría eliminada correctamente.' })
      await loadCategories()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'No se pudo eliminar la categoría.'),
      })
    }
  }

  return (
    <div className="custom-modal p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h2 className="h4 page-title mb-0">Gestión de Categorías</h2>
        <button type="button" className="btn btn-sm custom-btn px-3 py-2" onClick={openCreate}>
          + Nueva Categoría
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
            {editingId ? `Editar Categoría #${editingId}` : 'Crear Nueva Categoría'}
          </h3>
          <div className="row g-3">
            <div className="col-12 col-md-5">
              <label htmlFor="cat-nombre" className="form-label small text-muted mb-1">
                Nombre
              </label>
              <input
                id="cat-nombre"
                type="text"
                className="form-control form-control-sm"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-5">
              <label htmlFor="cat-desc" className="form-label small text-muted mb-1">
                Descripción
              </label>
              <input
                id="cat-desc"
                type="text"
                className="form-control form-control-sm"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-2 d-flex align-items-end">
              <div className="form-check mb-1">
                <input
                  id="cat-activo"
                  type="checkbox"
                  className="form-check-input"
                  checked={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                />
                <label htmlFor="cat-activo" className="form-check-label small">
                  Activa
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
            <button type="submit" className="btn btn-sm custom-btn px-3" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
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
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>#{cat.id}</td>
                  <td className="fw-semibold">{cat.nombre}</td>
                  <td className="small text-muted">{cat.descripcion || '-'}</td>
                  <td>
                    <span className={`badge ${cat.activo ? 'bg-secondary' : 'bg-dark'}`}>
                      {cat.activo ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm custom-btn-outline py-1 px-2"
                        onClick={() => openEdit(cat)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-1 px-2"
                        onClick={() => handleDelete(cat)}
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

export default AdminCategoriesView
