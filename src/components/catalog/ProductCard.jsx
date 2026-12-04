import { useState } from 'react'
import { formatCLP } from '../../utils/cartUtils'

function ProductCard({ product, onAddToCart }) {
  const [isAdded, setIsAdded] = useState(false)

  const handleAdd = () => {
    if (onAddToCart) {
      onAddToCart(product)
    }
    setIsAdded(true)
    setTimeout(() => {
      setIsAdded(false)
    }, 1200)
  }

  return (
    <div className="card arreglo-card h-100 border-0 text-center">
      <div className="arreglo-img-wrapper rounded-4 mb-3">
        <img
          src={product.img}
          alt={product.name}
          className="img-fluid arreglo-img"
          loading="lazy"
        />
      </div>
      <div className="card-body p-0 d-flex flex-column align-items-center">
        <h3 className="h5 arreglo-title mb-1">
          <em>{product.name}</em>
        </h3>
        <p className="arreglo-flowers mb-2">{product.flowers}</p>
        <p className="arreglo-price mb-0">{formatCLP(product.price)}</p>
        <button
          type="button"
          className={`btn-add-basket mt-auto ${isAdded ? 'btn-added' : ''}`}
          onClick={handleAdd}
          data-id={product.id}
          data-name={product.name}
          data-price={product.price}
        >
          {isAdded ? '¡Añadido!' : 'Añadir a la cesta'}
        </button>
      </div>
    </div>
  )
}

export default ProductCard

