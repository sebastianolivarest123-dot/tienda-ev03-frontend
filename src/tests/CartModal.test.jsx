import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import CartModal from '../components/modals/CartModal'
import boletaService from '../services/boletaService'
import authService from '../services/authService'

vi.mock('../services/boletaService', () => ({
  default: {
    createBoleta: vi.fn(),
  },
}))

vi.mock('../services/authService', () => ({
  default: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
  },
}))

describe('CartModal Component', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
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
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$ 142.000 CLP')
  })

  it('llama a onRemoveItem con el id del producto al hacer clic en "Quitar"', async () => {
    const handleRemove = vi.fn()
    const user = userEvent.setup()
    const items = [{ id: '1', name: "L'Étreinte Douce", price: 45000, img: '/img.jpg', quantity: 1 }]

    render(
      <CartModal
        isOpen={true}
        onClose={() => {}}
        cartItems={items}
        onRemoveItem={handleRemove}
      />,
    )

    await user.click(screen.getByRole('button', { name: /quitar/i }))
    expect(handleRemove).toHaveBeenCalledWith('1')
  })

  it('solicita autenticación abriendo AuthModal cuando un visitante sin sesión pulsa "Ir a pagar"', async () => {
    const handleClose = vi.fn()
    const handleRequireAuth = vi.fn()
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <AuthProvider>
          <CartModal
            isOpen={true}
            onClose={handleClose}
            cartItems={[{ id: '1', name: 'Item', price: 45000, quantity: 1 }]}
            onRequireAuth={handleRequireAuth}
          />
        </AuthProvider>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /ir a pagar/i }))
    expect(handleClose).toHaveBeenCalledTimes(1)
    expect(handleRequireAuth).toHaveBeenCalledWith(
      expect.stringMatching(/debes iniciar sesión/i),
    )
  })

  it('emite una boleta real en POST /api/v1/boletas y vacía el carrito cuando CLIENTE está autenticado', async () => {
    const clienteUser = { id: 3, nombre: 'Camila', email: 'cliente@duocuc.cl', rol: 'CLIENTE' }
    localStorage.setItem('fleurs_access_token', 'valid-token')
    localStorage.setItem('fleurs_user', JSON.stringify(clienteUser))
    authService.getMe.mockResolvedValueOnce(clienteUser)
    boletaService.createBoleta.mockResolvedValueOnce({
      id: 99,
      numeroBoleta: 'BOL-00099',
      total: 90000,
    })

    const handleClearCart = vi.fn()
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <AuthProvider>
          <CartModal
            isOpen={true}
            onClose={() => {}}
            cartItems={[{ id: '1', name: "L'Étreinte Douce", price: 45000, quantity: 2 }]}
            onClearCart={handleClearCart}
          />
        </AuthProvider>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(authService.getMe).toHaveBeenCalled()
    })

    await user.click(screen.getByRole('button', { name: /ir a pagar/i }))

    expect(await screen.findByTestId('checkout-success')).toHaveTextContent('BOL-00099')
    expect(boletaService.createBoleta).toHaveBeenCalledWith([{ productoId: 1, cantidad: 2 }])
    expect(handleClearCart).toHaveBeenCalledTimes(1)
  })
})
