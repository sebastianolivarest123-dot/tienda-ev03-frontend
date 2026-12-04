import { useState } from 'react'

function ContactView({ onSubmitSuccess }) {
  const [email, setEmail] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    alert('¡Merci! Tu mensaje ha sido enviado. Te contactaremos pronto.')
    if (onSubmitSuccess) {
      onSubmitSuccess({ email, mensaje })
    }
    setEmail('')
    setMensaje('')
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 4000)
  }

  return (
    <main id="contenido-restante" className="container py-5 text-center flex-grow-1">
      <span className="badge-subtitle text-uppercase">Écrivez-nous</span>
      <h1 className="h2 mt-2 mb-4 page-title">Contáctenos</h1>

      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          {submitted && (
            <div className="alert alert-success py-2 mb-3" role="alert">
              ¡Mensaje enviado con éxito! Te contactaremos a la brevedad.
            </div>
          )}

          <form id="contacto-form" className="text-start" onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="contacto-email" className="form-label text-muted small mb-0">
                Correo Electrónico
              </label>
              <input
                type="email"
                className="form-control custom-input"
                id="contacto-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="tu@correo.com"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="contacto-mensaje" className="form-label text-muted small mb-0">
                Mensaje
              </label>
              <textarea
                className="form-control custom-input"
                id="contacto-mensaje"
                rows="4"
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                required
                placeholder="¿En qué podemos ayudarte?"
              ></textarea>
            </div>
            <div className="d-grid mt-4">
              <button type="submit" className="btn btn-primary custom-btn">
                Enviar
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}

export default ContactView

