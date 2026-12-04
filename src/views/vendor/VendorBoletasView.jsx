import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import boletaService from '../../services/boletaService'
import { extractApiErrorMessage } from '../../services/apiClient'
import { formatCLP } from '../../utils/cartUtils'

function VendorBoletasView() {
  const [boletas, setBoletas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    boletaService
      .getAllBoletas()
      .then((data) => {
        if (active) {
          setBoletas(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, 'Error al cargar el listado de órdenes.'))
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
      <section className="text-center mb-4">
        <span className="badge-subtitle text-uppercase">Panel Vendedor &bull; Solo Lectura</span>
        <h1 className="h2 page-title mt-2 mb-2">
          <em>Órdenes y Boletas Emitidas</em>
        </h1>
        <p className="block-paragraph mx-auto" style={{ maxWidth: '600px' }}>
          Visualización de órdenes registradas en el sistema y su detalle de arreglos solicitados.
        </p>
      </section>

      <div className="custom-modal p-4">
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
        ) : boletas.length === 0 ? (
          <p className="text-center text-muted py-4 mb-0">No existen boletas registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>N° Boleta</th>
                  <th>Fecha Emisión</th>
                  <th>Cliente</th>
                  <th>Estado</th>
                  <th>Total</th>
                  <th className="text-end">Detalle</th>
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
                    <td>
                      <span className={`badge ${getEstadoBadge(bol.estado)}`}>{bol.estado}</span>
                    </td>
                    <td className="fw-bold">{formatCLP(bol.total)}</td>
                    <td className="text-end">
                      <Link
                        to={`/vendedor/boletas/${bol.id}`}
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

export default VendorBoletasView
