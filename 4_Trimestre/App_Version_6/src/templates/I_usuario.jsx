const ItemUsuario = ({
  usuario,
  esAdmin,
  vistaLista,
  onEditar,
  onEliminar
}) => {
  const esAdministrador =
    usuario.role === 'Administrador'

  const colorRol = esAdministrador
    ? 'success'
    : 'warning'

  const textoRol = esAdministrador
    ? 'Administrador'
    : 'Encargado'

  const nombre =
    usuario.name || usuario.nombre || 'Sin nombre'

  const email = usuario.email || 'Sin email'

  const botones = (
    <div className="d-flex gap-2 flex-wrap">
      {esAdmin ? (
        <>
          <button
            type="button"
            className="btn btn-warning btn-sm"
            onClick={() => onEditar(usuario)}
          >
            Editar
          </button>

          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onEliminar(usuario.id)}
          >
            Desactivar
          </button>
        </>
      ) : (
        <span className="text-muted fst-italic small">
          Solo un administrador puede editar usuarios
        </span>
      )}
    </div>
  )

  if (vistaLista) {
    return (
      <article className="card px-4 py-3 d-flex flex-row align-items-center justify-content-between gap-3 flex-wrap">
        <div className="d-flex align-items-center gap-4 flex-wrap">
          <h6
            className="mb-0"
            style={{ minWidth: '150px' }}
          >
            {nombre}
          </h6>

          <span className="text-muted small text-break">
            {email}
          </span>

          <span className={`badge bg-${colorRol}`}>
            {textoRol}
          </span>
        </div>

        {botones}
      </article>
    )
  }

  return (
    <article className="product-card">
      <h5
        className="mb-2 text-break"
        title={nombre}
      >
        {nombre}
      </h5>

      <p className="mb-1 text-break">
        <strong>Email:</strong> {email}
      </p>

      <p className="mb-3">
        <strong>Rol:</strong>

        <span
          className={`badge bg-${colorRol} ms-2`}
        >
          {textoRol}
        </span>
      </p>

      {botones}
    </article>
  )
}

export default ItemUsuario