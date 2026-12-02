import { useEffect, useState } from 'react'
import { categoriasAPI } from '../api'

const formularioInicial = {
  name: '',
  description: '',
  icon: '📦'
}

const FormularioCategoria = ({
  categoria,
  onGuardar,
  onCancelar
}) => {
  const [formulario, setFormulario] = useState(
    formularioInicial
  )

  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const iconos = [
    '📦',
    '⚡',
    '🎨',
    '🔨',
    '🪛',
    '🔩',
    '🪚',
    '🚜',
    '🌱'
  ]

  useEffect(() => {
    setFormulario(
      categoria?.id
        ? {
            name: categoria.name || '',
            description: categoria.description || '',
            icon: categoria.icon || '📦'
          }
        : formularioInicial
    )

    setError('')
    setCargando(false)
  }, [categoria])

  const actualizarCampo = (campo, valor) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor
    }))

    setError('')
  }

  const manejarEnvio = async (e) => {
    e.preventDefault()
    setError('')

    const nombre = formulario.name.trim()
    const descripcion = formulario.description.trim()

    if (!nombre) {
      setError('El nombre es obligatorio')
      return
    }

    if (nombre.length > 50) {
      setError(
        'El nombre no puede superar los 50 caracteres'
      )
      return
    }

    if (descripcion.length > 50) {
      setError(
        'La descripción no puede superar los 50 caracteres'
      )
      return
    }

    setCargando(true)

    try {
      const datosBackend = {
        nombre,
        descripcion,
        simbologia: formulario.icon || '📦'
      }

      if (categoria?.id) {
        await categoriasAPI.actualizar(
          categoria.id,
          datosBackend
        )
      } else {
        await categoriasAPI.crear(datosBackend)
      }

      onGuardar()
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
        'Error al guardar la categoría'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="card shadow p-4 mb-4">
      <h4 className="mb-4">
        {categoria?.id ? 'Editar' : 'Nueva'} Categoría
      </h4>

      {error && (
        <div
          className="alert alert-danger"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={manejarEnvio}>
        <div className="mb-3">
          <label
            htmlFor="nombre-categoria"
            className="form-label fw-semibold"
          >
            Nombre <span className="text-danger">*</span>
          </label>

          <input
            id="nombre-categoria"
            type="text"
            className="form-control"
            value={formulario.name}
            onChange={(e) =>
              actualizarCampo('name', e.target.value)
            }
            maxLength={50}
            autoFocus
            disabled={cargando}
            required
          />

          <div className="form-text text-end">
            {formulario.name.length}/50
          </div>
        </div>

        <div className="mb-3">
          <label
            htmlFor="descripcion-categoria"
            className="form-label fw-semibold"
          >
            Descripción:
          </label>

          <textarea
            id="descripcion-categoria"
            className="form-control"
            value={formulario.description}
            onChange={(e) =>
              actualizarCampo(
                'description',
                e.target.value
              )
            }
            rows="3"
            maxLength={50}
            disabled={cargando}
          />

          <div className="form-text text-end">
            {formulario.description.length}/50
          </div>
        </div>

        <div className="mb-4">
          <span className="form-label fw-semibold d-block">
            Icono:
          </span>

          <div className="d-flex flex-wrap gap-2 mt-2">
            {iconos.map((icono) => (
              <button
                key={icono}
                type="button"
                className={`btn ${
                  formulario.icon === icono
                    ? 'btn-success'
                    : 'btn-outline-secondary'
                }`}
                style={{
                  fontSize: '1.5em',
                  padding: '8px 12px'
                }}
                aria-label={`Seleccionar icono ${icono}`}
                aria-pressed={formulario.icon === icono}
                disabled={cargando}
                onClick={() =>
                  actualizarCampo('icon', icono)
                }
              >
                {icono}
              </button>
            ))}
          </div>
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
              : 'Guardar Categoría'}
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

export default FormularioCategoria