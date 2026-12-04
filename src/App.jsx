import { useState, useEffect } from 'react'
import Header from './components/common/Header'
import Footer from './components/common/Footer'
import AuthModal from './components/modals/AuthModal'
import CartModal from './components/modals/CartModal'
import HomeView from './views/HomeView'
import CatalogView from './views/CatalogView'
import InspirationView from './views/InspirationView'
import AboutView from './views/AboutView'
import ContactView from './views/ContactView'
import { PRODUCTS } from './data/products'
import { addItemToCart, removeItemFromCart } from './utils/cartUtils'

function App() {
  const [activeView, setActiveView] = useState('inicio')
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('fleurs_basket')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Persistencia de la cesta en localStorage
  useEffect(() => {
    try {
      localStorage.setItem('fleurs_basket', JSON.stringify(cart))
    } catch (err) {
      console.error('Error guardando en localStorage:', err)
    }
  }, [cart])

  const handleAddToCart = (product) => {
    setCart((prevCart) => addItemToCart(prevCart, product))
  }

  const handleRemoveFromCart = (productId) => {
    setCart((prevCart) => removeItemFromCart(prevCart, productId))
  }

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Tu cesta está vacía. Añade un arreglo primero.')
    } else {
      alert('La pasarela de pago estará disponible próximamente.')
    }
  }

  const renderCurrentView = () => {
    switch (activeView) {
      case 'arreglos':
        return <CatalogView products={PRODUCTS} onAddToCart={handleAddToCart} />
      case 'inspiracion':
        return <InspirationView />
      case 'quienes_somos':
        return <AboutView />
      case 'contactenos':
        return <ContactView />
      case 'inicio':
      default:
        return <HomeView onExplore={() => setActiveView('arreglos')} />
    }
  }

  return (
    <>
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {renderCurrentView()}

      <Footer />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCheckout}
      />
    </>
  )
}

export default App
