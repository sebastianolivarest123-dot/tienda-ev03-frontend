import { useState } from 'react'
import { isValidDuocEmail } from '../../utils/validation'

function AuthModal({ isOpen, onClose }) {
  const [viewMode, setViewMode] = useState('login') // 'login' | 'register'

  // Estado formulario Login
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginEmailInvalid, setLoginEmailInvalid] = useState(false)

  // Estado formulario Registro
  const [regNombre, setRegNombre] = useState('')
  const [regApPaterno, setRegApPaterno] = useState('')
  const [regApMaterno, setRegApMaterno] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regEmailInvalid, setRegEmailInvalid] = useState(false)

  if (!isOpen) return null

  const handleLoginSubmit = (e) => {
    e.preventDefault()
    if (!isValidDuocEmail(loginEmail)) {
      setLoginEmailInvalid(true)
    } else {
      setLoginEmailInvalid(false)
      alert('Validación exitosa. Iniciando sesión...')
      onClose()
    }
  }

  const handleRegisterSubmit = (e) => {
    e.preventDefault()
    if (!isValidDuocEmail(regEmail)) {
      setRegEmailInvalid(true)
    } else {
      setRegEmailInvalid(false)
      alert('La creación de cuentas estará habilitada próximamente.')
    }
  }

  const handleClose = () => {
    setLoginEmailInvalid(false)
    setRegEmailInvalid(false)
    onClose()
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content custom-modal">
          <div className="modal-header border-0 pb-0">
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={handleClose}
            ></button>
          </div>

          <div className="modal-body px-4 pb-4">
            {viewMode === 'login' ? (
              <div id="login-view">
                <h2 className="text-center page-title mb-4">
                  <em>Bienvenue</em>
                </h2>
                <form id="login-form" onSubmit={handleLoginSubmit} noValidate>
                  <div className="mb-3 text-start">
                    <label htmlFor="login-email" className="form-label text-muted small mb-0">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      className={`form-control custom-input ${loginEmailInvalid ? 'is-invalid' : ''}`}
                      id="login-email"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value)
                        if (loginEmailInvalid) setLoginEmailInvalid(false)
                      }}
                      placeholder="ejemplo@duocuc.cl"
                      required
                    />
                    {loginEmailInvalid && (
                      <div className="invalid-feedback d-block">
                        Debe ser un correo válido terminado en @duocuc.cl
                      </div>
                    )}
                  </div>

                  <div className="mb-4 text-start">
                    <label htmlFor="login-password" className="form-label text-muted small mb-0">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      className="form-control custom-input"
                      id="login-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className="d-grid gap-3">
                    <button type="submit" className="btn btn-primary custom-btn">
                      Ingresar
                    </button>
                    <button
                      type="button"
                      className="btn custom-btn-outline"
                      id="btn-show-register"
                      onClick={() => {
                        setViewMode('register')
                        setLoginEmailInvalid(false)
                      }}
                    >
                      Crear cuenta
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div id="register-view">
                <h2 className="text-center page-title mb-4">
                  <em>Créer un compte</em>
                </h2>
                <form id="register-form" onSubmit={handleRegisterSubmit} noValidate>
                  <div className="mb-3 text-start">
                    <label htmlFor="reg-nombre" className="form-label text-muted small mb-0">
                      Nombre
                    </label>
                    <input
                      type="text"
                      className="form-control custom-input"
                      id="reg-nombre"
                      value={regNombre}
                      onChange={(e) => setRegNombre(e.target.value)}
                      required
                    />
                  </div>

                  <div className="row text-start">
                    <div className="col-6 mb-3">
                      <label htmlFor="reg-ap-paterno" className="form-label text-muted small mb-0">
                        Apellido Paterno
                      </label>
                      <input
                        type="text"
                        className="form-control custom-input"
                        id="reg-ap-paterno"
                        value={regApPaterno}
                        onChange={(e) => setRegApPaterno(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-6 mb-3">
                      <label htmlFor="reg-ap-materno" className="form-label text-muted small mb-0">
                        Apellido Materno
                      </label>
                      <input
                        type="text"
                        className="form-control custom-input"
                        id="reg-ap-materno"
                        value={regApMaterno}
                        onChange={(e) => setRegApMaterno(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3 text-start">
                    <label htmlFor="reg-email" className="form-label text-muted small mb-0">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      className={`form-control custom-input ${regEmailInvalid ? 'is-invalid' : ''}`}
                      id="reg-email"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value)
                        if (regEmailInvalid) setRegEmailInvalid(false)
                      }}
                      placeholder="ejemplo@duocuc.cl"
                      required
                    />
                    {regEmailInvalid && (
                      <div className="invalid-feedback d-block">
                        Debe ser un correo válido terminado en @duocuc.cl
                      </div>
                    )}
                  </div>

                  <div className="mb-4 text-start">
                    <label htmlFor="reg-password" className="form-label text-muted small mb-0">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      className="form-control custom-input"
                      id="reg-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className="d-grid gap-2">
                    <button type="submit" className="btn btn-primary custom-btn">
                      Crear
                    </button>
                    <button
                      type="button"
                      className="btn btn-link text-muted text-decoration-none small"
                      id="btn-show-login"
                      onClick={() => {
                        setViewMode('login')
                        setRegEmailInvalid(false)
                      }}
                    >
                      Volver a ingresar
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthModal

