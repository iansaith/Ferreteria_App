import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registro } from '../auth'
import miLogo from '../assets/logo.png'

const FormularioRegistro = ({ onRegisterSuccess }) => {
  const navigate = useNavigate()

  const [formulario, setFormulario] = useState({
    name: '',
    email: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [cargando, setCargando] = useState(false)
  const [mostrarPassword, setMostrarPassword] =
    useState(false)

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
    setExito('')
    setCargando(true)

    const resultado = await registro({
      name: formulario.name.trim(),
      email: formulario.email.trim(),
      password: formulario.password
    })

    if (resultado.success) {
      onRegisterSuccess?.(resultado.usuario)
      setExito('Usuario registrado exitosamente')

      setTimeout(() => {
        navigate('/dashboard', { replace: true })
      }, 1500)
    } else {
      setError(
        resultado.message || 'Error al registrar usuario'
      )
    }

    setCargando(false)
  }

  return (
    <div className="register-container">
      <div className="register-form-side">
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
          <h2>Crea tu cuenta</h2>

          {error && (
            <div className="alert alert-danger py-2 small">
              {error}
            </div>
          )}

          {exito && (
            <div className="alert alert-success py-2 small">
              {exito}
            </div>
          )}

          <form onSubmit={manejarEnvio}>
            <div className="custom-input-group">
              <label htmlFor="name">
                Nombre completo
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Ej. Juan Pérez"
                value={formulario.name}
                onChange={manejarCambio}
                autoComplete="name"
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
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
            </div>

            <div className="custom-input-group">
              <label htmlFor="email">
                Correo electrónico
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="ejemplo@correo.com"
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
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2-2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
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
                placeholder="Mínimo 6 caracteres"
                value={formulario.password}
                onChange={manejarCambio}
                autoComplete="new-password"
                minLength="6"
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
                {mostrarPassword ? '◉' : '◌'}
              </button>
            </div>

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
                ? 'Registrando...'
                : 'Registrarse'}
            </button>
          </form>

          <div className="login-footer mt-4 text-center">
            ¿Ya tienes cuenta?{' '}
            <Link to="/">Inicia sesión</Link>
          </div>
        </div>
      </div>

      <div className="register-image-side" />
    </div>
  )
}

export default FormularioRegistro