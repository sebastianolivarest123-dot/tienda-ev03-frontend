import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function AuthLoadingView() {
  return (
    <main className="container py-5 text-center flex-grow-1" data-testid="auth-loading">
      <div className="py-5">
        <div className="spinner-border" role="status" style={{ color: 'var(--color-primario)' }}>
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3 text-muted small">Verificando sesión...</p>
      </div>
    </main>
  )
}

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, isLoadingAuth } = useAuth()

  if (isLoadingAuth) {
    return <AuthLoadingView />
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          accessDeniedMessage: 'Debes iniciar sesión para acceder a la sección solicitada.',
        }}
      />
    )
  }

  if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.rol)) {
    if (user.rol === 'VENDEDOR') {
      return <Navigate to="/vendedor/productos" replace />
    }
    return (
      <Navigate
        to="/"
        replace
        state={{
          accessDeniedMessage:
            'Acceso restringido: tu perfil no cuenta con permisos para acceder a esa ruta.',
        }}
      />
    )
  }

  return children
}

export function StoreRoute({ children }) {
  const { user, isLoadingAuth } = useAuth()

  if (isLoadingAuth) {
    return <AuthLoadingView />
  }

  if (user?.rol === 'VENDEDOR') {
    return <Navigate to="/vendedor/productos" replace />
  }

  return children
}

export default ProtectedRoute
