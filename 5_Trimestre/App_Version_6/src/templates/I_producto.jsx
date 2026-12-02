const ItemProducto = ({
  producto,
  esAdmin,
  onEditar,
  onEliminar,
  onAgregarCarrito
}) => {
  const formatearPrecio = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(Number(valor) || 0)
  }

  const stock =
    Number.parseInt(producto.stock, 10) || 0

  const stockMinimo =
    Number.parseInt(producto.minStock, 10) || 0

  const sinStock = stock <= 0
  const stockBajo =
    !sinStock && stock <= stockMinimo

  const colorStock = sinStock
    ? 'danger'
    : stockBajo
      ? 'warning'
      : 'success'

  const textoStock = sinStock
    ? 'Sin stock'
    : stockBajo
      ? `Stock bajo: ${stock}`
      : `Stock: ${stock}`

  const manejarErrorImagen = (evento) => {
    evento.currentTarget.style.display = 'none'

    evento.currentTarget.nextElementSibling?.classList.remove(
      'd-none'
    )
  }

  return (
    <article
      className={`product-card ${
        sinStock ? 'opacity-50' : ''
      }`}
    >
      {producto.image ? (
        <>
          <img
            src={producto.image}
            alt={`Imagen de ${producto.name}`}
            className="img-fluid rounded mb-3"
            onError={manejarErrorImagen}
            style={{
              width: '100%',
              height: '180px',
              objectFit: 'cover'
            }}
          />

          <div
            className="bg-light rounded mb-3 d-none justify-content-center align-items-center"
            style={{
              width: '100%',
              height: '180px'
            }}
          >
            <span className="text-muted">
              Imagen no disponible
            </span>
          </div>
        </>
      ) : (
        <div
          className="bg-light rounded mb-3 d-flex justify-content-center align-items-center"
          style={{
            width: '100%',
            height: '180px'
          }}
        >
          <span className="text-muted">
            Sin imagen
          </span>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
        <h5
          className="mb-0 text-break"
          title={producto.name}
        >
          {producto.name}
        </h5>

        <span className={`badge bg-${colorStock}`}>
          {textoStock}
        </span>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-6">
          <p className="mb-1">
            <strong>Ubicación:</strong>{' '}
            {producto.currentLocation || 'N/A'}
          </p>

          <p className="mb-1">
            <strong>Categoría:</strong>{' '}
            {producto.category || 'N/A'}
          </p>

          <p className="mb-1">
            <strong>Proveedor:</strong>{' '}
            {producto.mainSupplier || 'N/A'}
          </p>
        </div>

        <div className="col-6">
          <p className="mb-1">
            <strong>Precio venta:</strong>{' '}
            <span className="text-success fw-semibold">
              {formatearPrecio(producto.price)}
            </span>
          </p>

          <p className="mb-1">
            <strong>Precio mayorista:</strong>{' '}
            <span className="text-muted text-decoration-line-through">
              {formatearPrecio(
                producto.wholesalePrice
              )}
            </span>
          </p>

          <p className="mb-1">
            <strong>Ganancia:</strong>{' '}
            <span className="text-success fw-bold">
              {formatearPrecio(producto.profit)}
            </span>
          </p>
        </div>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onAgregarCarrito(producto)}
          disabled={sinStock}
        >
          {sinStock
            ? 'Agotado'
            : 'Agregar al carrito'}
        </button>

        {esAdmin && (
          <>
            <button
              type="button"
              className="btn btn-warning btn-sm"
              onClick={() => onEditar(producto)}
            >
              Editar
            </button>

            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onEliminar(producto.id)}
            >
              Eliminar
            </button>
          </>
        )}
      </div>
    </article>
  )
}

export default ItemProducto