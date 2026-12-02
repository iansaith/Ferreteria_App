import { useState } from 'react'

const METODOS_PAGO = [
  'Efectivo',
  'Nequi',
  'Daviplata',
  'Tarjeta Débito',
  'Tarjeta Crédito',
  'Transferencia'
]

const Carrito = ({
  items = [],
  onCambiarCantidad,
  onEliminarItem,
  onConfirmarCompra,
  onCerrar
}) => {
  const [metodoPago, setMetodoPago] =
    useState(METODOS_PAGO[0])
  const [confirmando, setConfirmando] = useState(false)

  const formatearPrecio = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(Number(valor) || 0)
  }

  const obtenerCantidad = (item) => {
    return Number.parseInt(item.cantidad, 10) || 0
  }

  const obtenerStock = (item) => {
    return Number.parseInt(item.stock, 10) || 0
  }

  const totalCompra = items.reduce(
    (total, item) =>
      total +
      (Number(item.price) || 0) *
        obtenerCantidad(item),
    0
  )

  const totalItems = items.reduce(
    (total, item) =>
      total + obtenerCantidad(item),
    0
  )

  const confirmarCompra = async () => {
    if (
      confirmando ||
      items.length === 0 ||
      !metodoPago
    ) {
      return
    }

    setConfirmando(true)

    try {
      await onConfirmarCompra(items, metodoPago)
    } finally {
      setConfirmando(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="card shadow p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">Carrito</h4>

          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={onCerrar}
          >
            Cerrar
          </button>
        </div>

        <div className="text-center py-5 text-muted">
          <p className="fs-5">
            El carrito está vacío
          </p>

          <p className="small mb-0">
            Agrega productos desde la lista
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="card shadow p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">
          Carrito

          <span className="badge bg-warning text-dark ms-2">
            {totalItems}{' '}
            {totalItems === 1 ? 'item' : 'items'}
          </span>
        </h4>

        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={onCerrar}
          disabled={confirmando}
        >
          Cerrar
        </button>
      </div>

      <div className="d-flex flex-column gap-3 mb-4">
        {items.map((item) => {
          const cantidad = obtenerCantidad(item)
          const stockDisponible = obtenerStock(item)

          return (
            <div
              key={item.id}
              className="border rounded p-3"
            >
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h6 className="mb-0">
                    {item.name}
                  </h6>

                  <small className="text-muted">
                    {formatearPrecio(item.price)} por
                    unidad
                  </small>
                </div>

                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() =>
                    onEliminarItem(item.id)
                  }
                  disabled={confirmando}
                >
                  Quitar
                </button>
              </div>

              <div className="d-flex justify-content-between align-items-center gap-3">
                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() =>
                      onCambiarCantidad(
                        item.id,
                        cantidad - 1
                      )
                    }
                    disabled={
                      cantidad <= 1 ||
                      confirmando
                    }
                    aria-label={`Disminuir cantidad de ${item.name}`}
                  >
                    −
                  </button>

                  <input
                    type="number"
                    className="form-control form-control-sm text-center"
                    style={{ width: '70px' }}
                    min="1"
                    max={stockDisponible}
                    value={cantidad}
                    onChange={(evento) =>
                      onCambiarCantidad(
                        item.id,
                        evento.target.value
                      )
                    }
                    disabled={confirmando}
                    aria-label={`Cantidad de ${item.name}`}
                  />

                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() =>
                      onCambiarCantidad(
                        item.id,
                        cantidad + 1
                      )
                    }
                    disabled={
                      cantidad >= stockDisponible ||
                      confirmando
                    }
                    aria-label={`Aumentar cantidad de ${item.name}`}
                  >
                    +
                  </button>

                  <small className="text-muted ms-1">
                    Máx.: {stockDisponible}
                  </small>
                </div>

                <span className="fw-bold text-success text-end">
                  {formatearPrecio(
                    Number(item.price) * cantidad
                  )}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="border-top pt-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Total:</h5>

          <h5 className="mb-0 text-success">
            {formatearPrecio(totalCompra)}
          </h5>
        </div>

        <div className="mb-3">
          <label
            className="form-label fw-bold"
            htmlFor="metodoPago"
          >
            Método de pago
          </label>

          <select
            id="metodoPago"
            className="form-select"
            value={metodoPago}
            onChange={(evento) =>
              setMetodoPago(evento.target.value)
            }
            disabled={confirmando}
          >
            {METODOS_PAGO.map((metodo) => (
              <option key={metodo} value={metodo}>
                {metodo}
              </option>
            ))}
          </select>
        </div>

        <button
          className="btn btn-success w-100 py-2 fw-bold"
          onClick={confirmarCompra}
          disabled={confirmando || totalItems <= 0}
        >
          {confirmando && (
            <span
              className="spinner-border spinner-border-sm me-2"
              role="status"
              aria-hidden="true"
            />
          )}

          {confirmando
            ? 'Registrando compra...'
            : 'Confirmar compra'}
        </button>
      </div>
    </div>
  )
}

export default Carrito