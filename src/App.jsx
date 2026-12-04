import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ProtectedRoute, StoreRoute } from './components/auth/ProtectedRoute'
import Header from './components/common/Header'
import Footer from './components/common/Footer'
import AuthModal from './components/modals/AuthModal'
import CartModal from './components/modals/CartModal'
import HomeView from './views/HomeView'
import CatalogView from './views/CatalogView'
import ProductDetailView from './views/ProductDetailView'
import InspirationView from './views/InspirationView'
import AboutView from './views/AboutView'
import ContactView from './views/ContactView'
import MisBoletasView from './views/MisBoletasView'
import VendorProductsView from './views/vendor/VendorProductsView'
import VendorProductDetailView from './views/vendor/VendorProductDetailView'
import VendorBoletasView from './views/vendor/VendorBoletasView'
import VendorBoletaDetailView from './views/vendor/VendorBoletaDetailView'
import AdminLayout from './views/admin/AdminLayout'
import AdminProductsView from './views/admin/AdminProductsView'
import AdminCategoriesView from './views/admin/AdminCategoriesView'
import AdminUsersView from './views/admin/AdminUsersView'
import AdminBoletasView from './views/admin/AdminBoletasView'
import { addItemToCart, removeItemFromCart } from './utils/cartUtils'

export function AppShell() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('fleurs_basket')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [authInitialMessage, setAuthInitialMessage] = useState('')
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Persistencia de la cesta en localStorage
  useEffect(() => {
    try {
      localStorage.setItem('fleurs_basket', JSON.stringify(cart))
    } catch (err) {
      console.error('Error guardando en localStorage:', err)
    }
  }, [cart])

  const handleAddToCart = (product, quantity = 1) => {
    setCart((prevCart) => addItemToCart(prevCart, product, quantity))
  }

  const handleRemoveFromCart = (productId) => {
    setCart((prevCart) => removeItemFromCart(prevCart, productId))
  }

  const handleClearCart = () => {
    setCart([])
  }

  const accessDeniedMessage = location.state?.accessDeniedMessage

  const dismissAccessBanner = () => {
    navigate(location.pathname, { replace: true, state: {} })
  }

  return (
    <>
      <Header
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => {
          setAuthInitialMessage('')
          setIsAuthOpen(true)
        }}
      />

      {accessDeniedMessage && (
        <div className="container mt-3">
          <div
            className="alert alert-warning alert-dismissible fade show py-2 small mb-0"
            role="alert"
            data-testid="access-denied-banner"
          >
            {accessDeniedMessage}
            <button
              type="button"
              className="btn-close py-2"
              aria-label="Cerrar aviso"
              onClick={dismissAccessBanner}
            ></button>
          </div>
        </div>
      )}

      <Routes>
        {/* Rutas públicas de la tienda (bloqueadas para VENDEDOR -> redirigen a /vendedor/productos) */}
        <Route
          path="/"
          element={
            <StoreRoute>
              <HomeView />
            </StoreRoute>
          }
        />
        <Route
          path="/arreglos"
          element={
            <StoreRoute>
              <CatalogView onAddToCart={handleAddToCart} />
            </StoreRoute>
          }
        />
        <Route
          path="/arreglos/:id"
          element={
            <StoreRoute>
              <ProductDetailView onAddToCart={handleAddToCart} />
            </StoreRoute>
          }
        />
        <Route
          path="/inspiracion"
          element={
            <StoreRoute>
              <InspirationView />
            </StoreRoute>
          }
        />
        <Route
          path="/quienes-somos"
          element={
            <StoreRoute>
              <AboutView />
            </StoreRoute>
          }
        />
        <Route
          path="/contactenos"
          element={
            <StoreRoute>
              <ContactView />
            </StoreRoute>
          }
        />

        {/* Historial de compras de CLIENTE y ADMIN */}
        <Route
          path="/mis-boletas"
          element={
            <ProtectedRoute allowedRoles={['CLIENTE', 'ADMIN']}>
              <MisBoletasView />
            </ProtectedRoute>
          }
        />

        {/* Panel VENDEDOR (solo lectura de productos y órdenes) */}
        <Route
          path="/vendedor"
          element={
            <ProtectedRoute allowedRoles={['VENDEDOR', 'ADMIN']}>
              <Navigate to="/vendedor/productos" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendedor/productos"
          element={
            <ProtectedRoute allowedRoles={['VENDEDOR', 'ADMIN']}>
              <VendorProductsView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendedor/productos/:id"
          element={
            <ProtectedRoute allowedRoles={['VENDEDOR', 'ADMIN']}>
              <VendorProductDetailView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendedor/boletas"
          element={
            <ProtectedRoute allowedRoles={['VENDEDOR', 'ADMIN']}>
              <VendorBoletasView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendedor/boletas/:id"
          element={
            <ProtectedRoute allowedRoles={['VENDEDOR', 'ADMIN']}>
              <VendorBoletaDetailView />
            </ProtectedRoute>
          }
        />

        {/* Panel ADMINISTRADOR (CRUD completo) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/productos" replace />} />
          <Route path="productos" element={<AdminProductsView />} />
          <Route path="categorias" element={<AdminCategoriesView />} />
          <Route path="usuarios" element={<AdminUsersView />} />
          <Route path="boletas" element={<AdminBoletasView />} />
        </Route>

        {/* Ruta comodín según rol */}
        <Route
          path="*"
          element={
            <Navigate to={user?.rol === 'VENDEDOR' ? '/vendedor/productos' : '/'} replace />
          }
        />
      </Routes>

      <Footer />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false)
          setAuthInitialMessage('')
        }}
        initialMessage={authInitialMessage}
      />

      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onRequireAuth={(msg) => {
          setAuthInitialMessage(msg)
          setIsAuthOpen(true)
        }}
      />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
