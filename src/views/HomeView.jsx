import { useEffect, useRef } from 'react'
import { useNavigate, useInRouterContext } from 'react-router-dom'

function HomeView({ onExplore }) {
  const videoRef = useRef(null)
  const inRouter = useInRouterContext()
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const navigate = inRouter ? useNavigate() : null

  useEffect(() => {
    if (videoRef.current && typeof videoRef.current.play === 'function') {
      const playPromise = videoRef.current.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          console.log('Autoplay prevenido por el navegador, ejecutando silenciado:', err)
        })
      }
    }
  }, [])

  const handleExploreClick = () => {
    if (onExplore) {
      onExplore()
    }
    if (navigate) {
      navigate('/arreglos')
    }
  }

  return (
    <main id="inicio" className="container px-3 flex-grow-1">
      <section id="hero-video-section" className="my-4">
        <div className="video-container overflow-hidden rounded-4 shadow-sm position-relative">
          <video
            ref={videoRef}
            id="hero-video"
            className="w-100 h-100 object-fit-cover"
            autoPlay
            loop
            muted
            playsInline
            data-testid="hero-video"
          >
            <source src="/video_inicio.mp4" type="video/mp4" />
            Tu navegador no soporta el formato de video.
          </video>
        </div>
      </section>

      <section className="text-center py-4">
        <h1 className="h2 page-title mb-3">
          <em>L&apos;art de vivre floral</em>
        </h1>
        <p className="block-paragraph mx-auto mb-4" style={{ maxWidth: '640px' }}>
          En Les fleurs de Nicole creamos momentos únicos a través de arreglos de autor. Flores frescas, diseño contemporáneo y atención a cada detalle.
        </p>
        <button
          type="button"
          className="btn btn-primary custom-btn px-4 py-2"
          onClick={handleExploreClick}
        >
          Ver Catálogo de Arreglos
        </button>
      </section>
    </main>
  )
}

export default HomeView
