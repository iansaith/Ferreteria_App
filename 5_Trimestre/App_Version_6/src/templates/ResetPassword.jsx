import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { authAPI } from '../api'

const ResetPassword = () => {
  const { token } = useParams()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] =
    useState('')
  const [mostrarPassword, setMostrarPassword] =
    useState(false)
  const [mostrarConfirmacion, setMostrarConfirmacion] =
    useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const cambiarPassword = async (evento) => {
    evento.preventDefault()

    setMensaje('')
    setError('')

    if (!token) {
      setError('El enlace de recuperación no es válido')
      return
    }

    if (password.length < 6) {
      setError(
        'La contraseña debe tener al menos 6 caracteres'
      )
      return
    }

    if (password !== confirmarPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setCargando(true)

    try {
      const respuesta = await authAPI.resetPassword(
        token,
        password
      )

      setMensaje(
        respuesta.data?.message ||
          'Contraseña actualizada correctamente'
      )

      setPassword('')
      setConfirmarPassword('')

      setTimeout(() => {
        navigate('/', { replace: true })
      }, 2000)
    } catch (errorRespuesta) {
      setError(
        errorRespuesta.response?.data?.message ||
          'Error al actualizar la contraseña'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="container mt-5">
      <div
        className="card p-4 mx-auto"
        style={{ maxWidth: '500px' }}
      >
        <h3>Crear nueva contraseña</h3>

        <p className="text-muted small">
          La contraseña debe tener al menos 6 caracteres.
        </p>

        {mensaje && (
          <div className="alert alert-success">
            {mensaje}
            <div className="small mt-1">
              Serás redirigido al inicio de sesión.
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={cambiarPassword}>
          <div className="mb-3">
            <label
              className="form-label"
              htmlFor="password"
            >
              Nueva contraseña
            </label>

            <div className="input-group">
              <input
                id="password"
                name="password"
                type={
                  mostrarPassword
                    ? 'text'
                    : 'password'
                }
                className="form-control"
                value={password}
                onChange={(evento) =>
                  setPassword(evento.target.value)
                }
                autoComplete="new-password"
                minLength="6"
                required
                disabled={Boolean(mensaje) || cargando}
              />

              <button
                type="button"
                className="btn btn-outline-secondary"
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
                disabled={Boolean(mensaje) || cargando}
              >
                {mostrarPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          <div className="mb-3">
            <label
              className="form-label"
              htmlFor="confirmarPassword"
            >
              Confirmar contraseña
            </label>

            <div className="input-group">
              <input
                id="confirmarPassword"
                name="confirmarPassword"
                type={
                  mostrarConfirmacion
                    ? 'text'
                    : 'password'
                }
                className="form-control"
                value={confirmarPassword}
                onChange={(evento) =>
                  setConfirmarPassword(
                    evento.target.value
                  )
                }
                autoComplete="new-password"
                minLength="6"
                required
                disabled={Boolean(mensaje) || cargando}
              />

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() =>
                  setMostrarConfirmacion(
                    (visible) => !visible
                  )
                }
                aria-label={
                  mostrarConfirmacion
                    ? 'Ocultar confirmación'
                    : 'Mostrar confirmación'
                }
                disabled={Boolean(mensaje) || cargando}
              >
                {mostrarConfirmacion
                  ? 'Ocultar'
                  : 'Mostrar'}
              </button>
            </div>
          </div>

          <button
            className="btn btn-primary w-100"
            type="submit"
            disabled={cargando || Boolean(mensaje)}
          >
            {cargando
              ? 'Actualizando...'
              : 'Cambiar contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ResetPassword