import {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react'
import ItemProducto from './I_producto.jsx'
import FormularioProducto from './F_producto.jsx'
import Carrito from './Carrito.jsx'
import {
  productosAPI,
  movimientosAPI
} from '../api.js'

const ListaProductos = ({ esAdmin, usuarioActual }) => {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [productoEditando, setProductoEditando] = useState(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [carrito, setCarrito] = useState([])
  const [mostrarCarrito, setMostrarCarrito] = useState(false)
  const [mensajeCompra, setMensajeCompra] = useState('')
  const [procesandoCompra, setProcesandoCompra] = useState(false)
  const [filtros, setFiltros] = useState({
    nombre: '',
    categoria: '',
    ubicacion: '',
    proveedor: ''
  })
  const [alertasFlotantes, setAlertasFlotantes] = useState([])

  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [ordenPrecio, setOrdenPrecio] = useState('')
  const [soloStockBajo, setSoloStockBajo] = useState(false)

  const [historialCompras, setHistorialCompras] = useState([])
  const [mostrarHistorial, setMostrarHistorial] = useState(false)

  const hoy = new Date().toISOString().split('T')[0]
  const [periodoReporte, setPeriodoReporte] = useState({
    desde: hoy,
    hasta: hoy
  })
  const [mostrarOpcionesPDF, setMostrarOpcionesPDF] = useState(false)
  const [generandoPDF, setGenerandoPDF] = useState(false)

  const timeoutAlertasRef = useRef(null)
  const timeoutMensajeRef = useRef(null)

  useEffect(() => {
    return () => {
      clearTimeout(timeoutAlertasRef.current)
      clearTimeout(timeoutMensajeRef.current)
    }
  }, [])

  const formatearPrecio = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(valor || 0)
  }

  const formatearFechaHora = (isoString) => {
    const fecha = new Date(isoString)

    if (Number.isNaN(fecha.getTime())) {
      return 'Fecha no disponible'
    }

    return fecha.toLocaleString('es-CO', {
      dateStyle: 'short',
      timeStyle: 'short'
    })
  }

  const calcularTotales = (lista) => {
    return lista.reduce(
      (totales, producto) => {
        const stockActual =
          Number.parseInt(producto.stock, 10) || 0

        totales.cantidad += 1
        totales.valorTotal +=
          (parseFloat(producto.price) || 0) * stockActual
        totales.gananciaTotal +=
          (parseFloat(producto.profit) || 0) * stockActual

        return totales
      },
      {
        cantidad: 0,
        valorTotal: 0,
        gananciaTotal: 0
      }
    )
  }

  const exportarAPDF = async () => {
    if (!esAdmin || generandoPDF) return

    setGenerandoPDF(true)
    setError('')

    try {
      const { jsPDF } = await import('jspdf')
      const { default: autoTable } = await import(
        'jspdf-autotable'
      )

      const doc = new jsPDF()

    doc.setFontSize(18)
    doc.setTextColor(0, 0, 0)
    doc.text(
      'Reporte de Inventario - Ferretería Isabella',
      14,
      20
    )

    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(
      `Generado: ${new Date().toLocaleDateString(
        'es-CO'
      )} ${new Date().toLocaleTimeString('es-CO')}`,
      14,
      28
    )
    doc.text(
      `Por: ${
        usuarioActual?.nombre ||
        usuarioActual?.name ||
        'Administrador'
      }`,
      14,
      34
    )
    doc.text(
      `Periodo del reporte: ${periodoReporte.desde} al ${periodoReporte.hasta}`,
      14,
      40
    )

    doc.setFontSize(13)
    doc.setTextColor(0, 0, 0)
    doc.text('1. Existencias actuales', 14, 52)

    const columnasInventario = [
      'Nombre',
      'Categoría',
      'Ubicación',
      'Proveedor',
      'Stock',
      'P. Venta',
      'Ganancia'
    ]

    const filasInventario = productosFiltrados.map((producto) => [
      producto.name,
      producto.category || 'N/A',
      producto.currentLocation || 'N/A',
      producto.mainSupplier || 'N/A',
      Number.parseInt(producto.stock, 10) === 0
        ? 'Sin Stock'
        : String(producto.stock),
      formatearPrecio(producto.price),
      formatearPrecio(producto.profit)
    ])

    autoTable(doc, {
      head: [columnasInventario],
      body: filasInventario,
      startY: 56,
      styles: {
        fontSize: 8,
        cellPadding: 2
      },
      headStyles: {
        fillColor: [255, 193, 7],
        textColor: [0, 0, 0]
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      }
    })

    const finTabla1 = doc.lastAutoTable.finalY || 56
    const totalesFiltrados =
      calcularTotales(productosFiltrados)

    doc.setFontSize(9)
    doc.setTextColor(60)
    doc.text(
      `Total productos listados: ${productosFiltrados.length}`,
      14,
      finTabla1 + 8
    )
    doc.text(
      `Valor Total del listado: ${formatearPrecio(
        totalesFiltrados.valorTotal
      )}`,
      14,
      finTabla1 + 14
    )
    doc.text(
      `Ganancia estimada del listado: ${formatearPrecio(
        totalesFiltrados.gananciaTotal
      )}`,
      14,
      finTabla1 + 20
    )

    const { data: movimientos } =
      await movimientosAPI.obtenerTodos()

    const dentroDelPeriodo = (movimiento) => {
      const fechaMovimiento = movimiento.fecha
        ? String(movimiento.fecha).split('T')[0]
        : ''

      return (
        fechaMovimiento >= periodoReporte.desde &&
        fechaMovimiento <= periodoReporte.hasta
      )
    }

    const salidasFiltradas = movimientos.filter(
      (movimiento) =>
        movimiento.tipo === 'Salida' &&
        dentroDelPeriodo(movimiento)
    )

    const entradasFiltradas = movimientos.filter(
      (movimiento) =>
        movimiento.tipo === 'Entrada' &&
        dentroDelPeriodo(movimiento)
    )

    let totalGanado = 0
    let totalGastado = 0

    const inicioTabla2 = finTabla1 + 30

    if (inicioTabla2 > 240) {
      doc.addPage()
    }

    const yTabla2 =
      inicioTabla2 > 240 ? 20 : inicioTabla2

    doc.setFontSize(13)
    doc.setTextColor(0, 0, 0)
    doc.text(
      '2. Ventas del periodo (salidas)',
      14,
      yTabla2
    )

    let finTabla2 = yTabla2

    if (salidasFiltradas.length === 0) {
      doc.setFontSize(10)
      doc.setTextColor(120)
      doc.text(
        'No se registraron ventas en este periodo.',
        14,
        yTabla2 + 8
      )
      finTabla2 = yTabla2 + 8
    } else {
      const columnasMovimientos = [
        'Fecha',
        'Usuario',
        'Producto',
        'Cant.',
        'P. Unitario (actual)',
        'Total (estimado)'
      ]

      const filasConTotal = salidasFiltradas.map(
        (movimiento) => {
          const productoActual = productos.find(
            (producto) =>
              producto.name === movimiento.producto
          )

          const precioActual = productoActual
            ? Number(productoActual.price)
            : null

          const totalFila =
            precioActual === null
              ? 0
              : precioActual * movimiento.cantidad

          return {
            fila: [
              formatearFechaHora(movimiento.fecha),
              movimiento.usuario || 'N/D',
              movimiento.producto,
              String(movimiento.cantidad),
              precioActual === null
                ? 'N/D'
                : formatearPrecio(precioActual),
              precioActual === null
                ? 'N/D'
                : formatearPrecio(totalFila)
            ],
            total: totalFila
          }
        }
      )

      autoTable(doc, {
        head: [columnasMovimientos],
        body: filasConTotal.map(
          (item) => item.fila
        ),
        startY: yTabla2 + 4,
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        headStyles: {
          fillColor: [33, 150, 243],
          textColor: [255, 255, 255]
        },
        alternateRowStyles: {
          fillColor: [240, 248, 255]
        }
      })

      finTabla2 =
        doc.lastAutoTable.finalY || yTabla2

      totalGanado = filasConTotal.reduce(
        (sum, item) => sum + item.total,
        0
      )

      doc.setFontSize(9)
      doc.setTextColor(60)
      doc.text(
        `Total vendido en el periodo (estimado a precios actuales): ${formatearPrecio(
          totalGanado
        )}`,
        14,
        finTabla2 + 8
      )
      doc.setFontSize(7)
      doc.setTextColor(140)
      doc.text(
        'Nota: el sistema no guarda el precio de venta en el momento exacto de cada salida, por lo que los montos de esta sección se calculan con el precio actual del producto y son un estimado, no un valor historico exacto.',
        14,
        finTabla2 + 13,
        { maxWidth: 180 }
      )
      finTabla2 = finTabla2 + 13
    }

    const inicioTabla3 = finTabla2 + 20

    if (inicioTabla3 > 240) {
      doc.addPage()
    }

    const yTabla3 =
      inicioTabla3 > 240 ? 20 : inicioTabla3

    doc.setFontSize(13)
    doc.setTextColor(0, 0, 0)
    doc.text(
      '3. Compras a proveedor del periodo (entradas)',
      14,
      yTabla3
    )

    let finTabla3 = yTabla3

    if (entradasFiltradas.length === 0) {
      doc.setFontSize(10)
      doc.setTextColor(120)
      doc.text(
        'No se registraron compras a proveedor en este periodo.',
        14,
        yTabla3 + 8
      )
      finTabla3 = yTabla3 + 8
    } else {
      const columnasCompras = [
        'Fecha',
        'Usuario',
        'Producto',
        'Cant.',
        'Costo Unitario',
        'Total',
        'Origen del costo'
      ]

      const filasComprasConTotal = entradasFiltradas.map(
        (movimiento) => {
          const tieneCostoReal =
            movimiento.costoUnitario !== null &&
            movimiento.costoUnitario !== undefined

          const productoActual = productos.find(
            (producto) =>
              producto.name === movimiento.producto
          )

          const costoUnitario = tieneCostoReal
            ? Number(movimiento.costoUnitario)
            : productoActual
              ? Number(productoActual.wholesalePrice)
              : null

          const totalFila =
            costoUnitario === null
              ? 0
              : costoUnitario * movimiento.cantidad

          return {
            fila: [
              formatearFechaHora(movimiento.fecha),
              movimiento.usuario || 'N/D',
              movimiento.producto,
              String(movimiento.cantidad),
              costoUnitario === null
                ? 'N/D'
                : formatearPrecio(costoUnitario),
              costoUnitario === null
                ? 'N/D'
                : formatearPrecio(totalFila),
              tieneCostoReal
                ? 'Real'
                : 'Estimado (mayorista actual)'
            ],
            total: totalFila
          }
        }
      )

      autoTable(doc, {
        head: [columnasCompras],
        body: filasComprasConTotal.map(
          (item) => item.fila
        ),
        startY: yTabla3 + 4,
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        headStyles: {
          fillColor: [244, 67, 54],
          textColor: [255, 255, 255]
        },
        alternateRowStyles: {
          fillColor: [255, 243, 242]
        }
      })

      finTabla3 =
        doc.lastAutoTable.finalY || yTabla3

      totalGastado = filasComprasConTotal.reduce(
        (sum, item) => sum + item.total,
        0
      )

      doc.setFontSize(9)
      doc.setTextColor(60)
      doc.text(
        `Total gastado en compras del periodo: ${formatearPrecio(
          totalGastado
        )}`,
        14,
        finTabla3 + 8
      )
      doc.setFontSize(7)
      doc.setTextColor(140)
      doc.text(
        'Nota: "Real" es el costo que se registró al momento de comprarle al proveedor. "Estimado" aparece en compras registradas antes de esta función, o si el producto ya no existe, y usa el precio mayorista actual del producto.',
        14,
        finTabla3 + 13,
        { maxWidth: 180 }
      )
      finTabla3 = finTabla3 + 13
    }

    const inicioResumen = finTabla3 + 20

    if (inicioResumen > 250) {
      doc.addPage()
    }

    const yResumen =
      inicioResumen > 250 ? 20 : inicioResumen

    const gananciaNeta = totalGanado - totalGastado

    doc.setFontSize(13)
    doc.setTextColor(0, 0, 0)
    doc.text(
      '4. Resumen financiero del periodo',
      14,
      yResumen
    )

    doc.setFontSize(10)
    doc.setTextColor(0, 128, 0)
    doc.text(
      `Total ganado (ventas): ${formatearPrecio(
        totalGanado
      )}`,
      14,
      yResumen + 10
    )

    doc.setTextColor(200, 0, 0)
    doc.text(
      `Total gastado (compras a proveedor): ${formatearPrecio(
        totalGastado
      )}`,
      14,
      yResumen + 17
    )

    doc.setTextColor(
      gananciaNeta >= 0 ? 0 : 200,
      gananciaNeta >= 0 ? 100 : 0,
      0
    )
    doc.setFontSize(11)
    doc.text(
      `Ganancia neta del periodo: ${formatearPrecio(
        gananciaNeta
      )}`,
      14,
      yResumen + 27
    )

    doc.save(
        `reporte_inventario_${periodoReporte.desde}_${periodoReporte.hasta}.pdf`
      )

      setMostrarOpcionesPDF(false)
    } catch (errorReporte) {
      console.error(
        'Error generando el reporte PDF:',
        errorReporte
      )

      setError(
        'No se pudo generar el reporte. Verifica tu conexión e inténtalo de nuevo.'
      )
    } finally {
      setGenerandoPDF(false)
    }
  }

  const cargarProductos = useCallback(async () => {
    setCargando(true)

    try {
      const respuesta =
        await productosAPI.obtenerTodos()

      const listaProductos = Array.isArray(respuesta.data)
        ? respuesta.data
        : []

      setProductos(listaProductos)
      setError('')

      const nuevosAnuncios = []

      listaProductos.forEach((producto) => {
        const stockActual =
          Number.parseInt(producto.stock, 10) || 0

        const stockMinimo =
          Number.parseInt(producto.minStock, 10) || 0

        if (stockActual === 0) {
          nuevosAnuncios.push({
            id: `sin-${producto.id}`,
            mensaje: `¡URGENTE! "${producto.name}" se encuentra sin stock.`,
            tipo: 'danger'
          })
        } else if (stockActual <= stockMinimo) {
          nuevosAnuncios.push({
            id: `bajo-${producto.id}`,
            mensaje: `¡ATENCIÓN! "${producto.name}" tiene stock bajo: ${stockActual} unidades.`,
            tipo: 'warning'
          })
        }
      })

      setAlertasFlotantes(
        nuevosAnuncios.slice(0, 3)
      )

      clearTimeout(timeoutAlertasRef.current)
      timeoutAlertasRef.current = setTimeout(() => {
        setAlertasFlotantes([])
      }, 6000)
    } catch {
      setError('Error cargando productos')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarProductos()
  }, [cargarProductos])

  const manejarGuardado = () => {
    setProductoEditando(null)
    setMostrarFormulario(false)
    cargarProductos()
  }

  const manejarEdicion = (producto) => {
    if (!esAdmin) {
      return alert(
        'Solo administradores pueden editar'
      )
    }

    setProductoEditando(producto)
    setMostrarFormulario(true)
  }

  const manejarEliminacion = async (id) => {
    if (!esAdmin) {
      return alert(
        'Solo administradores pueden eliminar'
      )
    }

    if (!window.confirm('¿Eliminar producto?')) {
      return
    }

    try {
      await productosAPI.eliminar(id)
      setError('')
      await cargarProductos()
    } catch (errorRespuesta) {
      setError(
        errorRespuesta.response?.data?.message ||
          'Error al eliminar producto'
      )
    }
  }

  const agregarAlCarrito = (producto) => {
    const stockDisponible =
      Number.parseInt(producto.stock, 10) || 0

    if (stockDisponible <= 0) {
      setError(
        'El producto no tiene unidades disponibles'
      )
      return
    }

    setCarrito((anterior) => {
      const existente = anterior.find(
        (item) =>
          String(item.id) === String(producto.id)
      )

      if (existente) {
        if (
          existente.cantidad >= stockDisponible
        ) {
          return anterior
        }

        return anterior.map((item) =>
          String(item.id) === String(producto.id)
            ? {
                ...item,
                cantidad: item.cantidad + 1
              }
            : item
        )
      }

      return [
        ...anterior,
        {
          ...producto,
          cantidad: 1
        }
      ]
    })

    setMostrarCarrito(true)
  }

  const cambiarCantidad = (id, nuevaCantidad) => {
    const cantidad = Number.parseInt(
      nuevaCantidad,
      10
    )

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return
    }

    setCarrito((anterior) =>
      anterior.map((item) => {
        if (String(item.id) !== String(id)) {
          return item
        }

        const stockDisponible =
          Number.parseInt(item.stock, 10) || 0

        return {
          ...item,
          cantidad: Math.min(
            cantidad,
            stockDisponible
          )
        }
      })
    )
  }

  const eliminarDelCarrito = (id) => {
    setCarrito((anterior) =>
      anterior.filter(
        (item) => String(item.id) !== String(id)
      )
    )
  }

  const confirmarCompra = async (
    items,
    metodoPago
  ) => {
    if (
      procesandoCompra ||
      items.length === 0
    ) {
      return
    }

    const itemsValidos = items.every((item) => {
      const cantidad = Number.parseInt(
        item.cantidad,
        10
      )

      const stockDisponible =
        Number.parseInt(item.stock, 10) || 0

      return (
        Number.isInteger(cantidad) &&
        cantidad > 0 &&
        cantidad <= stockDisponible
      )
    })

    if (!itemsValidos) {
      setError(
        'Revisa las cantidades: no pueden superar el stock disponible'
      )
      return
    }

    setProcesandoCompra(true)
    setError('')

    try {
      await productosAPI.comprarLote(
        items.map((item) => ({
          productoId: item.id,
          cantidad: item.cantidad
        })),
        metodoPago
      )

      const nuevoMovimiento = {
        id: Date.now(),
        fecha: new Date().toISOString(),
        usuario:
          usuarioActual?.nombre ||
          usuarioActual?.name ||
          'Usuario',
        metodoPago,
        items: items.map((item) => ({
          ...item
        })),
        total: items.reduce(
          (sum, item) =>
            sum +
            parseFloat(item.price) * item.cantidad,
          0
        )
      }

      setHistorialCompras((anterior) => [
        nuevoMovimiento,
        ...anterior
      ])

      setCarrito([])
      setMostrarCarrito(false)
      setMensajeCompra(
        'Compra confirmada y registrada correctamente'
      )

      clearTimeout(timeoutMensajeRef.current)
      timeoutMensajeRef.current = setTimeout(() => {
        setMensajeCompra('')
      }, 3000)

      await cargarProductos()
    } catch (errorRespuesta) {
      setError(
        errorRespuesta.response?.data?.message ||
          'Error al confirmar la compra. Verifica el stock e inténtalo nuevamente.'
      )
    } finally {
      setProcesandoCompra(false)
    }
  }

   const totalItemsCarrito = carrito.reduce(
    (total, item) =>
      total + (Number(item.cantidad) || 0),
    0
  )

  const totales = calcularTotales(productos)

  const productosFiltrados = productos
    .filter((producto) => {
      const nombre = String(
        producto.name || ''
      )
        .toLowerCase()
        .includes(filtros.nombre.toLowerCase())

      const categoria = String(
        producto.category || ''
      )
        .toLowerCase()
        .includes(filtros.categoria.toLowerCase())

      const ubicacion = String(
        producto.currentLocation || ''
      )
        .toLowerCase()
        .includes(filtros.ubicacion.toLowerCase())

      const proveedor = String(
        producto.mainSupplier || ''
      )
        .toLowerCase()
        .includes(filtros.proveedor.toLowerCase())

      const cumpleCategoriaSelect = categoriaFiltro
        ? producto.category === categoriaFiltro
        : true

      const stockNum =
        Number.parseInt(producto.stock, 10) || 0

      const minStockNum =
        Number.parseInt(producto.minStock, 10) || 0

      const cumpleStockBajo = soloStockBajo
        ? stockNum > 0 && stockNum <= minStockNum
        : true

      return (
        nombre &&
        categoria &&
        ubicacion &&
        proveedor &&
        cumpleCategoriaSelect &&
        cumpleStockBajo
      )
    })
    .sort((a, b) => {
      if (ordenPrecio === 'asc') {
        return (
          parseFloat(a.price || 0) -
          parseFloat(b.price || 0)
        )
      }

      if (ordenPrecio === 'desc') {
        return (
          parseFloat(b.price || 0) -
          parseFloat(a.price || 0)
        )
      }

      return 0
    })

  const categoriasUnicas = [
    ...new Set(
      productos
        .map((producto) => producto.category)
        .filter(Boolean)
    )
  ]

  if (cargando) {
    return (
      <div className="d-flex justify-content-center p-5">
        <div
          className="spinner-border text-warning"
          role="status"
        />
      </div>
    )
  }

  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          position: 'fixed',
          top: '25px',
          right: '25px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          maxWidth: '360px'
        }}
      >
        {alertasFlotantes.map((anuncio) => (
          <div
            key={anuncio.id}
            className={`alert alert-${anuncio.tipo} alert-dismissible fade show shadow-lg mb-0`}
            role="alert"
            style={{ borderRadius: '8px' }}
          >
            <strong>{anuncio.mensaje}</strong>

            <button
              type="button"
              className="btn-close"
              onClick={() =>
                setAlertasFlotantes((anterior) =>
                  anterior.filter(
                    (alerta) =>
                      alerta.id !== anuncio.id
                  )
                )
              }
            />
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">
            Productos ({totales.cantidad})
          </h2>

          {esAdmin && (
            <p className="text-muted mb-0">
              Ganancia total del inventario:{' '}
              <strong className="text-success">
                {formatearPrecio(
                  totales.gananciaTotal
                )}
              </strong>
            </p>
          )}
        </div>

        <div className="d-flex gap-2 flex-wrap justify-content-end">
          <button
            className="btn btn-outline-info position-relative"
            onClick={() =>
              setMostrarHistorial(
                (visible) => !visible
              )
            }
          >
            Historial

            {historialCompras.length > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-info text-dark">
                {historialCompras.length}
              </span>
            )}
          </button>

          {esAdmin && (
            <div className="position-relative">
              <button
                className="btn btn-outline-danger"
                onClick={() =>
                  setMostrarOpcionesPDF(
                    (visible) => !visible
                  )
                }
              >
                Exportar PDF
              </button>

              {mostrarOpcionesPDF && (
                <div
                  className="card shadow p-3"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '110%',
                    zIndex: 1050,
                    minWidth: '260px'
                  }}
                >
                  <p className="fw-semibold mb-2 small">
                    Periodo del reporte
                  </p>

                  <div className="mb-2">
                    <label className="form-label small mb-1">
                      Desde
                    </label>

                    <input
                      type="date"
                      className="form-control form-control-sm"
                      value={periodoReporte.desde}
                      onChange={(evento) =>
                        setPeriodoReporte((anterior) => ({
                          ...anterior,
                          desde: evento.target.value
                        }))
                      }
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small mb-1">
                      Hasta
                    </label>

                    <input
                      type="date"
                      className="form-control form-control-sm"
                      value={periodoReporte.hasta}
                      onChange={(evento) =>
                        setPeriodoReporte((anterior) => ({
                          ...anterior,
                          hasta: evento.target.value
                        }))
                      }
                    />
                  </div>

                  <button
                    className="btn btn-danger btn-sm w-100"
                    onClick={exportarAPDF}
                    disabled={generandoPDF}
                  >
                    {generandoPDF
                      ? 'Generando...'
                      : 'Descargar PDF'}
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            className="btn btn-outline-primary position-relative"
            onClick={() =>
              setMostrarCarrito(
                (visible) => !visible
              )
            }
          >
            Carrito

            {totalItemsCarrito > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {totalItemsCarrito}
              </span>
            )}
          </button>

          {esAdmin && (
            <button
              className="btn btn-warning"
              onClick={() =>
                setMostrarFormulario(
                  (visible) => !visible
                )
              }
            >
              {mostrarFormulario
                ? 'Cancelar'
                : 'Nuevo Producto'}
            </button>
          )}
        </div>
      </div>

      {mensajeCompra && (
        <div className="alert alert-success">
          {mensajeCompra}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="card p-3 mb-4">
        <div className="row g-2 mb-3">
          <div className="col-md-3">
            <input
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

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar por categoría..."
              value={filtros.categoria}
              onChange={(evento) =>
                setFiltros((anterior) => ({
                  ...anterior,
                  categoria: evento.target.value
                }))
              }
            />
          </div>

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar por ubicación..."
              value={filtros.ubicacion}
              onChange={(evento) =>
                setFiltros((anterior) => ({
                  ...anterior,
                  ubicacion: evento.target.value
                }))
              }
            />
          </div>

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar por proveedor..."
              value={filtros.proveedor}
              onChange={(evento) =>
                setFiltros((anterior) => ({
                  ...anterior,
                  proveedor: evento.target.value
                }))
              }
            />
          </div>
        </div>

        <div className="row g-2 align-items-center">
          <div className="col-md-4">
            <select
              className="form-select"
              value={categoriaFiltro}
              onChange={(evento) =>
                setCategoriaFiltro(
                  evento.target.value
                )
              }
            >
              <option value="">
                Todas las categorías
              </option>

              {categoriasUnicas.map((categoria) => (
                <option
                  key={categoria}
                  value={categoria}
                >
                  {categoria}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={ordenPrecio}
              onChange={(evento) =>
                setOrdenPrecio(evento.target.value)
              }
            >
              <option value="">
                Ordenar por precio...
              </option>
              <option value="asc">
                Precio: de menor a mayor
              </option>
              <option value="desc">
                Precio: de mayor a menor
              </option>
            </select>
          </div>

          <div className="col-md-4 d-flex align-items-center">
            <div className="form-check ms-2">
              <input
                type="checkbox"
                className="form-check-input"
                id="checkStockBajo"
                checked={soloStockBajo}
                onChange={(evento) =>
                  setSoloStockBajo(
                    evento.target.checked
                  )
                }
              />

              <label
                className="form-check-label fw-semibold text-danger"
                htmlFor="checkStockBajo"
              >
                Mostrar bajo stock
              </label>
            </div>
          </div>
        </div>

        {(filtros.nombre ||
          filtros.categoria ||
          filtros.ubicacion ||
          filtros.proveedor ||
          categoriaFiltro ||
          ordenPrecio ||
          soloStockBajo) && (
          <div className="mt-3 d-flex justify-content-between align-items-center">
            <small className="text-muted">
              {productosFiltrados.length}{' '}
              resultado
              {productosFiltrados.length !== 1
                ? 's'
                : ''}
            </small>

            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => {
                setFiltros({
                  nombre: '',
                  categoria: '',
                  ubicacion: '',
                  proveedor: ''
                })
                setCategoriaFiltro('')
                setOrdenPrecio('')
                setSoloStockBajo(false)
              }}
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {mostrarHistorial && (
        <div
          className="card shadow p-4 mb-4"
          style={{
            borderLeft: '5px solid #0dcaf0'
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">
              Historial de compras{' '}
              <span className="badge bg-info text-dark ms-2">
                {historialCompras.length}
              </span>
            </h5>

            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() =>
                setMostrarHistorial(false)
              }
            >
              Cerrar
            </button>
          </div>

          {historialCompras.length === 0 ? (
            <p className="text-muted mb-0">
              Aún no se han registrado compras en
              esta sesión.
            </p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {historialCompras.map((compra) => (
                <div
                  key={compra.id}
                  className="border rounded p-3"
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div>
                      <span className="fw-semibold">
                        {formatearFechaHora(
                          compra.fecha
                        )}
                      </span>

                      <span className="text-muted ms-2 small">
                        — {compra.usuario}
                      </span>

                      <p className="mb-1 text-muted">
                        <strong>
                          Método de pago:
                        </strong>{' '}
                        {compra.metodoPago}
                      </p>
                    </div>

                    <span className="badge bg-success">
                      {formatearPrecio(compra.total)}
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    {compra.items.map((item) => (
                      <span
                        key={item.id}
                        className="badge bg-light text-dark border"
                      >
                        {item.name} × {item.cantidad}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {mostrarCarrito && (
        <div className="mb-4">
          <Carrito
            items={carrito}
            onCambiarCantidad={cambiarCantidad}
            onEliminarItem={eliminarDelCarrito}
            onConfirmarCompra={confirmarCompra}
            onCerrar={() => setMostrarCarrito(false)}
          />
        </div>
      )}

      {mostrarFormulario && esAdmin && (
        <FormularioProducto
          producto={productoEditando}
          onGuardar={manejarGuardado}
          onCancelar={() => {
            setProductoEditando(null)
            setMostrarFormulario(false)
          }}
        />
      )}

      <div className="product-grid">
        {productosFiltrados.length === 0 ? (
          <div className="card text-center p-5">
            <h4>No se encontraron productos</h4>
            <p className="text-muted">
              Intenta con otros filtros
            </p>
          </div>
        ) : (
          productosFiltrados.map((producto) => (
            <ItemProducto
              key={producto.id}
              producto={producto}
              esAdmin={esAdmin}
              onEditar={manejarEdicion}
              onEliminar={manejarEliminacion}
              onAgregarCarrito={agregarAlCarrito}
            />
          ))
        )}
      </div>

      {productos.length > 0 && (
        <div className="card shadow mt-4 p-4">
          <h4 className="mb-3">
            Resumen de Inventario
          </h4>

          <div className="row g-3">
            <div className="col-md-6">
              <div
                className="p-3 rounded"
                style={{ background: '#e8f5e8' }}
              >
                <h6 className="text-success">
                  Valor Comercial Total
                  {' '}
                  (Stock × Precio)
                </h6>

                <div className="fs-4 fw-bold text-success">
                  {formatearPrecio(
                    totales.valorTotal
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div
                className="p-3 rounded"
                style={{ background: '#e1f5fe' }}
              >
                <h6 className="text-primary">
                  Ganancia Potencial Total
                  {' '}
                  (Stock × Ganancia)
                </h6>

                <div className="fs-4 fw-bold text-primary">
                  {formatearPrecio(
                    totales.gananciaTotal
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ListaProductos