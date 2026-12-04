import { render, screen, act, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import ProductCard from '../components/catalog/ProductCard'

describe('ProductCard Component', () => {
  const dummyProduct = {
    id: '1',
    name: "L'Étreinte Douce",
    flowers: 'Peonías rosadas, ranúnculos, astilbe y follaje de eucalipto cenizo.',
    price: 45000,
    img: '/imagenes/Arreglos/arreglo_cat_1.jpg',
  }

  it('renderiza correctamente el título, descripción floral y precio formateado', () => {
    render(<ProductCard product={dummyProduct} />)

    expect(screen.getByText("L'Étreinte Douce")).toBeInTheDocument()
    expect(
      screen.getByText(/Peonías rosadas, ranúnculos, astilbe/),
    ).toBeInTheDocument()
    expect(screen.getByText(/\$ 45\.000 CLP/)).toBeInTheDocument()

    const img = screen.getByRole('img', { name: "L'Étreinte Douce" })
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', '/imagenes/Arreglos/arreglo_cat_1.jpg')
  })

  it('dispara la función onAddToCart al pulsar el botón "Añadir a la cesta"', async () => {
    const handleAddToCart = vi.fn()
    const user = userEvent.setup()

    render(<ProductCard product={dummyProduct} onAddToCart={handleAddToCart} />)

    const btn = screen.getByRole('button', { name: /añadir a la cesta/i })
    expect(btn).toBeInTheDocument()

    await user.click(btn)

    expect(handleAddToCart).toHaveBeenCalledTimes(1)
    expect(handleAddToCart).toHaveBeenCalledWith(dummyProduct)
  })

  it('muestra feedback temporal "¡Añadido!" tras pulsar el botón', () => {
    vi.useFakeTimers()
    render(<ProductCard product={dummyProduct} />)

    const btn = screen.getByRole('button', { name: /añadir a la cesta/i })
    fireEvent.click(btn)

    expect(screen.getByText('¡Añadido!')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1250)
    })

    expect(screen.getByText('Añadir a la cesta')).toBeInTheDocument()
    vi.useRealTimers()
  })
})
