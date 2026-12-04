import { useState } from 'react'
import { useNavigate, useInRouterContext } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import boletaService from '../../services/boletaService'
import { extractApiErrorMessage } from '../../services/apiClient'
import { calculateCartTotal, formatCLP } from '../../utils/cartUtils'

function CartModal({
  isOpen,
  onClose,
  cartItems = [],
  onRemoveItem,
  onClearCart,
  onRequireAuth,
  onCheckout,
}) {
  const { user, isAuthenticated } = useAuth()
  const inRouter = useInRouterContext()
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const navigate = inRouter ? useNavigate() : null

  const [submitting, setSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [confirmedBoleta, setConfirmedBoleta] = useState(null)

  if (!isOpen) return null

  const totalPagar = calculateCartTotal(cartItems)

  const handleClose = () => {
    setCheckoutError('')
    setConfirmedBoleta(null)
    onClose()
  }

  const handleCheckoutClick = async () => {
    setCheckoutError('')

    if (onCheckout) {
      onCheckout()
      return
    }

    if (cartItems.length === 0) {
      setCheckoutError('Tu cesta está vacía. Añade un arreglo floral primero.')
      return
    }

    if (!isAuthenticated || !user) {
      handleClose()
      if (onRequireAuth) {
        onRequireAuth('Debes iniciar sesión o crear una cuenta para finalizar tu compra.')
      }
      return
    }

    if (user.rol === 'VENDEDOR') {
      setCheckoutError('El rol Vendedor no tiene permisos para emitir compras.')
      return
    }

    setSubmitting(true)
    try {
      const itemsPayload = cartItems.map((item) => ({
        productoId: Number(item.id),
        cantidad: Number(item.quantity) || 1,
      }))
      const boletaCreada = await boletaService.createBoleta(itemsPayload)
      setConfirmedBoleta(boletaCreada)
      if (onClearCart) {
        onClearCart()
      }
    } catch (err) {
      setCheckoutError(
        extractApiErrorMessage(err, 'No fue posible procesar la compra. Verifica el stock disponible.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content custom-modal">
          <div className="modal-header border-0 pb-0">
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={handleClose}
            ></button>
          </div>

          <div className="modal-body px-4 pb-4">
            <h2 className="text-center page-title mb-4">
              <em>Votre Panier</em>
            </h2>

            {checkoutError && (
              <div className="alert alert-danger py-2 small mb-3" role="alert">
                {checkoutError}
              </div>
            )}

            {confirmedBoleta ? (
              <div className="text-center py-3" data-testid="checkout-success">
                <div className="alert alert-success py-3 mb-4" role="alert">
                  <p className="fw-bold mb-1">¡Merci! Tu compra ha sido confirmada.</p>
                  <p className="mb-1">
                    Boleta N° <strong>{confirmedBoleta.numeroBoleta}</strong>
                  </p>
                  <p className="mb-0 small">Total pagado: {formatCLP(confirmedBoleta.total)}</p>
                </div>

                <div className="d-grid gap-2">
                  {navigate && (
                    <button
                      type="button"
                      className="btn btn-primary custom-btn"
                      onClick={() => {
                        handleClose()
                        navigate('/mis-boletas')
                      }}
                    >
                      Ver mis boletas
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn custom-btn-outline"
                    onClick={handleClose}
                  >
                    Seguir explorando
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div id="cart-items-container" className="mb-4">
                  {cartItems.length === 0 ? (
                    <p className="text-center text-muted small my-4">Tu cesta está vacía.</p>
                  ) : (
                    cartItems.map((item) => (
                      <div className="basket-item" key={item.id} data-testid={`cart-item-${item.id}`}>
                        <img src={item.img} alt={item.name} className="basket-item-img" />
                        <div className="basket-item-details">
                          <p className="basket-item-title">
                            <em>{item.name}</em> x{item.quantity}
                          </p>
                          <p className="basket-item-price">{formatCLP(item.price)}</p>
                        </div>
                        <button
                          type="button"
                          className="btn-remove-basket"
                          onClick={() => onRemoveItem && onRemoveItem(item.id)}
                          aria-label={`Quitar ${item.name}`}
                        >
                          Quitar
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-top pt-3 d-flex justify-content-between align-items-center mb-4">
                  <span className="h6 mb-0 text-muted">Total</span>
                  <span className="h5 mb-0 arreglo-price" id="cart-total" data-testid="cart-total">
                    {formatCLP(totalPagar)}
                  </span>
                </div>

                <div className="d-grid">
                  <button
                    type="button"
                    className="btn btn-primary custom-btn"
                    id="btn-ir-pagar"
                    disabled={submitting}
                    onClick={handleCheckoutClick}
                  >
                    {submitting ? 'Procesando pago...' : 'Ir a pagar'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartModal
