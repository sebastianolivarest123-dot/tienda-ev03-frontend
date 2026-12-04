import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import Header from '../components/common/Header'
import authService from '../services/authService'

vi.mock('../services/authService', () => ({
  default: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
  },
}))

describe('Header Component', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('renderiza enlaces de la tienda pública y botones de cesta/perfil para visitante sin sesión', () => {
    render(
      <Header
        activeView="inicio"
        onNavigate={() => {}}
        cart={[]}
        onOpenCart={() => {}}
        onOpenAuth={() => {}}
      />,
    )

    expect(screen.getByAltText(/Logo de Les fleurs de Nicole/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^inicio$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /inspiración/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /arreglos/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /quiénes somos/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /contáctenos/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /mis boletas/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /^admin$/i })).toBeNull()
  })

  it('muestra el badge con la cantidad de productos si la cesta contiene elementos', () => {
    const cart = [
      { id: '1', quantity: 2 },
      { id: '2', quantity: 3 },
    ]

    render(<Header cart={cart} onOpenCart={() => {}} onOpenAuth={() => {}} />)

    const badge = screen.getByTestId('cart-badge')
    expect(badge).toBeInTheDocument()
    expect(badge).toHaveTextContent('5')
  })

  it('en rol VENDEDOR oculta todos los enlaces de tienda, carrito y admin, mostrando solo Productos, Órdenes y Cerrar sesión', async () => {
    const vendedor = { id: 2, nombre: 'Sebastián', email: 'vendedor@duocuc.cl', rol: 'VENDEDOR' }
    localStorage.setItem('fleurs_access_token', 'tok-vendedor')
    localStorage.setItem('fleurs_user', JSON.stringify(vendedor))
    authService.getMe.mockResolvedValueOnce(vendedor)

    render(
      <MemoryRouter initialEntries={['/vendedor/productos']}>
        <AuthProvider>
          <Header cart={[{ id: '1', quantity: 3 }]} onOpenCart={() => {}} onOpenAuth={() => {}} />
        </AuthProvider>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(authService.getMe).toHaveBeenCalled()
    })

    // Visibles para VENDEDOR
    expect(screen.getByRole('button', { name: /^productos$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^órdenes$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cerrar sesión/i })).toBeInTheDocument()
    expect(screen.getByTestId('header-user-info')).toHaveTextContent('VENDEDOR')

    // Ocultos estrictamente para VENDEDOR
    expect(screen.queryByRole('button', { name: /^inicio$/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /arreglos/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /inspiración/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /quiénes somos/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /contáctenos/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /mis boletas/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /^admin$/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /ver cesta/i })).toBeNull()
  })

  it('permite cerrar sesión limpiando el estado y localStorage', async () => {
    const cliente = { id: 3, nombre: 'Camila', email: 'cliente@duocuc.cl', rol: 'CLIENTE' }
    localStorage.setItem('fleurs_access_token', 'tok-cliente')
    localStorage.setItem('fleurs_user', JSON.stringify(cliente))
    authService.getMe.mockResolvedValueOnce(cliente)

    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <AuthProvider>
          <Header cart={[]} onOpenCart={() => {}} onOpenAuth={() => {}} />
        </AuthProvider>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /mis boletas/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /cerrar sesión/i }))

    expect(localStorage.getItem('fleurs_access_token')).toBeNull()
    expect(screen.getByRole('button', { name: /perfil de usuario/i })).toBeInTheDocument()
  })
})
