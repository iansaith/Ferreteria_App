import {
  useEffect,
  useState,
  useCallback
} from 'react'
import ItemUsuario from './I_usuario'
import FormularioUsuario from './F_usuario'
import { usuariosAPI } from '../api'

const FILTROS_INICIALES = {
  nombre: '',
  email: '',
  rol: ''
}

const ListaUsuarios = ({ esAdmin }) => {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [usuarioEditando, setUsuarioEditando] =
    useState(null)
  const [mostrarFormulario, setMostrarFormulario] =
    useState(false)
  const [filtros, setFiltros] =
    useState(FILTROS_INICIALES)
  const [vistaLista, setVistaLista] = useState(false)

  const cargarUsuarios = useCallback(async () => {
    setCargando(true)

    try {
      const respuesta =
        await usuariosAPI.obtenerTodos()

      const listaUsuarios = Array.isArray(
        respuesta.data
      )
        ? respuesta.data
        : []

      setUsuarios(listaUsuarios)
      setError('')
    } catch (errorRespuesta) {
      setError(
        errorRespuesta.response?.data?.message ||
          'Error al cargar los usuarios'
      )
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    if (!esAdmin) {
      setCargando(false)
      return
    }

    cargarUsuarios()
  }, [esAdmin, cargarUsuarios])

  const manejarGuardado = async () => {
    setUsuarioEditando(null)
    setMostrarFormulario(false)
    await cargarUsuarios()
  }

  const manejarEdicion = (usuario) => {
    if (!esAdmin) {
      return alert(
        'Solo administradores pueden editar usuarios'
      )
    }

    setUsuarioEditando(usuario)
    setMostrarFormulario(true)
    setError('')
  }

  const manejarEliminacion = async (id) => {
    if (!esAdmin) {
      return alert(
        'Solo administradores pueden eliminar usuarios'
      )
    }

    const confirmado = window.confirm(
      '¿Desactivar este usuario? Esta acción no se puede deshacer.'
    )

    if (!confirmado) return

    try {
      await usuariosAPI.eliminar(id)
      setError('')
      await cargarUsuarios()
    } catch (errorRespuesta) {
      setError(
        errorRespuesta.response?.data?.message ||
          'Error al desactivar el usuario'
      )
    }
  }

  const normalizarTexto = (valor = '') => {
    return String(valor ?? '')
      .toLowerCase()
      .trim()
  }

  const usuariosFiltrados = usuarios.filter(
    (usuario) => {
      const nombre = normalizarTexto(
        usuario.name || usuario.nombre
      ).includes(
        normalizarTexto(filtros.nombre)
      )

      const email = normalizarTexto(
        usuario.email
      ).includes(
        normalizarTexto(filtros.email)
      )

      const rol =
        filtros.rol === '' ||
        normalizarTexto(usuario.role) ===
          normalizarTexto(filtros.rol)

      return nombre && email && rol
    }
  )

  const hayFiltrosActivos =
    filtros.nombre ||
    filtros.email ||
    filtros.rol

  if (!esAdmin) {
    return (
      <div className="alert alert-warning">
        Solo los administradores pueden consultar
        y administrar usuarios.
      </div>
    )
  }

  if (cargando) {
    return (
      <div className="d-flex justify-content-center p-5">
        <div
          className="spinner-border text-warning"
          role="status"
        >
          <span className="visually-hidden">
            Cargando usuarios...
          </span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 gap-3 flex-wrap">
        <h2 className="mb-0">
          Usuarios ({usuarios.length})
        </h2>

        <div className="d-flex gap-2">
          <div
            className="btn-group"
            role="group"
            aria-label="Tipo de vista"
          >
            <button
              type="button"
              className={`btn btn-sm ${
                !vistaLista
                  ? 'btn-secondary'
                  : 'btn-outline-secondary'
              }`}
              onClick={() => setVistaLista(false)}
              title="Vista cuadrícula"
              aria-label="Mostrar usuarios en cuadrícula"
              aria-pressed={!vistaLista}
            >
              <svg
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path d="M1 2a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zm5 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zm5 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1zM1 7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zm5 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zm5 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1zM1 12a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zm5 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zm5 0a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1z" />
              </svg>
            </button>

            <button
              type="button"
              className={`btn btn-sm ${
                vistaLista
                  ? 'btn-secondary'
                  : 'btn-outline-secondary'
              }`}
              onClick={() => setVistaLista(true)}
              title="Vista lista"
              aria-label="Mostrar usuarios en lista"
              aria-pressed={vistaLista}
            >
              <svg
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
                />
              </svg>
            </button>
          </div>

          <button
            type="button"
            className="btn btn-warning"
            onClick={() => {
              setUsuarioEditando(null)
              setMostrarFormulario(
                (visible) => !visible
              )
            }}
          >
            {mostrarFormulario
              ? 'Cancelar'
              : 'Nuevo usuario'}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center gap-3">
          <span>{error}</span>

          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={cargarUsuarios}
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-4">
            <label
              className="visually-hidden"
              htmlFor="buscarUsuarioNombre"
            >
              Buscar por nombre
            </label>

            <input
              id="buscarUsuarioNombre"
              type="text"
              className="form-control"
              placeholder="Buscar por nombre..."
              value={filtros.nombre}
              onChange={(evento) =>
                setFiltros((anterior) => ({
                  ...anterior,
                  nombre: evento.target.value
                }))
              }
            />
          </div>

          <div className="col-md-4">
            <label
              className="visually-hidden"
              htmlFor="buscarUsuarioEmail"
            >
              Buscar por email
            </label>

            <input
              id="buscarUsuarioEmail"
              type="text"
              className="form-control"
              placeholder="Buscar por email..."
              value={filtros.email}
              onChange={(evento) =>
                setFiltros((anterior) => ({
                  ...anterior,
                  email: evento.target.value
                }))
              }
            />
          </div>

          <div className="col-md-4">
            <label
              className="visually-hidden"
              htmlFor="filtroUsuarioRol"
            >
              Filtrar por rol
            </label>

            <select
              id="filtroUsuarioRol"
              className="form-select"
              value={filtros.rol}
              onChange={(evento) =>
                setFiltros((anterior) => ({
                  ...anterior,
                  rol: evento.target.value
                }))
              }
            >
              <option value="">Todos los roles</option>

              <option value="Administrador">
                Administrador
              </option>

              <option value="Encargado del inventario">
                Encargado
              </option>
            </select>
          </div>
        </div>

        {hayFiltrosActivos && (
          <div className="mt-2 d-flex justify-content-between align-items-center">
            <small className="text-muted">
              {usuariosFiltrados.length}{' '}
              resultado
              {usuariosFiltrados.length !== 1
                ? 's'
                : ''}
            </small>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() =>
                setFiltros({
                  ...FILTROS_INICIALES
                })
              }
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {mostrarFormulario && (
        <FormularioUsuario
          usuario={usuarioEditando}
          onGuardar={manejarGuardado}
          onCancelar={() => {
            setUsuarioEditando(null)
            setMostrarFormulario(false)
          }}
        />
      )}

      <div
        className={
          vistaLista
            ? 'd-flex flex-column gap-2'
            : 'product-grid'
        }
      >
        {usuariosFiltrados.length === 0 ? (
          <div className="card text-center p-5">
            <h4>No se encontraron usuarios</h4>

            <p className="text-muted mb-0">
              Intenta con otros filtros
            </p>
          </div>
        ) : (
          usuariosFiltrados.map((usuario) => (
            <ItemUsuario
              key={usuario.id}
              usuario={usuario}
              esAdmin={esAdmin}
              vistaLista={vistaLista}
              onEditar={manejarEdicion}
              onEliminar={manejarEliminacion}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default ListaUsuarios