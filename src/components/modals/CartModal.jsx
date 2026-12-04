import { calculateCartTotal, formatCLP } from '../../utils/cartUtils'

function CartModal({ isOpen, onClose, cartItems = [], onRemoveItem, onCheckout }) {
  if (!isOpen) return null

  const totalPagar = calculateCartTotal(cartItems)

  const handleCheckoutClick = () => {
    if (onCheckout) {
      onCheckout()
    } else {
      if (cartItems.length === 0) {
        alert('Tu cesta está vacía. Añade un arreglo primero.')
      } else {
        alert('La pasarela de pago estará disponible próximamente.')
      }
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
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content custom-modal">
          <div className="modal-header border-0 pb-0">
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body px-4 pb-4">
            <h2 className="text-center page-title mb-4">
              <em>Votre Panier</em>
            </h2>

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
                      onClick={() => onRemoveItem(item.id)}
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
                onClick={handleCheckoutClick}
              >
                Ir a pagar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartModal

