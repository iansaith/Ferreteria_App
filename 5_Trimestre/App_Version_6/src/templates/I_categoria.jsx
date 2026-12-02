const ItemCategoria = ({
  categoria,
  esAdmin,
  onEditar,
  onEliminar
}) => {
  const id = categoria?.id
  const nombre = String(categoria?.name || '').trim() || 'Sin nombre'
  const descripcion =
    String(categoria?.description || '').trim() ||
    'Sin descripción'
  const icono = categoria?.icon || '📦'

  const manejarEdicion = () => {
    if (typeof onEditar === 'function') {
      onEditar(categoria)
    }
  }

  const manejarEliminacion = () => {
    if (typeof onEliminar === 'function' && id != null) {
      onEliminar(id)
    }
  }

  return (
    <article
      className="product-card"
      style={{ borderLeft: '5px solid #4CAF50' }}
      aria-labelledby={`categoria-${id ?? 'sin-id'}`}
    >
      <div className="d-flex align-items-center mb-3 gap-3">
        <span
          aria-hidden="true"
          style={{ fontSize: '2em', lineHeight: 1 }}
        >
          {icono}
        </span>

        <div className="min-w-0">
          <h5
            id={`categoria-${id ?? 'sin-id'}`}
            className="mb-1 text-success text-break"
            title={nombre}
          >
            {nombre}
          </h5>

          <p className="mb-0 text-muted small text-break">
            {descripcion}
          </p>
        </div>
      </div>

      {esAdmin ? (
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-warning btn-sm"
            onClick={manejarEdicion}
            disabled={!categoria || typeof onEditar !== 'function'}
          >
            Editar
          </button>

          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={manejarEliminacion}
            disabled={id == null || typeof onEliminar !== 'function'}
          >
            Eliminar
          </button>
        </div>
      ) : (
        <span className="text-muted fst-italic small">
          Solo un administrador puede editar categorías
        </span>
      )}
    </article>
  )
}

export default ItemCategoria