import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import AuthModal from '../components/modals/AuthModal'

describe('AuthModal Component', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {})
  })

  it('no renderiza nada cuando isOpen es false', () => {
    const { container } = render(<AuthModal isOpen={false} onClose={() => {}} />)
    expect(container.firstChild).toBeNull()
  })

  it('renderiza la vista de Login por defecto al abrirse', () => {
    render(<AuthModal isOpen={true} onClose={() => {}} />)

    expect(screen.getByText('Bienvenue')).toBeInTheDocument()
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /ingresar/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /crear cuenta/i })).toBeInTheDocument()
  })

  it('cambia a la vista de registro al hacer clic en "Crear cuenta"', async () => {
    const user = userEvent.setup()
    render(<AuthModal isOpen={true} onClose={() => {}} />)

    const btnCrearCuenta = screen.getByRole('button', { name: /crear cuenta/i })
    await user.click(btnCrearCuenta)

    expect(screen.getByText('Créer un compte')).toBeInTheDocument()
    expect(screen.getByLabelText(/^nombre/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/apellido paterno/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /volver a ingresar/i })).toBeInTheDocument()
  })

  it('muestra mensaje de error cuando se ingresa un correo que no termina en @duocuc.cl', async () => {
    const user = userEvent.setup()
    render(<AuthModal isOpen={true} onClose={() => {}} />)

    const emailInput = screen.getByLabelText(/correo electrónico/i)
    const submitBtn = screen.getByRole('button', { name: /ingresar/i })

    await user.type(emailInput, 'usuario@gmail.com')
    await user.click(submitBtn)

    expect(
      screen.getByText(/debe ser un correo válido terminado en @duocuc\.cl/i),
    ).toBeInTheDocument()
  })

  it('acepta un correo válido @duocuc.cl y ejecuta onClose tras alert exitoso', async () => {
    const handleClose = vi.fn()
    const user = userEvent.setup()

    render(<AuthModal isOpen={true} onClose={handleClose} />)

    const emailInput = screen.getByLabelText(/correo electrónico/i)
    const submitBtn = screen.getByRole('button', { name: /ingresar/i })

    await user.type(emailInput, 'profesor@duocuc.cl')
    await user.click(submitBtn)

    expect(window.alert).toHaveBeenCalledWith('Validación exitosa. Iniciando sesión...')
    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})

