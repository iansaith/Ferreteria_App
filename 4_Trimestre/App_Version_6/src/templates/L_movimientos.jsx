import {
  useCallback,
  useEffect,
  useState
} from 'react'
import { movimientosAPI } from '../api'

const filtrosIniciales = {
  tipo: '',
  producto: '',
  usuario: ''
}

const normalizarTexto = (valor = '') =>
  String(valor ?? '').toLowerCase().trim()

const formatearFecha = (fecha) => {
  if (!fecha) return '-'

  const fechaConvertida = new Date(fecha)

  if (Number.isNaN(fechaConvertida.getTime())) {
    return 'Fecha inválida'
  }

  return fechaConvertida.toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const ListaMovimientos = () => {
  const [movimientos, setMovimientos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [filtros, setFiltros] = useState(
    filtrosIniciales
  )

  const cargarMovimientos = useCallback(async () => {
    setCargando(true)

    try {
      const respuesta =
        await movimientosAPI.obtenerTodos()

      setMovimientos(
        Array.isArray(respuesta.data)
          ? respuesta.data
          : []
      )

      setError('')
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
        'Error al cargar los movimientos'
      )
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarMovimientos()
  }, [cargarMovimientos])

  const actualizarFiltro = (campo, valor) => {
    setFiltros((actuales) => ({
      ...actuales,
      [campo]: valor
    }))
  }

  const limpiarFiltros = () => {
    setFiltros(filtrosIniciales)
  }

  const movimientosFiltrados = movimientos.filter(
    (movimiento) => {
      const tipoCoincide =
        !filtros.tipo ||
        normalizarTexto(movimiento.tipo) ===
          normalizarTexto(filtros.tipo)

      const productoCoincide =
        normalizarTexto(movimiento.producto).includes(
          normalizarTexto(filtros.producto)
        )

      const usuarioCoincide =
        normalizarTexto(movimiento.usuario).includes(
          normalizarTexto(filtros.usuario)
        )

      return (
        tipoCoincide &&
        productoCoincide &&
        usuarioCoincide
      )
    }
  )

  const hayFiltros =
    filtros.tipo ||
    filtros.producto.trim() ||
    filtros.usuario.trim()

  if (cargando) {
    return (
      <div
        className="d-flex justify-content-center p-5"
        role="status"
        aria-label="Cargando movimientos"
      >
        <div className="spinner-border text-warning" />
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center gap-3 mb-4 flex-wrap">
        <div>
          <h2 className="mb-1">
            Historial de Movimientos
          </h2>

          <span className="text-muted">
            Mostrando {movimientosFiltrados.length} de{' '}
            {movimientos.length} movimiento
            {movimientos.length === 1 ? '' : 's'}
          </span>
        </div>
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
            onClick={cargarMovimientos}
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="card p-3 mb-4">
        <div className="row g-3">
          <div className="col-md-4">
            <label
              htmlFor="filtro-tipo-movimiento"
              className="form-label fw-semibold"
            >
              Tipo de movimiento
            </label>

            <select
              id="filtro-tipo-movimiento"
              className="form-select"
              value={filtros.tipo}
              onChange={(e) =>
                actualizarFiltro(
                  'tipo',
                  e.target.value
                )
              }
            >
              <option value="">Todos los tipos</option>
              <option value="Entrada">Entrada</option>
              <option value="Salida">Salida</option>
            </select>
          </div>

          <div className="col-md-4">
            <label
              htmlFor="filtro-producto-movimiento"
              className="form-label fw-semibold"
            >
              Producto
            </label>

            <input
              id="filtro-producto-movimiento"
              type="search"
              className="form-control"
              placeholder="Buscar por producto..."
              value={filtros.producto}
              onChange={(e) =>
                actualizarFiltro(
                  'producto',
                  e.target.value
                )
              }
            />
          </div>

          <div className="col-md-4">
            <label
              htmlFor="filtro-usuario-movimiento"
              className="form-label fw-semibold"
            >
              Usuario
            </label>

            <input
              id="filtro-usuario-movimiento"
              type="search"
              className="form-control"
              placeholder="Buscar por usuario..."
              value={filtros.usuario}
              onChange={(e) =>
                actualizarFiltro(
                  'usuario',
                  e.target.value
                )
              }
            />
          </div>
        </div>

        {hayFiltros && (
          <div className="mt-3 text-end">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      <div className="card shadow">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <caption className="visually-hidden">
              Historial de movimientos de inventario
            </caption>

            <thead className="table-warning">
              <tr>
                <th scope="col">#</th>
                <th scope="col">Fecha</th>
                <th scope="col">Tipo</th>
                <th scope="col">Producto</th>
                <th scope="col">Cantidad</th>
                <th scope="col">Usuario</th>
                <th scope="col">Método de pago</th>
              </tr>
            </thead>

            <tbody>
              {movimientosFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-4 text-muted"
                  >
                    {hayFiltros
                      ? 'No hay movimientos que coincidan con los filtros'
                      : 'No hay movimientos registrados'}
                  </td>
                </tr>
              ) : (
                movimientosFiltrados.map((movimiento) => {
                  const esEntrada =
                    normalizarTexto(movimiento.tipo) ===
                    'entrada'

                  return (
                    <tr key={movimiento.id}>
                      <td>{movimiento.id ?? '-'}</td>

                      <td>
                        {formatearFecha(
                          movimiento.fecha
                        )}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            esEntrada
                              ? 'bg-success'
                              : 'bg-danger'
                          }`}
                        >
                          {esEntrada
                            ? '⬆ Entrada'
                            : '⬇ Salida'}
                        </span>
                      </td>

                      <td className="text-break">
                        {movimiento.producto ||
                          'Sin producto'}
                      </td>

                      <td className="fw-bold">
                        {movimiento.cantidad ?? '-'}
                      </td>

                      <td className="text-break">
                        {movimiento.usuario ||
                          'Sin usuario'}
                      </td>

                      <td>
                        {movimiento.metodoPago || '-'}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default ListaMovimientos