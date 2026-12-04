import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import boletaService from '../../services/boletaService'
import { extractApiErrorMessage } from '../../services/apiClient'
import { formatCLP } from '../../utils/cartUtils'

function VendorBoletaDetailView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [boleta, setBoleta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    boletaService
      .getBoletaById(id)
      .then((data) => {
        if (active) {
          setBoleta(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, 'No se encontró la boleta solicitada.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const formatFecha = (iso) => {
    if (!iso) return '-'
    return new Date(iso).toLocaleString('es-CL', {
      dateStyle: 'long',
      timeStyle: 'short',
    })
  }

  const getEstadoBadge = (estado) => {
    if (estado === 'PAGADA') return 'bg-success'
    if (estado === 'ANULADA') return 'bg-danger'
    return 'bg-warning text-dark'
  }

  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <div className="mb-4">
        <button
          type="button"
          className="btn btn-sm custom-btn-outline px-3 py-2"
          onClick={() => navigate('/vendedor/boletas')}
        >
          &larr; Volver a órdenes
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }}>
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : error || !boleta ? (
        <div className="alert alert-danger" role="alert">
          {error || 'No se pudo cargar el detalle de la boleta.'}
        </div>
      ) : (
        <div className="custom-modal p-4 p-md-5">
          <div className="d-flex flex-wrap justify-content-between align-items-start border-bottom pb-3 mb-4 gap-2">
            <div>
              <span className="badge-subtitle text-uppercase d-block">
                Orden de Compra &bull; Solo Lectura
              </span>
              <h1 className="h3 page-title mb-1">Boleta {boleta.numeroBoleta}</h1>
              <p className="text-muted small mb-0">Emitida el {formatFecha(boleta.fechaEmision)}</p>
            </div>
            <span className={`badge ${getEstadoBadge(boleta.estado)} fs-6`}>{boleta.estado}</span>
          </div>

          <div className="row mb-4">
            <div className="col-12 col-md-6">
              <h2 className="h6 text-uppercase text-muted">Datos del Cliente</h2>
              <p className="mb-1 fw-semibold">{boleta.clienteNombreCompleto}</p>
              <p className="mb-0 small text-muted">{boleta.clienteEmail}</p>
            </div>
          </div>

          <div className="table-responsive mb-4">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>ID Producto</th>
                  <th>Arreglo Floral</th>
                  <th className="text-center">Cantidad</th>
                  <th className="text-end">Precio Unitario</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {(boleta.detalles || []).map((det) => (
                  <tr key={det.id || `${det.productoId}-${det.productoNombre}`}>
                    <td>#{det.productoId}</td>
                    <td className="fw-semibold">{det.productoNombre}</td>
                    <td className="text-center">{det.cantidad}</td>
                    <td className="text-end">{formatCLP(det.precioUnitario)}</td>
                    <td className="text-end fw-bold">{formatCLP(det.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-end border-top pt-3">
            <span className="h4 mb-0 arreglo-price">Total: {formatCLP(boleta.total)}</span>
          </div>
        </div>
      )}
    </main>
  )
}

export default VendorBoletaDetailView
