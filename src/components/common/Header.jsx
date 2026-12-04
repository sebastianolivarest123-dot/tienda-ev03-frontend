import { useState, useEffect } from 'react'
import { calculateTotalQuantity } from '../../utils/cartUtils'

function Header({ activeView, onNavigate, cart, onOpenCart, onOpenAuth }) {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const totalItems = calculateTotalQuantity(cart)

  return (
    <header id="main-header" className={`text-center py-2 sticky-top ${isScrolled ? 'scrolled' : ''}`}>
      <div id="logo-wrapper">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          aria-label="Ir al inicio"
          className="d-inline-block bg-transparent border-0 p-0"
        >
          <img src="/imagenes/logo.png" alt="Logo de Les fleurs de Nicole" id="logo" className="img-fluid" />
        </button>
      </div>

      <div className="container my-2" id="header-nav-row">
        <div className="row align-items-center justify-content-between text-center text-md-start">
          {/* Redes Sociales */}
          <div className="col-12 col-md-3 d-flex justify-content-center justify-content-md-start gap-3 mb-2 mb-md-0">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="icono-social icono-instagram"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="icono-social icono-facebook"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
              </svg>
            </a>
          </div>

          {/* Menú de Navegación */}
          <nav id="menu-navegacion" className="col-12 col-md-6 mb-2 mb-md-0">
            <ul className="nav justify-content-center flex-nowrap gap-3 gap-lg-5 list-unstyled mb-0">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link p-0 ${activeView === 'inspiracion' ? 'active-link' : ''}`}
                  onClick={() => onNavigate('inspiracion')}
                >
                  Inspiración
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link p-0 ${activeView === 'arreglos' ? 'active-link' : ''}`}
                  onClick={() => onNavigate('arreglos')}
                >
                  Arreglos
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link p-0 ${activeView === 'quienes_somos' ? 'active-link' : ''}`}
                  onClick={() => onNavigate('quienes_somos')}
                >
                  Quiénes somos
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link p-0 ${activeView === 'contactenos' ? 'active-link' : ''}`}
                  onClick={() => onNavigate('contactenos')}
                >
                  Contáctenos
                </button>
              </li>
            </ul>
          </nav>

          {/* Cesta y Usuario */}
          <div className="col-12 col-md-3 d-flex justify-content-center justify-content-md-end gap-3">
            <button
              type="button"
              className="icono-social icono-carrito position-relative"
              aria-label="Ver cesta"
              onClick={onOpenCart}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18l-2 13H5L3 6z"></path>
                <path d="M8 6V4a4 4 0 0 1 8 0v2"></path>
              </svg>
              {totalItems > 0 && (
                <span
                  id="cart-badge"
                  data-testid="cart-badge"
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                  style={{ fontSize: '0.65rem', padding: '0.25em 0.45em' }}
                >
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              className="icono-social icono-usuario"
              aria-label="Perfil de usuario"
              onClick={onOpenAuth}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header

