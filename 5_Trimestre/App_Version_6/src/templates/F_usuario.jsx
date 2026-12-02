import { useEffect, useState } from 'react'
import { usuariosAPI } from '../api'

const FORMULARIO_INICIAL = {
  name: '',
  email: '',
  password: '',
  role: 'Encargado del inventario'
}

const FormularioUsuario = ({
  usuario,
  onGuardar,
  onCancelar
}) => {
  const [formulario, setFormulario] =
    useState(FORMULARIO_INICIAL)

  const [confirmarPassword, setConfirmarPassword] =
    useState('')

  const [mostrarPassword, setMostrarPassword] =
    useState(false)

  const [mostrarConfirmacion, setMostrarConfirmacion] =
    useState(false)

  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const esEdicion = Boolean(usuario?.id)

  useEffect(() => {
    if (esEdicion) {
      setFormulario({
        name: usuario.name || usuario.nombre || '',
        email: usuario.email || '',
        password: '',
        role:
          usuario.role || 'Encargado del inventario'
      })
    } else {
      setFormulario({
        ...FORMULARIO_INICIAL
      })
    }

    setConfirmarPassword('')
    setMostrarPassword(false)
    setMostrarConfirmacion(false)
    setError('')
  }, [usuario, esEdicion])

  const actualizarCampo = (campo, valor) => {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor
    }))
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')

    const nombre = formulario.name.trim()
    const email = formulario.email.trim().toLowerCase()
    const password = formulario.password

    if (!nombre || !email) {
      setError('Nombre y email son obligatorios')
      return
    }

    if (!esEdicion && !password) {
      setError('La contraseña es obligatoria')
      return
    }

    if (password && password.length < 6) {
      setError(
        'La contraseña debe tener al menos 6 caracteres'
      )
      return
    }

    if (password && password !== confirmarPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    const datosUsuario = {
      name: nombre,
      email,
      role: formulario.role
    }

    if (password) {
      datosUsuario.password = password
    }

    setCargando(true)

    try {
      if (esEdicion) {
        await usuariosAPI.actualizar(
          usuario.id,
          datosUsuario
        )
      } else {
        await usuariosAPI.crear({
          ...datosUsuario,
          password
        })
      }

      onGuardar()
    } catch (errorRespuesta) {
      if (!errorRespuesta.response) {
        setError('No se pudo conectar con el servidor')
      } else {
        setError(
          errorRespuesta.response.data?.message ||
            'Error al guardar el usuario'
        )
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="card shadow p-4 mb-4">
      <h4 className="mb-4">
        {esEdicion ? 'Editar' : 'Nuevo'} usuario
      </h4>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <form onSubmit={manejarEnvio}>
        <div className="mb-3">
          <label
            className="form-label fw-semibold"
            htmlFor="usuarioNombre"
          >
            Nombre{' '}
            <span className="text-danger">*</span>
          </label>

          <input
            id="usuarioNombre"
            type="text"
            className="form-control"
            value={formulario.name}
            onChange={(evento) =>
              actualizarCampo(
                'name',
                evento.target.value
              )
            }
            placeholder="Ej: Juan Pérez"
            autoComplete="name"
            maxLength="100"
            required
          />
        </div>

        <div className="mb-3">
          <label
            className="form-label fw-semibold"
            htmlFor="usuarioEmail"
          >
            Email{' '}
            <span className="text-danger">*</span>
          </label>

          <input
            id="usuarioEmail"
            type="email"
            className="form-control"
            value={formulario.email}
            onChange={(evento) =>
              actualizarCampo(
                'email',
                evento.target.value
              )
            }
            placeholder="usuario@ferreteria.com"
            autoComplete="email"
            maxLength="150"
            required
          />
        </div>

        <div className="mb-3">
          <label
            className="form-label fw-semibold"
            htmlFor="usuarioPassword"
          >
            Contraseña{' '}
            {esEdicion ? (
              <span className="text-muted fw-normal">
                (opcional)
              </span>
            ) : (
              <span className="text-danger">*</span>
            )}
          </label>

          <div className="input-group">
            <input
              id="usuarioPassword"
              type={
                mostrarPassword
                  ? 'text'
                  : 'password'
              }
              className="form-control"
              value={formulario.password}
              onChange={(evento) =>
                actualizarCampo(
                  'password',
                  evento.target.value
                )
              }
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              minLength="6"
              required={!esEdicion}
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
            >
              {mostrarPassword
                ? 'Ocultar'
                : 'Mostrar'}
            </button>
          </div>
        </div>

        <div className="mb-3">
          <label
            className="form-label fw-semibold"
            htmlFor="usuarioConfirmarPassword"
          >
            Confirmar contraseña
          </label>

          <div className="input-group">
            <input
              id="usuarioConfirmarPassword"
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
              placeholder="Repite la contraseña"
              autoComplete="new-password"
              minLength="6"
              required={
                !esEdicion &&
                Boolean(formulario.password)
              }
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
            >
              {mostrarConfirmacion
                ? 'Ocultar'
                : 'Mostrar'}
            </button>
          </div>
        </div>

        <div className="mb-4">
          <label
            className="form-label fw-semibold"
            htmlFor="usuarioRol"
          >
            Rol
          </label>

          <select
            id="usuarioRol"
            className="form-select"
            value={formulario.role}
            onChange={(evento) =>
              actualizarCampo(
                'role',
                evento.target.value
              )
            }
          >
            <option value="Encargado del inventario">
              Encargado
            </option>

            <option value="Administrador">
              Administrador
            </option>
          </select>
        </div>

        <div className="d-flex gap-3">
          <button
            type="submit"
            className="btn btn-warning flex-fill py-2"
            disabled={cargando}
          >
            {cargando && (
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              />
            )}

            {cargando
              ? 'Guardando...'
              : 'Guardar usuario'}
          </button>

          <button
            type="button"
            className="btn btn-secondary flex-fill py-2"
            onClick={onCancelar}
            disabled={cargando}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}

export default FormularioUsuario