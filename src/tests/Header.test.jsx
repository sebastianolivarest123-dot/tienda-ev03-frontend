import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import Header from '../components/common/Header'

describe('Header Component', () => {
  it('renderiza enlaces de navegación y logo', () => {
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
    expect(screen.getByRole('button', { name: /inspiración/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /arreglos/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /quiénes somos/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /contáctenos/i })).toBeInTheDocument()
  })

  it('llama a onNavigate al hacer clic en un enlace de navegación', async () => {
    const handleNavigate = vi.fn()
    const user = userEvent.setup()

    render(
      <Header
        activeView="inicio"
        onNavigate={handleNavigate}
        cart={[]}
        onOpenCart={() => {}}
        onOpenAuth={() => {}}
      />,
    )

    await user.click(screen.getByRole('button', { name: /arreglos/i }))
    expect(handleNavigate).toHaveBeenCalledWith('arreglos')
  })

  it('muestra el badge con la cantidad de productos si la cesta contiene elementos', () => {
    const cart = [
      { id: '1', quantity: 2 },
      { id: '2', quantity: 3 },
    ]

    render(
      <Header
        activeView="inicio"
        onNavigate={() => {}}
        cart={cart}
        onOpenCart={() => {}}
        onOpenAuth={() => {}}
      />,
    )

    const badge = screen.getByTestId('cart-badge')
    expect(badge).toBeInTheDocument()
    expect(badge).toHaveTextContent('5')
  })

  it('no muestra el badge si la cesta está vacía', () => {
    render(
      <Header
        activeView="inicio"
        onNavigate={() => {}}
        cart={[]}
        onOpenCart={() => {}}
        onOpenAuth={() => {}}
      />,
    )

    expect(screen.queryByTestId('cart-badge')).toBeNull()
  })

  it('llama a onOpenCart y onOpenAuth al pulsar sus respectivos botones', async () => {
    const handleOpenCart = vi.fn()
    const handleOpenAuth = vi.fn()
    const user = userEvent.setup()

    render(
      <Header
        activeView="inicio"
        onNavigate={() => {}}
        cart={[]}
        onOpenCart={handleOpenCart}
        onOpenAuth={handleOpenAuth}
      />,
    )

    await user.click(screen.getByRole('button', { name: /ver cesta/i }))
    expect(handleOpenCart).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /perfil de usuario/i }))
    expect(handleOpenAuth).toHaveBeenCalledTimes(1)
  })
})

