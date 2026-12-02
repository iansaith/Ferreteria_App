import { useEffect, useState } from 'react'
import { categoriasAPI, productosAPI } from '../api.js'

const formularioInicial = {
  name: '',
  minStock: '',
  stock: '',
  currentLocation: 'Estante 1',
  category: '',
  mainSupplier: '',
  price: '',
  wholesalePrice: '',
  profit: '',
  image: ''
}

const FormularioProducto = ({
  producto,
  onGuardar,
  onCancelar
}) => {
  const [formulario, setFormulario] =
    useState(formularioInicial)
  const [tipoImagen, setTipoImagen] = useState('url')
  const [categorias, setCategorias] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const esEdicion = Boolean(producto?.id)

  useEffect(() => {
    let componenteActivo = true

    const cargarCategorias = async () => {
      try {
        const respuesta =
          await categoriasAPI.obtenerTodos()

        if (!componenteActivo) return

        setCategorias(
          Array.isArray(respuesta.data)
            ? respuesta.data
            : []
        )
      } catch {
        if (componenteActivo) {
          setError('No se pudieron cargar las categorías')
        }
      }
    }

    cargarCategorias()

    return () => {
      componenteActivo = false
    }
  }, [])

  useEffect(() => {
    if (esEdicion) {
      setFormulario({
        name: producto.name || '',
        minStock: producto.minStock ?? '',
        stock: producto.stock ?? '',
        currentLocation:
          producto.currentLocation || 'Estante 1',
        category: producto.category || '',
        mainSupplier: producto.mainSupplier || '',
        price: producto.price ?? '',
        wholesalePrice: producto.wholesalePrice ?? '',
        profit: producto.profit ?? '',
        image: producto.image || ''
      })

      setTipoImagen(
        producto.image?.startsWith('data:')
          ? 'local'
          : 'url'
      )
    } else {
      setFormulario({ ...formularioInicial })
      setTipoImagen('url')
    }

    setError('')
  }, [producto, esEdicion])

  const actualizarCampo = (campo, valor) => {
    setFormulario((anterior) => {
      const actualizado = {
        ...anterior,
        [campo]: valor
      }

      if (
        campo === 'price' ||
        campo === 'wholesalePrice'
      ) {
        const precio = Number.parseFloat(
          actualizado.price
        )

        const precioMayorista =
          Number.parseFloat(
            actualizado.wholesalePrice
          )

        actualizado.profit =
          (Number.isNaN(precio) ? 0 : precio) -
          (Number.isNaN(precioMayorista)
            ? 0
            : precioMayorista)
      }

      return actualizado
    })
  }

  const manejarImagenLocal = (evento) => {
    const archivo = evento.target.files?.[0]

    if (!archivo) return

    if (!archivo.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen válido')
      evento.target.value = ''
      return
    }

    const lector = new FileReader()

    lector.onloadend = () => {
      setFormulario((anterior) => ({
        ...anterior,
        image: lector.result
      }))

      setError('')
    }

    lector.onerror = () => {
      setError('No se pudo leer la imagen seleccionada')
    }

    lector.readAsDataURL(archivo)
  }

  const validarNumeroEntero = (
    valor,
    nombre,
    obligatorio = true
  ) => {
    const numero = Number.parseInt(valor, 10)

    if (valor === '' && !obligatorio) {
      return ''
    }

    if (
      valor === '' ||
      !Number.isInteger(numero) ||
      numero < 0
    ) {
      return `${nombre} debe ser un número entero igual o mayor que cero`
    }

    return ''
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')

    const nombre = formulario.name.trim()
    const proveedor = formulario.mainSupplier.trim()
    const precio = Number.parseFloat(formulario.price)
    const precioMayorista = Number.parseFloat(
      formulario.wholesalePrice
    )

    if (!nombre || !proveedor) {
      setError('Nombre y proveedor son obligatorios')
      return
    }

    if (
      !Number.isFinite(precio) ||
      precio <= 0 ||
      !Number.isFinite(precioMayorista) ||
      precioMayorista < 0
    ) {
      setError(
        'Ingresa precios válidos. El precio de venta debe ser mayor que cero'
      )
      return
    }

    if (precio <= precioMayorista) {
      setError(
        'El precio de venta debe ser mayor al precio mayorista'
      )
      return
    }

    const errorStockMinimo = validarNumeroEntero(
      formulario.minStock,
      'El stock mínimo',
      false
    )

    if (errorStockMinimo) {
      setError(errorStockMinimo)
      return
    }

    let stockInicial = 0

    if (!esEdicion) {
      const errorStockInicial = validarNumeroEntero(
        formulario.stock,
        'El stock inicial'
      )

      if (errorStockInicial) {
        setError(errorStockInicial)
        return
      }

      stockInicial = Number.parseInt(
        formulario.stock,
        10
      )
    }

    const datosProducto = {
      name: nombre,
      minStock:
        Number.parseInt(formulario.minStock, 10) || 0,
      currentLocation:
        formulario.currentLocation.trim(),
      category: formulario.category.trim(),
      mainSupplier: proveedor,
      price: precio,
      wholesalePrice: precioMayorista,
      profit: precio - precioMayorista,
      image: formulario.image || ''
    }

    setCargando(true)

    try {
      if (esEdicion) {
        await productosAPI.actualizar(
          producto.id,
          datosProducto
        )
      } else {
        await productosAPI.crear({
          ...datosProducto,
          stock: stockInicial
        })
      }

      onGuardar()
    } catch (errorRespuesta) {
      if (!errorRespuesta.response) {
        setError('No se pudo conectar con el servidor')
      } else {
        setError(
          errorRespuesta.response.data?.message ||
            'Error al guardar el producto'
        )
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="card shadow p-4 mb-4">
      <h4 className="mb-4">
        {esEdicion ? 'Editar' : 'Nuevo'} Producto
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
            htmlFor="productoNombre"
          >
            Nombre{' '}
            <span className="text-danger">*</span>
          </label>

          <input
            id="productoNombre"
            type="text"
            className="form-control"
            value={formulario.name}
            onChange={(evento) =>
              actualizarCampo(
                'name',
                evento.target.value
              )
            }
            placeholder="Ej: Taladro Bosch"
            autoComplete="off"
            maxLength="150"
            required
          />
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label
              className="form-label fw-semibold"
              htmlFor="productoStockMinimo"
            >
              Stock mínimo
            </label>

            <input
              id="productoStockMinimo"
              type="number"
              className="form-control"
              value={formulario.minStock}
              onChange={(evento) =>
                actualizarCampo(
                  'minStock',
                  evento.target.value
                )
              }
              min="0"
              step="1"
            />
          </div>

          {!esEdicion ? (
            <div className="col-md-6">
              <label
                className="form-label fw-semibold"
                htmlFor="productoStockInicial"
              >
                Stock inicial{' '}
                <span className="text-danger">*</span>
              </label>

              <input
                id="productoStockInicial"
                type="number"
                className="form-control"
                value={formulario.stock}
                onChange={(evento) =>
                  actualizarCampo(
                    'stock',
                    evento.target.value
                  )
                }
                min="0"
                step="1"
                placeholder="Ej: 10"
                required
              />
            </div>
          ) : (
            <div className="col-md-6">
              <label
                className="form-label fw-semibold"
                htmlFor="productoStockActual"
              >
                Stock actual
              </label>

              <input
                id="productoStockActual"
                type="number"
                className="form-control"
                value={producto.stock ?? 0}
                readOnly
                style={{ background: '#f5f5f5' }}
              />

              <small className="text-muted">
                Para agregar stock, usa el botón "Comprar"
                en la sección Proveedores.
              </small>
            </div>
          )}
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label
              className="form-label fw-semibold"
              htmlFor="productoUbicacion"
            >
              Ubicación
            </label>

            <select
              id="productoUbicacion"
              className="form-select"
              value={formulario.currentLocation}
              onChange={(evento) =>
                actualizarCampo(
                  'currentLocation',
                  evento.target.value
                )
              }
            >
              <option>Estante 1</option>
              <option>Estante 2</option>
              <option>Estante 3</option>
            </select>
          </div>

          <div className="col-md-6">
            <label
              className="form-label fw-semibold"
              htmlFor="productoCategoria"
            >
              Categoría
            </label>

            <select
              id="productoCategoria"
              className="form-select"
              value={formulario.category}
              onChange={(evento) =>
                actualizarCampo(
                  'category',
                  evento.target.value
                )
              }
            >
              <option value="">
                Selecciona una categoría
              </option>

              {categorias.map((categoria) => (
                <option
                  key={categoria.id}
                  value={categoria.name}
                >
                  {categoria.icon
                    ? `${categoria.icon} `
                    : ''}
                  {categoria.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-3">
          <label
            className="form-label fw-semibold"
            htmlFor="productoProveedor"
          >
            Proveedor{' '}
            <span className="text-danger">*</span>
          </label>

          <input
            id="productoProveedor"
            type="text"
            className="form-control"
            value={formulario.mainSupplier}
            onChange={(evento) =>
              actualizarCampo(
                'mainSupplier',
                evento.target.value
              )
            }
            placeholder="Ej: Distribuidora Bosch"
            autoComplete="organization"
            maxLength="150"
            required
          />
        </div>

        <h6 className="text-success border-bottom pb-2 mb-3">
          Precios
        </h6>

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label
              className="form-label fw-semibold"
              htmlFor="productoPrecioVenta"
            >
              Precio de venta{' '}
              <span className="text-danger">*</span>
            </label>

            <input
              id="productoPrecioVenta"
              type="number"
              className="form-control fw-bold"
              value={formulario.price}
              onChange={(evento) =>
                actualizarCampo(
                  'price',
                  evento.target.value
                )
              }
              min="0.01"
              step="0.01"
              placeholder="450000"
              required
            />
          </div>

          <div className="col-md-6">
            <label
              className="form-label fw-semibold"
              htmlFor="productoPrecioMayorista"
            >
              Precio mayorista{' '}
              <span className="text-danger">*</span>
            </label>

            <input
              id="productoPrecioMayorista"
              type="number"
              className="form-control"
              value={formulario.wholesalePrice}
              onChange={(evento) =>
                actualizarCampo(
                  'wholesalePrice',
                  evento.target.value
                )
              }
              min="0"
              step="0.01"
              placeholder="380000"
              required
            />
          </div>
        </div>

        <div className="mb-4">
          <label
            className="form-label fw-semibold"
            htmlFor="productoGanancia"
          >
            Ganancia unitaria{' '}
            <span className="text-success">
              (automática)
            </span>
          </label>

          <input
            id="productoGanancia"
            type="number"
            className="form-control fw-bold text-success"
            value={formulario.profit}
            readOnly
            style={{
              background: '#e8f5e8',
              border: '2px solid #4CAF50'
            }}
          />
        </div>

        <h6 className="text-success border-bottom pb-2 mb-3">
          Imagen del producto
        </h6>

        <div className="mb-3">
          <div className="d-flex gap-3 mb-3">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                id="tipoImagenUrl"
                value="url"
                checked={tipoImagen === 'url'}
                onChange={() => {
                  setTipoImagen('url')
                  actualizarCampo('image', '')
                }}
              />

              <label
                className="form-check-label"
                htmlFor="tipoImagenUrl"
              >
                URL externa
              </label>
            </div>

            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                id="tipoImagenLocal"
                value="local"
                checked={tipoImagen === 'local'}
                onChange={() => {
                  setTipoImagen('local')
                  actualizarCampo('image', '')
                }}
              />

              <label
                className="form-check-label"
                htmlFor="tipoImagenLocal"
              >
                Archivo local
              </label>
            </div>
          </div>

          {tipoImagen === 'url' ? (
            <input
              type="url"
              className="form-control"
              value={formulario.image}
              onChange={(evento) =>
                actualizarCampo(
                  'image',
                  evento.target.value
                )
              }
              placeholder="https://ejemplo.com/imagen.jpg"
            />
          ) : (
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={manejarImagenLocal}
            />
          )}

          {formulario.image && (
            <div className="mt-3 text-center">
              <img
                src={formulario.image}
                alt="Vista previa del producto"
                style={{
                  maxHeight: '150px',
                  maxWidth: '100%',
                  borderRadius: '8px',
                  objectFit: 'contain'
                }}
              />

              <div className="mt-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() =>
                    actualizarCampo('image', '')
                  }
                >
                  Quitar imagen
                </button>
              </div>
            </div>
          )}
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
              : 'Guardar producto'}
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

export default FormularioProducto