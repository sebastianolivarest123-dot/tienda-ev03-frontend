import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import boletaService from '../services/boletaService'
import { extractApiErrorMessage } from '../services/apiClient'
import { formatCLP } from '../utils/cartUtils'

function MisBoletasView() {
  const navigate = useNavigate()
  const [boletas, setBoletas] = useState([])
  const [selectedBoleta, setSelectedBoleta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    boletaService
      .getMyBoletas()
      .then((data) => {
        if (active) {
          setBoletas(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, 'No se pudo obtener tu historial de compras.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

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
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <section className="text-center mb-5">
        <span className="badge-subtitle text-uppercase">Mes Commandes</span>
        <h1 className="h2 page-title mt-2 mb-2">
          <em>Mis Boletas</em>
        </h1>
        <p className="block-paragraph mx-auto" style={{ maxWidth: '600px' }}>
          Revisa el historial y detalle de todos los arreglos florales que has adquirido en nuestra boutique.
        </p>
      </section>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }}>
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      ) : boletas.length === 0 ? (
        <div className="custom-modal p-5 text-center mx-auto" style={{ maxWidth: '580px' }}>
          <p className="mb-4 text-muted">Aún no registras compras realizadas con tu cuenta.</p>
          <button
            type="button"
            className="btn custom-btn px-4 py-2"
            onClick={() => navigate('/arreglos')}
          >
            Explorar Arreglos Florales
          </button>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12">
            <div className="custom-modal p-4">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>N° Boleta</th>
                      <th>Fecha Emisión</th>
                      <th>Estado</th>
                      <th>Total</th>
                      <th className="text-end">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boletas.map((bol) => (
                      <tr key={bol.id}>
                        <td className="fw-semibold">{bol.numeroBoleta}</td>
                        <td>{formatFecha(bol.fechaEmision)}</td>
                        <td>
                          <span className={`badge ${getEstadoBadge(bol.estado)}`}>
                            {bol.estado}
                          </span>
                        </td>
                        <td className="fw-bold">{formatCLP(bol.total)}</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm custom-btn-outline py-1 px-3"
                            onClick={() =>
                              setSelectedBoleta(selectedBoleta?.id === bol.id ? null : bol)
                            }
                          >
                            {selectedBoleta?.id === bol.id ? 'Ocultar detalle' : 'Ver detalle'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {selectedBoleta && (
            <div className="col-12">
              <div className="custom-modal p-4" data-testid="boleta-detail-card">
                <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-3 mb-3">
                  <div>
                    <span className="badge-subtitle text-uppercase d-block">Detalle de Compra</span>
                    <h2 className="h5 page-title mb-0">
                      Boleta {selectedBoleta.numeroBoleta}
                    </h2>
                  </div>
                  <span className={`badge ${getEstadoBadge(selectedBoleta.estado)}`}>
                    {selectedBoleta.estado}
                  </span>
                </div>

                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-3">
                    <thead>
                      <tr>
                        <th>Arreglo Floral</th>
                        <th className="text-center">Cantidad</th>
                        <th className="text-end">Precio Unitario</th>
                        <th className="text-end">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedBoleta.detalles || []).map((det) => (
                        <tr key={det.id || `${det.productoId}-${det.productoNombre}`}>
                          <td>{det.productoNombre}</td>
                          <td className="text-center">{det.cantidad}</td>
                          <td className="text-end">{formatCLP(det.precioUnitario)}</td>
                          <td className="text-end fw-semibold">{formatCLP(det.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="d-flex justify-content-end border-top pt-3">
                  <span className="h5 mb-0 arreglo-price">
                    Total Pagado: {formatCLP(selectedBoleta.total)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  )
}

export default MisBoletasView
