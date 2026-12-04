import { useState, useEffect } from 'react'
import { useLocation, useNavigate, useInRouterContext } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { calculateTotalQuantity } from '../../utils/cartUtils'

function Header({ activeView, onNavigate, cart = [], onOpenCart, onOpenAuth }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const inRouter = useInRouterContext()
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const location = inRouter ? useLocation() : null
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const navigate = inRouter ? useNavigate() : null

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const totalItems = calculateTotalQuantity(cart)
  const isVendedor = user?.rol === 'VENDEDOR'
  const isAdmin = user?.rol === 'ADMIN'
  const isCliente = user?.rol === 'CLIENTE'
  const currentPath = location?.pathname || ''

  const goTo = (path, legacyKey) => {
    if (onNavigate && legacyKey) {
      onNavigate(legacyKey)
    }
    if (navigate) {
      navigate(path)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isActive = (path, legacyKey) => {
    if (location) {
      if (path === '/') return currentPath === '/'
      return currentPath === path || currentPath.startsWith(`${path}/`)
    }
    return activeView === legacyKey
  }

  const handleLogout = () => {
    logout()
    if (navigate) {
      navigate('/')
    }
  }

  return (
    <header id="main-header" className={`text-center py-2 sticky-top ${isScrolled ? 'scrolled' : ''}`}>
      <div id="logo-wrapper">
        <button
          type="button"
          onClick={() => goTo(isVendedor ? '/vendedor/productos' : '/', 'inicio')}
          aria-label="Ir al inicio"
          className="d-inline-block bg-transparent border-0 p-0"
        >
          <img src="/imagenes/logo.png" alt="Logo de Les fleurs de Nicole" id="logo" className="img-fluid" />
        </button>
      </div>

      <div className="container my-2" id="header-nav-row">
        <div className="row align-items-center justify-content-between text-center text-md-start">
          {/* Columna izquierda: Redes Sociales (ocultas para VENDEDOR según restricción estricta de accesos) */}
          <div className="col-12 col-md-3 d-flex justify-content-center justify-content-md-start gap-3 mb-2 mb-md-0">
            {!isVendedor && (
              <>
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
              </>
            )}
          </div>

          {/* Menú de Navegación Condicional por Rol */}
          <nav id="menu-navegacion" className="col-12 col-md-6 mb-2 mb-md-0">
            {isVendedor ? (
              <ul className="nav justify-content-center flex-wrap gap-3 gap-lg-5 list-unstyled mb-0">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link p-0 ${isActive('/vendedor/productos', 'vendedor_productos') ? 'active-link' : ''}`}
                    onClick={() => goTo('/vendedor/productos')}
                  >
                    Productos
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link p-0 ${isActive('/vendedor/boletas', 'vendedor_boletas') ? 'active-link' : ''}`}
                    onClick={() => goTo('/vendedor/boletas')}
                  >
                    Órdenes
                  </button>
                </li>
              </ul>
            ) : (
              <ul className="nav justify-content-center flex-wrap gap-3 gap-lg-4 list-unstyled mb-0">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link p-0 ${isActive('/', 'inicio') ? 'active-link' : ''}`}
                    onClick={() => goTo('/', 'inicio')}
                  >
                    Inicio
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link p-0 ${isActive('/inspiracion', 'inspiracion') ? 'active-link' : ''}`}
                    onClick={() => goTo('/inspiracion', 'inspiracion')}
                  >
                    Inspiración
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link p-0 ${isActive('/arreglos', 'arreglos') ? 'active-link' : ''}`}
                    onClick={() => goTo('/arreglos', 'arreglos')}
                  >
                    Arreglos
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link p-0 ${isActive('/quienes-somos', 'quienes_somos') ? 'active-link' : ''}`}
                    onClick={() => goTo('/quienes-somos', 'quienes_somos')}
                  >
                    Quiénes somos
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link p-0 ${isActive('/contactenos', 'contactenos') ? 'active-link' : ''}`}
                    onClick={() => goTo('/contactenos', 'contactenos')}
                  >
                    Contáctenos
                  </button>
                </li>
                {(isCliente || isAdmin) && (
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link p-0 ${isActive('/mis-boletas', 'mis_boletas') ? 'active-link' : ''}`}
                      onClick={() => goTo('/mis-boletas', 'mis_boletas')}
                    >
                      Mis Boletas
                    </button>
                  </li>
                )}
                {isAdmin && (
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link p-0 ${isActive('/admin', 'admin') ? 'active-link' : ''}`}
                      onClick={() => goTo('/admin', 'admin')}
                    >
                      Admin
                    </button>
                  </li>
                )}
              </ul>
            )}
          </nav>

          {/* Cesta y Sesión de Usuario */}
          <div className="col-12 col-md-3 d-flex justify-content-center justify-content-md-end align-items-center gap-3">
            {!isVendedor && (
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
            )}

            {isAuthenticated && user ? (
              <div className="d-inline-flex align-items-center gap-2">
                <span className="small text-muted text-nowrap" data-testid="header-user-info">
                  <strong style={{ color: 'var(--color-primario)' }}>{user.nombre}</strong>{' '}
                  <span className="badge bg-secondary" style={{ fontSize: '0.65rem' }}>
                    {user.rol}
                  </span>
                </span>
                <button
                  type="button"
                  className="btn btn-sm custom-btn-outline py-1 px-2"
                  style={{ fontSize: '0.7rem' }}
                  onClick={handleLogout}
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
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
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
