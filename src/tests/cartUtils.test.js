import { describe, it, expect } from 'vitest'
import {
  calculateCartTotal,
  calculateTotalQuantity,
  addItemToCart,
  removeItemFromCart,
  formatCLP,
} from '../utils/cartUtils'

describe('cartUtils - Lógica de negocio de la cesta de compras', () => {
  const dummyProducts = [
    { id: '1', name: "L'Étreinte Douce", price: 45000, img: '/img1.jpg' },
    { id: '2', name: 'Nuit à Paris', price: 52000, img: '/img2.jpg' },
  ]

  it('calcula el total de una cesta vacía como 0', () => {
    expect(calculateCartTotal([])).toBe(0)
    expect(calculateCartTotal(null)).toBe(0)
  })

  it('calcula la cantidad total de artículos correctamente', () => {
    const items = [
      { id: '1', quantity: 2 },
      { id: '2', quantity: 3 },
    ]
    expect(calculateTotalQuantity(items)).toBe(5)
    expect(calculateTotalQuantity([])).toBe(0)
  })

  it('agrega un nuevo producto a una cesta vacía con cantidad 1', () => {
    const result = addItemToCart([], dummyProducts[0])
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      id: '1',
      name: "L'Étreinte Douce",
      price: 45000,
      img: '/img1.jpg',
      quantity: 1,
    })
  })

  it('incrementa la cantidad si el producto ya existe en la cesta', () => {
    const initial = [{ id: '1', name: "L'Étreinte Douce", price: 45000, img: '/img1.jpg', quantity: 1 }]
    const result = addItemToCart(initial, dummyProducts[0])
    expect(result).toHaveLength(1)
    expect(result[0].quantity).toBe(2)
  })

  it('calcula correctamente el monto total a pagar según precios y cantidades', () => {
    const items = [
      { id: '1', price: 45000, quantity: 2 },
      { id: '2', price: 52000, quantity: 1 },
    ]
    // 45000*2 + 52000*1 = 90000 + 52000 = 142000
    expect(calculateCartTotal(items)).toBe(142000)
  })

  it('elimina un elemento de la cesta por su id', () => {
    const items = [
      { id: '1', name: 'Item 1' },
      { id: '2', name: 'Item 2' },
    ]
    const result = removeItemFromCart(items, '1')
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('2')
  })

  it('elimina un elemento de la cesta por índice numérico', () => {
    const items = [
      { id: '1', name: 'Item 1' },
      { id: '2', name: 'Item 2' },
    ]
    const result = removeItemFromCart(items, 0)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('2')
  })

  it('formatea números a formato monetario CLP con separador de miles', () => {
    const formatted = formatCLP(45000)
    expect(formatted).toContain('45')
    expect(formatted).toContain('CLP')
    expect(formatCLP(0)).toContain('0 CLP')
  })
})

