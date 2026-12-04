import { useState } from 'react'
import { useNavigate, useInRouterContext } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { extractApiErrorMessage } from '../../services/apiClient'
import { isValidEmail } from '../../utils/validation'

function AuthModal({ isOpen, onClose, initialMessage = '', onAuthSuccess }) {
  const { login, register } = useAuth()
  const inRouter = useInRouterContext()
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const navigate = inRouter ? useNavigate() : null

  const [viewMode, setViewMode] = useState('login') // 'login' | 'register'
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  // Estado formulario Login
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginEmailInvalid, setLoginEmailInvalid] = useState(false)
  const [loginPasswordInvalid, setLoginPasswordInvalid] = useState(false)

  // Estado formulario Registro
  const [regNombre, setRegNombre] = useState('')
  const [regApPaterno, setRegApPaterno] = useState('')
  const [regApMaterno, setRegApMaterno] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regEmailInvalid, setRegEmailInvalid] = useState(false)
  const [regFormError, setRegFormError] = useState('')

  if (!isOpen) return null

  const resetMessages = () => {
    setApiError('')
    setLoginEmailInvalid(false)
    setLoginPasswordInvalid(false)
    setRegEmailInvalid(false)
    setRegFormError('')
  }

  const handleClose = () => {
    resetMessages()
    setViewMode('login')
    onClose()
  }

  const redirectByRole = (usuario) => {
    if (onAuthSuccess) {
      onAuthSuccess(usuario)
    }
    if (!navigate || !usuario?.rol) return
    if (usuario.rol === 'ADMIN') {
      navigate('/admin')
    } else if (usuario.rol === 'VENDEDOR') {
      navigate('/vendedor/productos')
    }
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setApiError('')

    const validMail = isValidEmail(loginEmail)
    const validPass = typeof loginPassword === 'string' && loginPassword.trim().length > 0

    setLoginEmailInvalid(!validMail)
    setLoginPasswordInvalid(!validPass)

    if (!validMail || !validPass) {
      return
    }

    setSubmitting(true)
    try {
      const usuario = await login({ email: loginEmail, password: loginPassword })
      setLoginPassword('')
      resetMessages()
      onClose()
      redirectByRole(usuario)
    } catch (err) {
      setApiError(
        extractApiErrorMessage(
          err,
          'Credenciales inválidas. Verifica tu correo electrónico y contraseña.',
        ),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setApiError('')
    setRegFormError('')

    if (!regNombre.trim() || !regApPaterno.trim()) {
      setRegFormError('El nombre y el apellido paterno son obligatorios.')
      return
    }

    if (!isValidEmail(regEmail)) {
      setRegEmailInvalid(true)
      return
    }

    if (!regPassword || regPassword.length < 6) {
      setRegFormError('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setSubmitting(true)
    try {
      const usuario = await register({
        nombre: regNombre,
        apellidoPaterno: regApPaterno,
        apellidoMaterno: regApMaterno,
        email: regEmail,
        password: regPassword,
      })
      setRegNombre('')
      setRegApPaterno('')
      setRegApMaterno('')
      setRegEmail('')
      setRegPassword('')
      resetMessages()
      onClose()
      redirectByRole(usuario)
    } catch (err) {
      setApiError(
        extractApiErrorMessage(err, 'No fue posible registrar la cuenta. Revisa los datos ingresados.'),
      )
    } finally {
      setSubmitting(false)
    }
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
            {initialMessage && !apiError && (
              <div className="alert alert-warning py-2 small mb-3" role="alert">
                {initialMessage}
              </div>
            )}

            {apiError && (
              <div className="alert alert-danger py-2 small mb-3" role="alert" data-testid="auth-error">
                {apiError}
              </div>
            )}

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
                        Ingresa un correo electrónico válido.
                      </div>
                    )}
                  </div>

                  <div className="mb-4 text-start">
                    <label htmlFor="login-password" className="form-label text-muted small mb-0">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      className={`form-control custom-input ${loginPasswordInvalid ? 'is-invalid' : ''}`}
                      id="login-password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value)
                        if (loginPasswordInvalid) setLoginPasswordInvalid(false)
                      }}
                      required
                    />
                    {loginPasswordInvalid && (
                      <div className="invalid-feedback d-block">
                        Debes ingresar tu contraseña.
                      </div>
                    )}
                  </div>

                  <div className="d-grid gap-3">
                    <button
                      type="submit"
                      className="btn btn-primary custom-btn"
                      disabled={submitting}
                    >
                      {submitting ? 'Ingresando...' : 'Ingresar'}
                    </button>
                    <button
                      type="button"
                      className="btn custom-btn-outline"
                      id="btn-show-register"
                      disabled={submitting}
                      onClick={() => {
                        setViewMode('register')
                        resetMessages()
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

                {regFormError && (
                  <div className="alert alert-danger py-2 small mb-3" role="alert">
                    {regFormError}
                  </div>
                )}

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
                        Ingresa un correo electrónico válido.
                      </div>
                    )}
                  </div>

                  <div className="mb-4 text-start">
                    <label htmlFor="reg-password" className="form-label text-muted small mb-0">
                      Contraseña (mín. 6 caracteres)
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
                    <button
                      type="submit"
                      className="btn btn-primary custom-btn"
                      disabled={submitting}
                    >
                      {submitting ? 'Creando cuenta...' : 'Crear'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-link text-muted text-decoration-none small"
                      id="btn-show-login"
                      disabled={submitting}
                      onClick={() => {
                        setViewMode('login')
                        resetMessages()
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
