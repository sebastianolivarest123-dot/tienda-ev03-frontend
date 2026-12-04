import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ContactView from '../views/ContactView'

describe('ContactView Component', () => {
  beforeEach(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {})
  })

  it('renderiza correctamente el título y los campos del formulario', () => {
    render(<ContactView />)

    expect(screen.getByText('Contáctenos')).toBeInTheDocument()
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mensaje/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /enviar/i })).toBeInTheDocument()
  })

  it('permite escribir en los campos de correo y mensaje y resetea al enviar', async () => {
    const handleSubmitSuccess = vi.fn()
    const user = userEvent.setup()

    render(<ContactView onSubmitSuccess={handleSubmitSuccess} />)

    const emailInput = screen.getByLabelText(/correo electrónico/i)
    const mensajeInput = screen.getByLabelText(/mensaje/i)
    const submitBtn = screen.getByRole('button', { name: /enviar/i })

    await user.type(emailInput, 'cliente@ejemplo.com')
    await user.type(mensajeInput, 'Hola, me gustaría cotizar un ramo de bodas.')

    expect(emailInput).toHaveValue('cliente@ejemplo.com')
    expect(mensajeInput).toHaveValue('Hola, me gustaría cotizar un ramo de bodas.')

    await user.click(submitBtn)

    expect(window.alert).toHaveBeenCalledWith(
      '¡Merci! Tu mensaje ha sido enviado. Te contactaremos pronto.',
    )
    expect(handleSubmitSuccess).toHaveBeenCalledWith({
      email: 'cliente@ejemplo.com',
      mensaje: 'Hola, me gustaría cotizar un ramo de bodas.',
    })

    // Inputs deben resetearse
    expect(emailInput).toHaveValue('')
    expect(mensajeInput).toHaveValue('')
  })
})

