import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../api'
import { login } from '../auth'
import miLogo from '../assets/logo.png'

const FormularioLogin = ({ onLoginSuccess }) => {
  const navigate = useNavigate()

  const [formulario, setFormulario] = useState({
    email: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [mostrarPassword, setMostrarPassword] = useState(false)

  const [mostrarRecuperacion, setMostrarRecuperacion] =
    useState(false)
  const [emailRecuperacion, setEmailRecuperacion] =
    useState('')
  const [cargandoRecuperacion, setCargandoRecuperacion] =
    useState(false)
  const [mensajeRecuperacion, setMensajeRecuperacion] =
    useState('')
  const [errorRecuperacion, setErrorRecuperacion] =
    useState('')

  const manejarCambio = (evento) => {
    const { name, value } = evento.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }))
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')
    setCargando(true)

    const resultado = await login(
      formulario.email.trim(),
      formulario.password
    )

    if (resultado.success) {
      onLoginSuccess?.(resultado.usuario)
      navigate('/dashboard', { replace: true })
    } else {
      setError(
        resultado.message || 'Error al iniciar sesión'
      )
    }

    setCargando(false)
  }

  const recuperarPassword = async () => {
    const email = emailRecuperacion.trim()

    setMensajeRecuperacion('')
    setErrorRecuperacion('')

    if (!email) {
      setErrorRecuperacion(
        'Ingresa tu correo electrónico'
      )
      return
    }

    setCargandoRecuperacion(true)

    try {
      const respuesta =
        await authAPI.recuperarPassword(email)

      setMensajeRecuperacion(
        respuesta.data.message ||
        'se envio el correo.'
      )
    } catch (error) {
      setErrorRecuperacion(
        error.response?.data?.message ||
        'No se pudo solicitar la recuperación'
      )
    } finally {
      setCargandoRecuperacion(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-form-side">
        <div className="login-header">
          <span className="logo-text">
            <img
              src={miLogo}
              alt="Logo Ferretería"
              style={{
                height: '40px',
                width: 'auto',
                objectFit: 'contain'
              }}
            />
            Ferretería Isabella
          </span>
        </div>

        <div className="login-content">
          <h2>Iniciar sesión</h2>

          {error && (
            <div className="alert alert-danger py-2 small">
              {error}
            </div>
          )}

          <form onSubmit={manejarEnvio}>
            <div className="custom-input-group">
              <label htmlFor="email">Correo</label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="ejemplo@gmail.com"
                value={formulario.email}
                onChange={manejarCambio}
                autoComplete="email"
                required
              />

              <span
                className="input-icon"
                aria-hidden="true"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </span>
            </div>

            <div className="custom-input-group">
              <label htmlFor="password">
                Contraseña
              </label>

              <input
                id="password"
                name="password"
                type={
                  mostrarPassword
                    ? 'text'
                    : 'password'
                }
                placeholder="••••••••"
                value={formulario.password}
                onChange={manejarCambio}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="input-icon border-0 bg-transparent"
                onClick={() =>
                  setMostrarPassword(
                    (visible) => !visible
                  )
                }
                aria-label={
                  mostrarPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  {mostrarPassword ? (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  ) : (
                    <>
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-3.1 4.2" />
                      <path d="M6.6 6.6C3.5 8.6 1 12 1 12s4 8 11 8a10.7 10.7 0 0 0 4.1-.8" />
                    </>
                  )}
                </svg>
              </button>
            </div>

            <div className="text-end mb-3">
              <button
                type="button"
                className="btn btn-link p-0"
                onClick={() => {
                  setMostrarRecuperacion(
                    (visible) => !visible
                  )
                  setMensajeRecuperacion('')
                  setErrorRecuperacion('')
                }}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            {mostrarRecuperacion && (
              <div className="mb-3">
                <input
                  type="email"
                  className="form-control mb-2"
                  placeholder="Ingresa tu correo"
                  value={emailRecuperacion}
                  onChange={(evento) =>
                    setEmailRecuperacion(
                      evento.target.value
                    )
                  }
                  autoComplete="email"
                />

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={recuperarPassword}
                  disabled={cargandoRecuperacion}
                >
                  {cargandoRecuperacion
                    ? 'Enviando...'
                    : 'Enviar enlace'}
                </button>

                {mensajeRecuperacion && (
                  <div className="alert alert-success mt-2">
                    {mensajeRecuperacion}
                  </div>
                )}

                {errorRecuperacion && (
                  <div className="alert alert-danger mt-2">
                    {errorRecuperacion}
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="btn-insidebox"
              disabled={cargando}
            >
              {cargando && (
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                />
              )}

              {cargando
                ? 'Iniciando sesión...'
                : 'Iniciar sesión'}
            </button>
          </form>
        </div>

        <div className="login-footer">
          ¿No tienes cuenta?{' '}
          <Link to="/registro">Regístrate</Link>
        </div>
      </div>

      <div className="login-image-side" />
    </div>
  )
}

export default FormularioLogin