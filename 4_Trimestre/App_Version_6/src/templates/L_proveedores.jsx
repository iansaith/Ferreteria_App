import {
  useEffect,
  useState,
  useCallback
} from 'react'
import { proveedoresAPI, productosAPI } from '../api'

const METODOS_PAGO = [
  'Efectivo',
  'Nequi',
  'Daviplata',
  'Tarjeta Débito',
  'Tarjeta Crédito',
  'Transferencia'
]

const formularioInicial = {
  nombre: '',
  contacto: ''
}

const normalizarTexto = (valor = '') =>
  String(valor ?? '').toLowerCase().trim()

const ListaProveedores = ({ esAdmin }) => {
  const [proveedores, setProveedores] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mostrarFormulario, setMostrarFormulario] =
    useState(false)
  const [proveedorEditando, setProveedorEditando] =
    useState(null)
  const [formulario, setFormulario] = useState(
    formularioInicial
  )
  const [errorForm, setErrorForm] = useState('')
  const [cargandoForm, setCargandoForm] = useState(false)
  const [filtro, setFiltro] = useState('')

  const [proveedorComprando, setProveedorComprando] =
    useState(null)
  const [productosProveedor, setProductosProveedor] =
    useState([])
  const [cargandoCompra, setCargandoCompra] =
    useState(false)
  const [guardandoCompra, setGuardandoCompra] =
    useState(false)
  const [errorCompra, setErrorCompra] = useState('')
  const [itemsCompra, setItemsCompra] = useState({})
  const [metodoPagoCompra, setMetodoPagoCompra] =
    useState('')

  const cargarProveedores = useCallback(async () => {
    setCargando(true)

    try {
      const respuesta = await proveedoresAPI.obtenerTodos()

      setProveedores(
        Array.isArray(respuesta.data)
          ? respuesta.data
          : []
      )

      setError('')
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
        'Error al cargar los proveedores'
      )
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarProveedores()
  }, [cargarProveedores])

  const cerrarFormulario = (forzar = false) => {
    if (cargandoForm && !forzar) return

    setMostrarFormulario(false)
    setProveedorEditando(null)
    setFormulario(formularioInicial)
    setErrorForm('')
  }

  const abrirFormulario = (proveedor = null) => {
    if (!esAdmin) {
      setError(
        'Solo los administradores pueden gestionar proveedores'
      )
      return
    }

    setProveedorEditando(proveedor)

    setFormulario(
      proveedor
        ? {
            nombre: proveedor.nombre || '',
            contacto: proveedor.contacto || ''
          }
        : formularioInicial
    )

    setErrorForm('')
    setMostrarFormulario(true)
  }

  const actualizarCampo = (campo, valor) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor
    }))

    setErrorForm('')
  }

  const manejarEnvio = async (e) => {
    e.preventDefault()
    setErrorForm('')

    const nombre = formulario.nombre.trim()
    const contacto = formulario.contacto.trim()

    if (!nombre) {
      setErrorForm('El nombre es obligatorio')
      return
    }

    if (nombre.length > 50) {
      setErrorForm(
        'El nombre no puede superar los 50 caracteres'
      )
      return
    }

    if (contacto.length > 30) {
      setErrorForm(
        'El contacto no puede superar los 30 caracteres'
      )
      return
    }

    setCargandoForm(true)

    try {
      const datos = {
        nombre,
        contacto
      }

      if (proveedorEditando?.id) {
        await proveedoresAPI.actualizar(
          proveedorEditando.id,
          datos
        )
      } else {
        await proveedoresAPI.crear(datos)
      }

      cerrarFormulario(true)
      await cargarProveedores()
    } catch (err) {
      console.error(err)

      setErrorForm(
        err.response?.data?.message ||
        'Error al guardar el proveedor'
      )
    } finally {
      setCargandoForm(false)
    }
  }

  const manejarEliminacion = async (id) => {
    if (!esAdmin) {
      setError(
        'Solo los administradores pueden eliminar proveedores'
      )
      return
    }

    if (!window.confirm(
      '¿Deseas eliminar este proveedor?'
    )) {
      return
    }

    try {
      await proveedoresAPI.eliminar(id)
      await cargarProveedores()
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
        'Error al eliminar el proveedor'
      )
    }
  }

  const abrirCompra = async (proveedor) => {
    if (!esAdmin) {
      setError(
        'Solo los administradores pueden comprarle a un proveedor'
      )
      return
    }

    setProveedorComprando(proveedor)
    setItemsCompra({})
    setMetodoPagoCompra('')
    setErrorCompra('')
    setCargandoCompra(true)

    try {
      const respuesta = await productosAPI.obtenerTodos()

      const todosLosProductos = Array.isArray(
        respuesta.data
      )
        ? respuesta.data
        : []

      setProductosProveedor(
        todosLosProductos.filter(
          (producto) =>
            producto.proveedorId === proveedor.id
        )
      )
    } catch (err) {
      console.error(err)

      setErrorCompra(
        err.response?.data?.message ||
        'Error al cargar los productos del proveedor'
      )
    } finally {
      setCargandoCompra(false)
    }
  }

  const cerrarCompra = () => {
    if (guardandoCompra) return

    setProveedorComprando(null)
    setProductosProveedor([])
    setItemsCompra({})
    setMetodoPagoCompra('')
    setErrorCompra('')
  }

  const actualizarItemCompra = (
    productoId,
    campo,
    valor
  ) => {
    setItemsCompra((actual) => ({
      ...actual,
      [productoId]: {
        ...actual[productoId],
        [campo]: valor
      }
    }))

    setErrorCompra('')
  }

  const confirmarCompra = async () => {
    setErrorCompra('')

    const items = Object.entries(itemsCompra)
      .map(([productoId, valores]) => ({
        productoId: Number(productoId),
        cantidad: Number(valores?.cantidad),
        costoUnitario: Number(valores?.costoUnitario)
      }))
      .filter(
        (item) =>
          Number.isInteger(item.cantidad) &&
          item.cantidad > 0
      )

    if (items.length === 0) {
      setErrorCompra(
        'Ingresa una cantidad mayor a cero en al menos un producto'
      )
      return
    }

    const itemInvalido = items.find(
      (item) =>
        !Number.isFinite(item.costoUnitario) ||
        item.costoUnitario < 0
    )

    if (itemInvalido) {
      setErrorCompra(
        'El costo unitario debe ser un número mayor o igual a cero'
      )
      return
    }

    setGuardandoCompra(true)

    try {
      await productosAPI.comprarProveedor(
        proveedorComprando.id,
        items,
        metodoPagoCompra || undefined
      )

      cerrarCompra()
    } catch (err) {
      console.error(err)

      setErrorCompra(
        err.response?.data?.message ||
        'Error al registrar la compra'
      )
    } finally {
      setGuardandoCompra(false)
    }
  }

  const proveedoresFiltrados = proveedores.filter(
    (proveedor) =>
      normalizarTexto(proveedor.nombre).includes(
        normalizarTexto(filtro)
      ) ||
      normalizarTexto(proveedor.contacto).includes(
        normalizarTexto(filtro)
      )
  )

  if (cargando) {
    return (
      <div
        className="d-flex justify-content-center p-5"
        role="status"
        aria-label="Cargando proveedores"
      >
        <div className="spinner-border text-warning" />
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center gap-3 mb-4 flex-wrap">
        <h2 className="mb-0">
          Proveedores ({proveedores.length})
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
            disabled={cargandoForm}
          >
            {mostrarFormulario
              ? 'Cancelar'
              : 'Nuevo Proveedor'}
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
            onClick={cargarProveedores}
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="card p-3 mb-4">
        <label
          htmlFor="buscar-proveedores"
          className="form-label fw-semibold"
        >
          Buscar proveedores
        </label>

        <input
          id="buscar-proveedores"
          type="search"
          className="form-control"
          placeholder="Buscar por nombre o contacto..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />

        {filtro && (
          <small className="text-muted mt-2 d-block">
            {proveedoresFiltrados.length}{' '}
            {proveedoresFiltrados.length === 1
              ? 'resultado'
              : 'resultados'}
          </small>
        )}
      </div>

      {mostrarFormulario && esAdmin && (
        <div className="card shadow p-4 mb-4">
          <h4 className="mb-4">
            {proveedorEditando ? 'Editar' : 'Nuevo'} Proveedor
          </h4>

          {errorForm && (
            <div
              className="alert alert-danger"
              role="alert"
            >
              {errorForm}
            </div>
          )}

          <form onSubmit={manejarEnvio}>
            <div className="mb-3">
              <label
                htmlFor="nombre-proveedor"
                className="form-label fw-semibold"
              >
                Nombre <span className="text-danger">*</span>
              </label>

              <input
                id="nombre-proveedor"
                type="text"
                className="form-control"
                value={formulario.nombre}
                onChange={(e) =>
                  actualizarCampo(
                    'nombre',
                    e.target.value
                  )
                }
                placeholder="Ej: Distribuidora Bosch"
                maxLength={50}
                autoFocus
                disabled={cargandoForm}
                required
              />

              <div className="form-text text-end">
                {formulario.nombre.length}/50
              </div>
            </div>

            <div className="mb-3">
              <label
                htmlFor="contacto-proveedor"
                className="form-label fw-semibold"
              >
                Contacto:
              </label>

              <input
                id="contacto-proveedor"
                type="text"
                className="form-control"
                value={formulario.contacto}
                onChange={(e) =>
                  actualizarCampo(
                    'contacto',
                    e.target.value
                  )
                }
                placeholder="Ej: 3001234567"
                maxLength={30}
                disabled={cargandoForm}
              />

              <div className="form-text text-end">
                {formulario.contacto.length}/30
              </div>
            </div>

            <div className="d-flex gap-3">
              <button
                type="submit"
                className="btn btn-warning flex-fill"
                disabled={cargandoForm}
              >
                {cargandoForm && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  />
                )}

                {cargandoForm
                  ? 'Guardando...'
                  : 'Guardar'}
              </button>

              <button
                type="button"
                className="btn btn-secondary flex-fill"
                onClick={cerrarFormulario}
                disabled={cargandoForm}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {proveedorComprando && (
        <div className="card shadow p-4 mb-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <h4 className="mb-0">
              Comprar a {proveedorComprando.nombre}
            </h4>

            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={cerrarCompra}
              disabled={guardandoCompra}
            />
          </div>

          {errorCompra && (
            <div
              className="alert alert-danger"
              role="alert"
            >
              {errorCompra}
            </div>
          )}

          {cargandoCompra ? (
            <div
              className="d-flex justify-content-center p-4"
              role="status"
              aria-label="Cargando productos del proveedor"
            >
              <div className="spinner-border text-success" />
            </div>
          ) : productosProveedor.length === 0 ? (
            <p className="text-muted mb-0">
              Este proveedor no tiene productos asociados
              todavía. Asígnale un proveedor a un producto
              desde "Editar producto" para poder comprarle.
            </p>
          ) : (
            <>
              <div className="table-responsive mb-3">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Stock actual</th>
                      <th style={{ width: '140px' }}>
                        Cantidad a comprar
                      </th>
                      <th style={{ width: '160px' }}>
                        Costo unitario
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {productosProveedor.map((producto) => {
                      const item =
                        itemsCompra[producto.id] || {}

                      const costoSugerido =
                        producto.wholesalePrice ?? ''

                      return (
                        <tr key={producto.id}>
                          <td className="text-break">
                            {producto.name}
                          </td>
                          <td>{producto.stock}</td>
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              min="0"
                              step="1"
                              placeholder="0"
                              value={
                                item.cantidad ?? ''
                              }
                              disabled={guardandoCompra}
                              onChange={(e) =>
                                actualizarItemCompra(
                                  producto.id,
                                  'cantidad',
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              min="0"
                              step="0.01"
                              placeholder={String(
                                costoSugerido
                              )}
                              value={
                                item.costoUnitario ??
                                costoSugerido
                              }
                              disabled={guardandoCompra}
                              onChange={(e) =>
                                actualizarItemCompra(
                                  producto.id,
                                  'costoUnitario',
                                  e.target.value
                                )
                              }
                            />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mb-3" style={{ maxWidth: '260px' }}>
                <label
                  htmlFor="metodo-pago-compra"
                  className="form-label fw-semibold"
                >
                  Método de pago (opcional)
                </label>

                <select
                  id="metodo-pago-compra"
                  className="form-select"
                  value={metodoPagoCompra}
                  disabled={guardandoCompra}
                  onChange={(e) =>
                    setMetodoPagoCompra(e.target.value)
                  }
                >
                  <option value="">Sin especificar</option>
                  {METODOS_PAGO.map((metodo) => (
                    <option key={metodo} value={metodo}>
                      {metodo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="d-flex gap-3">
                <button
                  type="button"
                  className="btn btn-success flex-fill"
                  onClick={confirmarCompra}
                  disabled={guardandoCompra}
                >
                  {guardandoCompra && (
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    />
                  )}

                  {guardandoCompra
                    ? 'Registrando...'
                    : 'Confirmar compra'}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary flex-fill"
                  onClick={cerrarCompra}
                  disabled={guardandoCompra}
                >
                  Cancelar
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="product-grid">
        {proveedoresFiltrados.length === 0 ? (
          <div className="card text-center p-5">
            <h4>
              {filtro
                ? 'No hay resultados'
                : 'No hay proveedores registrados'}
            </h4>

            <p className="text-muted mb-0">
              {filtro
                ? 'Prueba con otro nombre o contacto'
                : 'Crea el primer proveedor para comenzar'}
            </p>
          </div>
        ) : (
          proveedoresFiltrados.map((proveedor) => (
            <article
              key={proveedor.id}
              className="card shadow p-3"
              style={{ borderLeft: '5px solid #ff9800' }}
            >
              <h5
                className="mb-1 text-break"
                title={proveedor.nombre || 'Sin nombre'}
              >
                {proveedor.nombre || 'Sin nombre'}
              </h5>

              <p className="text-muted mb-3 text-break">
                📞 {proveedor.contacto || 'Sin contacto'}
              </p>

              {esAdmin ? (
                <div className="d-flex gap-2 flex-wrap">
                  <button
                    type="button"
                    className="btn btn-warning btn-sm"
                    onClick={() =>
                      abrirFormulario(proveedor)
                    }
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() =>
                      abrirCompra(proveedor)
                    }
                  >
                    Comprar
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      manejarEliminacion(proveedor.id)
                    }
                  >
                    Eliminar
                  </button>
                </div>
              ) : (
                <span className="text-muted fst-italic small">
                  Solo un administrador puede gestionar proveedores
                </span>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  )
}

export default ListaProveedores