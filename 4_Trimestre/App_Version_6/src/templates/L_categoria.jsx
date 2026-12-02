import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'
import ItemCategoria from './I_categoria'
import FormularioCategoria from './F_categoria'
import { categoriasAPI } from '../api'

const normalizarTexto = (valor = '') =>
  String(valor ?? '').toLowerCase().trim()

const ListaCategorias = ({ esAdmin }) => {
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [filtro, setFiltro] = useState('')
  const [categoriaEditando, setCategoriaEditando] =
    useState(null)
  const [mostrarFormulario, setMostrarFormulario] =
    useState(false)
  const [eliminandoId, setEliminandoId] = useState(null)

  const cargarCategorias = useCallback(async () => {
    setCargando(true)

    try {
      const respuesta = await categoriasAPI.obtenerTodos()
      const listaCategorias = Array.isArray(respuesta.data)
        ? respuesta.data
        : []

      setCategorias(listaCategorias)
      setError('')
    } catch (errorRespuesta) {
      console.error(errorRespuesta)
      setError(
        errorRespuesta.response?.data?.message ||
          'Error al cargar las categorías'
      )
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarCategorias()
  }, [cargarCategorias])

  useEffect(() => {
    if (!esAdmin) {
      setMostrarFormulario(false)
      setCategoriaEditando(null)
    }
  }, [esAdmin])

  const cerrarFormulario = () => {
    if (eliminandoId !== null) return

    setMostrarFormulario(false)
    setCategoriaEditando(null)
  }

  const abrirFormulario = (categoria = null) => {
    if (!esAdmin) {
      setError(
        'Solo los administradores pueden gestionar categorías'
      )
      return
    }

    setError('')
    setCategoriaEditando(categoria)
    setMostrarFormulario(true)
  }

  const manejarGuardado = async () => {
    cerrarFormulario()
    await cargarCategorias()
  }

  const manejarEliminacion = async (id) => {
    if (!esAdmin) {
      setError(
        'Solo los administradores pueden eliminar categorías'
      )
      return
    }

    if (id == null || eliminandoId !== null) return

    const confirmado = window.confirm(
      '¿Deseas eliminar esta categoría? Esta acción no se puede deshacer.'
    )

    if (!confirmado) return

    setError('')
    setEliminandoId(id)

    try {
      await categoriasAPI.eliminar(id)
      await cargarCategorias()
    } catch (errorRespuesta) {
      console.error(errorRespuesta)
      setError(
        errorRespuesta.response?.data?.message ||
          'Error al eliminar la categoría'
      )
    } finally {
      setEliminandoId(null)
    }
  }

  const categoriasFiltradas = useMemo(() => {
    const termino = normalizarTexto(filtro)

    if (!termino) return categorias

    return categorias.filter((categoria) => {
      const nombre = normalizarTexto(categoria?.name)
      const descripcion = normalizarTexto(
        categoria?.description
      )

      return (
        nombre.includes(termino) ||
        descripcion.includes(termino)
      )
    })
  }, [categorias, filtro])

  const hayFiltro = filtro.trim().length > 0

  if (cargando) {
    return (
      <div
        className="d-flex justify-content-center p-5"
        role="status"
        aria-label="Cargando categorías"
      >
        <div className="spinner-border text-warning">
          <span className="visually-hidden">
            Cargando categorías...
          </span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center gap-3 mb-4 flex-wrap">
        <h2 className="mb-0">
          Categorías ({categorias.length})
        </h2>

        {esAdmin && (
          <button
            type="button"
            className="btn btn-warning"
            onClick={
              mostrarFormulario
                ? cerrarFormulario
                : () => abrirFormulario()
            }
            disabled={eliminandoId !== null}
          >
            {mostrarFormulario
              ? 'Cancelar'
              : 'Nueva categoría'}
          </button>
        )}
      </div>

      {error && (
        <div
          className="alert alert-danger d-flex justify-content-between align-items-center gap-3"
          role="alert"
        >
          <span>{error}</span>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={cargarCategorias}
            disabled={eliminandoId !== null}
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="card p-3 mb-4">
        <label
          htmlFor="buscar-categorias"
          className="form-label fw-semibold"
        >
          Buscar categorías
        </label>

        <input
          id="buscar-categorias"
          type="search"
          className="form-control"
          placeholder="Buscar por nombre o descripción..."
          value={filtro}
          onChange={(evento) => setFiltro(evento.target.value)}
        />

        {hayFiltro && (
          <div className="mt-2 d-flex justify-content-between align-items-center gap-2">
            <small className="text-muted">
              {categoriasFiltradas.length}{' '}
              {categoriasFiltradas.length === 1
                ? 'resultado'
                : 'resultados'}
            </small>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setFiltro('')}
            >
              Limpiar búsqueda
            </button>
          </div>
        )}
      </div>

      {mostrarFormulario && esAdmin && (
        <FormularioCategoria
          categoria={categoriaEditando}
          onGuardar={manejarGuardado}
          onCancelar={cerrarFormulario}
        />
      )}

      <div className="product-grid">
        {categoriasFiltradas.length === 0 ? (
          <div className="card text-center p-5">
            <h4>
              {hayFiltro
                ? 'No hay resultados'
                : 'No hay categorías registradas'}
            </h4>

            <p className="text-muted mb-0">
              {hayFiltro
                ? 'Prueba con otro nombre o descripción'
                : esAdmin
                  ? 'Crea la primera categoría para comenzar'
                  : 'Todavía no hay categorías disponibles'}
            </p>
          </div>
        ) : (
          categoriasFiltradas.map((categoria, indice) => (
            <ItemCategoria
              key={categoria?.id ?? `categoria-${indice}`}
              categoria={categoria}
              esAdmin={esAdmin}
              onEditar={abrirFormulario}
              onEliminar={manejarEliminacion}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default ListaCategorias