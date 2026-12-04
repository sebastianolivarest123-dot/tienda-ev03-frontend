import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import CartModal from '../components/modals/CartModal'

describe('CartModal Component', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {})
  })

  it('no renderiza contenido cuando isOpen es false', () => {
    const { container } = render(<CartModal isOpen={false} onClose={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('muestra mensaje de cesta vacía y total en 0 cuando no hay productos', () => {
    render(<CartModal isOpen={true} onClose={() => {}} cartItems={[]} />)

    expect(screen.getByText('Votre Panier')).toBeInTheDocument()
    expect(screen.getByText('Tu cesta está vacía.')).toBeInTheDocument()
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$ 0 CLP')
  })

  it('renderiza la lista de productos, cantidades y el cálculo del total correcto', () => {
    const items = [
      {
        id: '1',
        name: "L'Étreinte Douce",
        price: 45000,
        img: '/imagenes/Arreglos/arreglo_cat_1.jpg',
        quantity: 2,
      },
      {
        id: '2',
        name: 'Nuit à Paris',
        price: 52000,
        img: '/imagenes/Arreglos/arreglo_cat_2.jpg',
        quantity: 1,
      },
    ]

    render(<CartModal isOpen={true} onClose={() => {}} cartItems={items} />)

    expect(screen.getByText(/L'Étreinte Douce/)).toBeInTheDocument()
    expect(screen.getByText(/x2/)).toBeInTheDocument()
    expect(screen.getByText(/Nuit à Paris/)).toBeInTheDocument()
    expect(screen.getByText(/x1/)).toBeInTheDocument()

    // 45000*2 + 52000 = 142.000
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$ 142.000 CLP')
  })

  it('llama a onRemoveItem con el id del producto al hacer clic en "Quitar"', async () => {
    const handleRemove = vi.fn()
    const user = userEvent.setup()
    const items = [
      {
        id: '1',
        name: "L'Étreinte Douce",
        price: 45000,
        img: '/img.jpg',
        quantity: 1,
      },
    ]

    render(
      <CartModal
        isOpen={true}
        onClose={() => {}}
        cartItems={items}
        onRemoveItem={handleRemove}
      />,
    )

    const removeBtn = screen.getByRole('button', { name: /quitar/i })
    await user.click(removeBtn)

    expect(handleRemove).toHaveBeenCalledWith('1')
  })

  it('ejecuta checkout y avisa al pulsar "Ir a pagar"', async () => {
    const handleCheckout = vi.fn()
    const user = userEvent.setup()

    render(
      <CartModal
        isOpen={true}
        onClose={() => {}}
        cartItems={[{ id: '1', name: 'Item', price: 1000, quantity: 1 }]}
        onCheckout={handleCheckout}
      />,
    )

    const payBtn = screen.getByRole('button', { name: /ir a pagar/i })
    await user.click(payBtn)

    expect(handleCheckout).toHaveBeenCalledTimes(1)
  })
})

