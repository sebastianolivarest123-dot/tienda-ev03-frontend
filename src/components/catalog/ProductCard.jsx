import { useState } from 'react'
import { Link, useInRouterContext } from 'react-router-dom'
import { formatCLP } from '../../utils/cartUtils'

function ProductCard({ product, onAddToCart }) {
  const [isAdded, setIsAdded] = useState(false)
  const inRouter = useInRouterContext()

  const name = product.name ?? product.nombre ?? ''
  const flowers = product.flowers ?? product.descripcion ?? ''
  const price = product.price ?? product.precio ?? 0
  const img = product.img ?? product.imagenUrl ?? ''
  const outOfStock = product.stock !== undefined && Number(product.stock) <= 0

  const handleAdd = () => {
    if (outOfStock) return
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
        {inRouter ? (
          <Link to={`/arreglos/${product.id}`} className="d-block text-decoration-none">
            <img
              src={img}
              alt={name}
              className="img-fluid arreglo-img"
              loading="lazy"
            />
          </Link>
        ) : (
          <img
            src={img}
            alt={name}
            className="img-fluid arreglo-img"
            loading="lazy"
          />
        )}
      </div>
      <div className="card-body p-0 d-flex flex-column align-items-center">
        {product.categoriaNombre && (
          <span className="badge-subtitle text-uppercase mb-1">{product.categoriaNombre}</span>
        )}
        <h3 className="h5 arreglo-title mb-1">
          {inRouter ? (
            <Link
              to={`/arreglos/${product.id}`}
              className="text-decoration-none"
              style={{ color: 'inherit' }}
            >
              <em>{name}</em>
            </Link>
          ) : (
            <em>{name}</em>
          )}
        </h3>
        <p className="arreglo-flowers mb-2">{flowers}</p>
        <p className="arreglo-price mb-0">{formatCLP(price)}</p>
        <button
          type="button"
          className={`btn-add-basket mt-auto ${isAdded ? 'btn-added' : ''}`}
          onClick={handleAdd}
          disabled={outOfStock}
          data-id={product.id}
          data-name={name}
          data-price={price}
        >
          {outOfStock ? 'Agotado' : isAdded ? '¡Añadido!' : 'Añadir a la cesta'}
        </button>
      </div>
    </div>
  )
}

export default ProductCard
