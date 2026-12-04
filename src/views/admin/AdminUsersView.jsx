import { useState, useEffect } from 'react'
import userService from '../../services/userService'
import { extractApiErrorMessage } from '../../services/apiClient'

const EMPTY_USER = {
  nombre: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  email: '',
  password: '',
  rol: 'CLIENTE',
  activo: true,
}

function AdminUsersView() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState(EMPTY_USER)
  const [saving, setSaving] = useState(false)

  const loadUsers = async () => {
    setLoading(true)
    try {
      const data = await userService.getUsers()
      setUsers(data)
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'Error al cargar los usuarios.'),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    userService
      .getUsers()
      .then((data) => {
        if (active) setUsers(data)
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: 'danger',
            text: extractApiErrorMessage(err, 'Error al cargar los usuarios.'),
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
    setFormData(EMPTY_USER)
    setFeedback({ type: '', text: '' })
    setShowForm(true)
  }

  const openEdit = (u) => {
    setEditingId(u.id)
    setFormData({
      nombre: u.nombre,
      apellidoPaterno: u.apellidoPaterno,
      apellidoMaterno: u.apellidoMaterno || '',
      email: u.email,
      password: '',
      rol: u.rol,
      activo: Boolean(u.activo),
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
      apellidoPaterno: formData.apellidoPaterno.trim(),
      apellidoMaterno: formData.apellidoMaterno ? formData.apellidoMaterno.trim() : null,
      email: formData.email.trim(),
      rol: formData.rol,
      activo: Boolean(formData.activo),
    }

    if (formData.password && formData.password.trim().length > 0) {
      payload.password = formData.password
    } else if (!editingId) {
      setFeedback({ type: 'danger', text: 'La contraseña es obligatoria al crear un usuario.' })
      setSaving(false)
      return
    }

    try {
      if (editingId) {
        await userService.updateUser(editingId, payload)
        setFeedback({ type: 'success', text: 'Usuario actualizado exitosamente.' })
      } else {
        await userService.createUser(payload)
        setFeedback({ type: 'success', text: 'Usuario creado exitosamente.' })
      }
      setShowForm(false)
      await loadUsers()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'Error al guardar el usuario.'),
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (u) => {
    if (!window.confirm(`¿Deseas eliminar la cuenta de "${u.email}"?`)) return
    setFeedback({ type: '', text: '' })
    try {
      await userService.deleteUser(u.id)
      setFeedback({ type: 'success', text: 'Usuario eliminado correctamente.' })
      await loadUsers()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'No se pudo eliminar el usuario.'),
      })
    }
  }

  return (
    <div className="custom-modal p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h2 className="h4 page-title mb-0">Gestión de Usuarios</h2>
        <button type="button" className="btn btn-sm custom-btn px-3 py-2" onClick={openCreate}>
          + Nuevo Usuario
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
            {editingId ? `Editar Usuario #${editingId}` : 'Crear Nuevo Usuario'}
          </h3>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label htmlFor="usr-nombre" className="form-label small text-muted mb-1">
                Nombre
              </label>
              <input
                id="usr-nombre"
                type="text"
                className="form-control form-control-sm"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="usr-appat" className="form-label small text-muted mb-1">
                Apellido Paterno
              </label>
              <input
                id="usr-appat"
                type="text"
                className="form-control form-control-sm"
                value={formData.apellidoPaterno}
                onChange={(e) => setFormData({ ...formData, apellidoPaterno: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="usr-apmat" className="form-label small text-muted mb-1">
                Apellido Materno
              </label>
              <input
                id="usr-apmat"
                type="text"
                className="form-control form-control-sm"
                value={formData.apellidoMaterno}
                onChange={(e) => setFormData({ ...formData, apellidoMaterno: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="usr-email" className="form-label small text-muted mb-1">
                Correo Electrónico
              </label>
              <input
                id="usr-email"
                type="email"
                className="form-control form-control-sm"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="usr-pass" className="form-label small text-muted mb-1">
                {editingId ? 'Nueva Contraseña (opcional)' : 'Contraseña (mín. 6)'}
              </label>
              <input
                id="usr-pass"
                type="password"
                className="form-control form-control-sm"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required={!editingId}
              />
            </div>

            <div className="col-6 col-md-2">
              <label htmlFor="usr-rol" className="form-label small text-muted mb-1">
                Rol
              </label>
              <select
                id="usr-rol"
                className="form-select form-select-sm"
                value={formData.rol}
                onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
              >
                <option value="CLIENTE">CLIENTE</option>
                <option value="VENDEDOR">VENDEDOR</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <div className="col-6 col-md-2 d-flex align-items-end">
              <div className="form-check mb-1">
                <input
                  id="usr-activo"
                  type="checkbox"
                  className="form-check-input"
                  checked={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                />
                <label htmlFor="usr-activo" className="form-check-label small">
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
                <th>Nombre Completo</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td className="fw-semibold">
                    {u.nombre} {u.apellidoPaterno} {u.apellidoMaterno || ''}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge bg-dark">{u.rol}</span>
                  </td>
                  <td>
                    <span className={`badge ${u.activo ? 'bg-success' : 'bg-danger'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm custom-btn-outline py-1 px-2"
                        onClick={() => openEdit(u)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-1 px-2"
                        onClick={() => handleDelete(u)}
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

export default AdminUsersView
