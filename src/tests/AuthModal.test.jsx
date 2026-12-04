import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import AuthModal from '../components/modals/AuthModal'
import authService from '../services/authService'

vi.mock('../services/authService', () => ({
  default: {
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
    getMe: vi.fn(),
  },
}))

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="current-path">{location.pathname}</div>
}

function renderWithAuth(ui, initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <LocationProbe />
        {ui}
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('AuthModal Component', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('no renderiza nada cuando isOpen es false', () => {
    const { container } = render(<AuthModal isOpen={false} onClose={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('renderiza la vista de Login por defecto al abrirse', () => {
    renderWithAuth(<AuthModal isOpen={true} onClose={() => {}} />)

    expect(screen.getByText('Bienvenue')).toBeInTheDocument()
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /ingresar/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /crear cuenta/i })).toBeInTheDocument()
  })

  it('cambia a la vista de registro al hacer clic en "Crear cuenta"', async () => {
    const user = userEvent.setup()
    renderWithAuth(<AuthModal isOpen={true} onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: /crear cuenta/i }))

    expect(screen.getByText('Créer un compte')).toBeInTheDocument()
    expect(screen.getByLabelText(/^nombre/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/apellido paterno/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /volver a ingresar/i })).toBeInTheDocument()
  })

  it('valida correo inválido y contraseña vacía antes de invocar la API', async () => {
    const user = userEvent.setup()
    renderWithAuth(<AuthModal isOpen={true} onClose={() => {}} />)

    await user.type(screen.getByLabelText(/correo electrónico/i), 'correo-invalido')
    await user.click(screen.getByRole('button', { name: /ingresar/i }))

    expect(screen.getByText(/ingresa un correo electrónico válido/i)).toBeInTheDocument()
    expect(screen.getByText(/debes ingresar tu contraseña/i)).toBeInTheDocument()
    expect(authService.login).not.toHaveBeenCalled()
  })

  it('muestra mensaje de error de la API cuando las credenciales son inválidas (401)', async () => {
    authService.login.mockRejectedValueOnce({
      response: {
        status: 401,
        data: { message: 'Credenciales inválidas. Verifica tu correo y contraseña.' },
      },
    })

    const user = userEvent.setup()
    renderWithAuth(<AuthModal isOpen={true} onClose={() => {}} />)

    await user.type(screen.getByLabelText(/correo electrónico/i), 'admin@duocuc.cl')
    await user.type(screen.getByLabelText(/contraseña/i), 'ClaveErronea')
    await user.click(screen.getByRole('button', { name: /ingresar/i }))

    expect(await screen.findByTestId('auth-error')).toHaveTextContent(
      /credenciales inválidas/i,
    )
  })

  it('inicia sesión exitosamente y redirige a /vendedor/productos si el rol es VENDEDOR', async () => {
    const handleClose = vi.fn()
    authService.login.mockResolvedValueOnce({
      accessToken: 'jwt-vend-access',
      refreshToken: 'jwt-vend-refresh',
      usuario: {
        id: 2,
        nombre: 'Sebastián',
        email: 'vendedor@duocuc.cl',
        rol: 'VENDEDOR',
      },
    })

    const user = userEvent.setup()
    renderWithAuth(<AuthModal isOpen={true} onClose={handleClose} />)

    await user.type(screen.getByLabelText(/correo electrónico/i), 'vendedor@duocuc.cl')
    await user.type(screen.getByLabelText(/contraseña/i), 'Vendedor123!')
    await user.click(screen.getByRole('button', { name: /ingresar/i }))

    await waitFor(() => {
      expect(handleClose).toHaveBeenCalledTimes(1)
    })
    expect(screen.getByTestId('current-path')).toHaveTextContent('/vendedor/productos')
    expect(localStorage.getItem('fleurs_access_token')).toBe('jwt-vend-access')
  })

  it('registra una nueva cuenta CLIENTE enviando todos los datos a /auth/register', async () => {
    const handleClose = vi.fn()
    authService.register.mockResolvedValueOnce({
      accessToken: 'jwt-cli-access',
      refreshToken: 'jwt-cli-refresh',
      usuario: {
        id: 10,
        nombre: 'Camila',
        email: 'nueva@duocuc.cl',
        rol: 'CLIENTE',
      },
    })

    const user = userEvent.setup()
    renderWithAuth(<AuthModal isOpen={true} onClose={handleClose} />)

    await user.click(screen.getByRole('button', { name: /crear cuenta/i }))
    await user.type(screen.getByLabelText(/^nombre/i), 'Camila')
    await user.type(screen.getByLabelText(/apellido paterno/i), 'Rojas')
    await user.type(screen.getByLabelText(/apellido materno/i), 'Díaz')
    await user.type(screen.getByLabelText(/correo electrónico/i), 'nueva@duocuc.cl')
    await user.type(screen.getByLabelText(/contraseña/i), 'Cliente123!')
    await user.click(screen.getByRole('button', { name: /^crear$/i }))

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        nombre: 'Camila',
        apellidoPaterno: 'Rojas',
        apellidoMaterno: 'Díaz',
        email: 'nueva@duocuc.cl',
        password: 'Cliente123!',
      })
      expect(handleClose).toHaveBeenCalledTimes(1)
    })
  })
})
