import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import { AppShell } from '../App'
import authService from '../services/authService'
import productService from '../services/productService'
import categoryService from '../services/categoryService'
import boletaService from '../services/boletaService'
import userService from '../services/userService'

vi.mock('../services/authService', () => ({
  default: {
    getMe: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
  },
}))

vi.mock('../services/productService', () => ({
  default: {
    getProducts: vi.fn(),
    getProductById: vi.fn(),
    createProduct: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn(),
  },
}))

vi.mock('../services/categoryService', () => ({
  default: {
    getCategories: vi.fn(),
    getCategoryById: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
  },
}))

vi.mock('../services/boletaService', () => ({
  default: {
    getAllBoletas: vi.fn(),
    getMyBoletas: vi.fn(),
    getBoletaById: vi.fn(),
    createBoleta: vi.fn(),
    updateBoletaStatus: vi.fn(),
    deleteBoleta: vi.fn(),
  },
}))

vi.mock('../services/userService', () => ({
  default: {
    getUsers: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
    deleteUser: vi.fn(),
  },
}))

const SAMPLE_PRODUCTS = [
  {
    id: '1',
    numericId: 1,
    name: "L'Étreinte Douce",
    nombre: "L'Étreinte Douce",
    flowers: 'Peonías rosadas y eucalipto.',
    descripcion: 'Peonías rosadas y eucalipto.',
    price: 45000,
    precio: 45000,
    stock: 15,
    activo: true,
    img: '/imagenes/Arreglos/arreglo_cat_1.jpg',
    imagenUrl: '/imagenes/Arreglos/arreglo_cat_1.jpg',
    categoriaId: 1,
    categoriaNombre: 'Románticos y Aniversario',
  },
]

const SAMPLE_CATEGORIES = [
  { id: 1, nombre: 'Románticos y Aniversario', descripcion: 'Amor', activo: true },
  { id: 2, nombre: 'Clásicos y Ceremonia', descripcion: 'Bodas', activo: true },
]

function PathIndicator() {
  const loc = useLocation()
  return <div data-testid="location-pathname">{loc.pathname}</div>
}

function renderAppAt(initialPath) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <PathIndicator />
        <AppShell />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Integración de Rutas, Persistencia de Sesión, Catálogo y Restricciones por Rol', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
    productService.getProducts.mockResolvedValue(SAMPLE_PRODUCTS)
    categoryService.getCategories.mockResolvedValue(SAMPLE_CATEGORIES)
    boletaService.getAllBoletas.mockResolvedValue([])
    boletaService.getMyBoletas.mockResolvedValue([])
    userService.getUsers.mockResolvedValue([])
  })

  it('rehidrata la sesión persistente tras recarga de página validando contra GET /auth/me', async () => {
    const adminProfile = {
      id: 1,
      nombre: 'Nicole',
      email: 'admin@duocuc.cl',
      rol: 'ADMIN',
      activo: true,
    }
    localStorage.setItem('fleurs_access_token', 'persisted-admin-token')
    localStorage.setItem('fleurs_refresh_token', 'persisted-admin-refresh')
    localStorage.setItem('fleurs_user', JSON.stringify(adminProfile))
    authService.getMe.mockResolvedValueOnce(adminProfile)

    renderAppAt('/admin')

    await waitFor(() => {
      expect(authService.getMe).toHaveBeenCalledTimes(1)
      expect(screen.getByTestId('location-pathname')).toHaveTextContent('/admin/productos')
    })

    expect(await screen.findByText('Gestión de Productos')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /\+ nuevo producto/i })).toBeInTheDocument()
  })

  it('carga dinámicamente productos y categorías en /arreglos y permite filtrar por categoría', async () => {
    const user = userEvent.setup()
    renderAppAt('/arreglos')

    expect(await screen.findByText("L'Étreinte Douce")).toBeInTheDocument()
    expect(productService.getProducts).toHaveBeenCalledWith(null)

    const catButton = await screen.findByRole('button', { name: 'Clásicos y Ceremonia' })
    await user.click(catButton)

    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledWith(2)
    })
  })

  it('bloquea a CLIENTE cuando intenta acceder a /admin o /vendedor redirigiéndolo a / con aviso', async () => {
    const clienteProfile = {
      id: 3,
      nombre: 'Camila',
      email: 'cliente@duocuc.cl',
      rol: 'CLIENTE',
      activo: true,
    }
    localStorage.setItem('fleurs_access_token', 'cliente-token')
    localStorage.setItem('fleurs_user', JSON.stringify(clienteProfile))
    authService.getMe.mockResolvedValueOnce(clienteProfile)

    const { unmount } = renderAppAt('/admin/usuarios')

    await waitFor(() => {
      expect(screen.getByTestId('location-pathname').textContent).toBe('/')
    })
    expect(screen.getByTestId('access-denied-banner')).toHaveTextContent(/acceso restringido/i)
    unmount()

    authService.getMe.mockResolvedValueOnce(clienteProfile)
    renderAppAt('/vendedor/productos')
    await waitFor(() => {
      expect(screen.getByTestId('location-pathname').textContent).toBe('/')
    })
    expect(screen.getByTestId('access-denied-banner')).toHaveTextContent(/acceso restringido/i)
  })

  it('redirige automáticamente a VENDEDOR hacia /vendedor/productos si intenta entrar a /, /arreglos o /admin', async () => {
    const vendedorProfile = {
      id: 2,
      nombre: 'Sebastián',
      email: 'vendedor@duocuc.cl',
      rol: 'VENDEDOR',
      activo: true,
    }
    localStorage.setItem('fleurs_access_token', 'vendedor-token')
    localStorage.setItem('fleurs_user', JSON.stringify(vendedorProfile))
    authService.getMe.mockResolvedValue(vendedorProfile)

    const { unmount } = renderAppAt('/arreglos')
    await waitFor(() => {
      expect(screen.getByTestId('location-pathname')).toHaveTextContent('/vendedor/productos')
    })
    expect(await screen.findByText('Inventario de Productos')).toBeInTheDocument()
    // Verifica que VENDEDOR no tiene controles CRUD
    expect(screen.queryByRole('button', { name: /nuevo producto/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /eliminar/i })).toBeNull()
    unmount()

    renderAppAt('/admin/productos')
    await waitFor(() => {
      expect(screen.getByTestId('location-pathname')).toHaveTextContent('/vendedor/productos')
    })
  })
})
