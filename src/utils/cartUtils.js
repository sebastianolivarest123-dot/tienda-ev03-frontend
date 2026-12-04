/**
 * Utilidades puras para la lógica de negocio de la cesta de compras.
 */

export function calculateCartTotal(items) {
  if (!Array.isArray(items) || items.length === 0) return 0
  return items.reduce((total, item) => total + (item.price || 0) * (item.quantity || 1), 0)
}

export function calculateTotalQuantity(items) {
  if (!Array.isArray(items) || items.length === 0) return 0
  return items.reduce((total, item) => total + (item.quantity || 0), 0)
}

export function addItemToCart(items, product, quantityToAdd = 1) {
  if (!product || !product.id) return items ? [...items] : []
  const qty = Math.max(1, Number(quantityToAdd) || 1)
  const list = Array.isArray(items) ? [...items] : []
  const existingIndex = list.findIndex((item) => String(item.id) === String(product.id))

  if (existingIndex >= 0) {
    const updated = {
      ...list[existingIndex],
      quantity: (list[existingIndex].quantity || 1) + qty,
    }
    list[existingIndex] = updated
    return list
  }

  return [
    ...list,
    {
      id: String(product.id),
      name: product.name ?? product.nombre ?? '',
      price: Number(product.price ?? product.precio) || 0,
      img: product.img ?? product.imagenUrl ?? '',
      quantity: qty,
    },
  ]
}

export function removeItemFromCart(items, identifier) {
  if (!Array.isArray(items)) return []
  // Si identifier es un número de índice o un id de producto
  return items.filter((item, index) => {
    if (typeof identifier === 'number') {
      return index !== identifier
    }
    return String(item.id) !== String(identifier)
  })
}

export function formatCLP(amount) {
  const safeNumber = Number(amount) || 0
  return `$ ${safeNumber.toLocaleString('es-CL')} CLP`
}
