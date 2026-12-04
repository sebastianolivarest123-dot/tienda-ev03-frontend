import { useState, useEffect } from 'react'
import boletaService from '../../services/boletaService'
import { extractApiErrorMessage } from '../../services/apiClient'
import { formatCLP } from '../../utils/cartUtils'

function AdminBoletasView() {
  const [boletas, setBoletas] = useState([])
  const [selectedBoleta, setSelectedBoleta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const loadBoletas = async () => {
    setLoading(true)
    try {
      const data = await boletaService.getAllBoletas()
      setBoletas(data)
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'Error al cargar las boletas.'),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    boletaService
      .getAllBoletas()
      .then((data) => {
        if (active) setBoletas(data)
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: 'danger',
            text: extractApiErrorMessage(err, 'Error al cargar las boletas.'),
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

  const handleStatusChange = async (boletaId, nuevoEstado) => {
    setFeedback({ type: '', text: '' })
    try {
      const updated = await boletaService.updateBoletaStatus(boletaId, nuevoEstado)
      setFeedback({
        type: 'success',
        text: `Estado de boleta ${updated.numeroBoleta} actualizado a ${updated.estado}.`,
      })
      if (selectedBoleta?.id === boletaId) {
        setSelectedBoleta(updated)
      }
      await loadBoletas()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'No se pudo actualizar el estado de la boleta.'),
      })
    }
  }

  const handleDelete = async (bol) => {
    if (!window.confirm(`¿Deseas eliminar la boleta ${bol.numeroBoleta}?`)) return
    setFeedback({ type: '', text: '' })
    try {
      await boletaService.deleteBoleta(bol.id)
      setFeedback({ type: 'success', text: `Boleta ${bol.numeroBoleta} eliminada correctamente.` })
      if (selectedBoleta?.id === bol.id) setSelectedBoleta(null)
      await loadBoletas()
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: extractApiErrorMessage(err, 'No fue posible eliminar la boleta.'),
      })
    }
  }

  const formatFecha = (iso) => {
    if (!iso) return '-'
    return new Date(iso).toLocaleString('es-CL', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const getEstadoBadge = (estado) => {
    if (estado === 'PAGADA') return 'bg-success'
    if (estado === 'ANULADA') return 'bg-danger'
    return 'bg-warning text-dark'
  }

  return (
    <div className="custom-modal p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 page-title mb-0">Gestión de Boletas y Órdenes</h2>
        <span className="small text-muted">Total emitidas: {boletas.length}</span>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} py-2 small`} role="alert">
          {feedback.text}
        </div>
      )}

      {selectedBoleta && (
        <div className="border rounded-3 p-3 mb-4 bg-white bg-opacity-50">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <span className="badge-subtitle text-uppercase d-block">
                Detalle Completo DETALLE_BOLETA
              </span>
              <h3 className="h5 page-title mb-0">
                Boleta {selectedBoleta.numeroBoleta} &bull; {selectedBoleta.clienteNombreCompleto}
              </h3>
              <small className="text-muted">{selectedBoleta.clienteEmail}</small>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar detalle"
              onClick={() => setSelectedBoleta(null)}
            ></button>
          </div>

          <div className="table-responsive">
            <table className="table table-sm align-middle mb-2">
              <thead>
                <tr>
                  <th>ID Prod.</th>
                  <th>Arreglo Floral</th>
                  <th className="text-center">Cant.</th>
                  <th className="text-end">Precio Unit.</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {(selectedBoleta.detalles || []).map((det) => (
                  <tr key={det.id || `${det.productoId}-${det.productoNombre}`}>
                    <td>#{det.productoId}</td>
                    <td>{det.productoNombre}</td>
                    <td className="text-center">{det.cantidad}</td>
                    <td className="text-end">{formatCLP(det.precioUnitario)}</td>
                    <td className="text-end fw-semibold">{formatCLP(det.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-end fw-bold arreglo-price">
            Total: {formatCLP(selectedBoleta.total)}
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
                <th>N° Boleta</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {boletas.map((bol) => (
                <tr key={bol.id}>
                  <td className="fw-semibold">{bol.numeroBoleta}</td>
                  <td>{formatFecha(bol.fechaEmision)}</td>
                  <td>
                    <div>{bol.clienteNombreCompleto}</div>
                    <small className="text-muted">{bol.clienteEmail}</small>
                  </td>
                  <td className="fw-bold">{formatCLP(bol.total)}</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <span className={`badge ${getEstadoBadge(bol.estado)}`}>{bol.estado}</span>
                      <select
                        aria-label={`Cambiar estado de ${bol.numeroBoleta}`}
                        className="form-select form-select-sm"
                        style={{ width: '130px' }}
                        value={bol.estado}
                        disabled={bol.estado === 'ANULADA'}
                        onChange={(e) => handleStatusChange(bol.id, e.target.value)}
                      >
                        <option value="PAGADA">PAGADA</option>
                        <option value="PENDIENTE">PENDIENTE</option>
                        <option value="ANULADA">ANULADA</option>
                      </select>
                    </div>
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm custom-btn-outline py-1 px-2"
                        onClick={() =>
                          setSelectedBoleta(selectedBoleta?.id === bol.id ? null : bol)
                        }
                      >
                        {selectedBoleta?.id === bol.id ? 'Ocultar' : 'Detalle'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-1 px-2"
                        onClick={() => handleDelete(bol)}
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

export default AdminBoletasView
