import { Component } from 'react'

// Los Error Boundaries de React solo pueden implementarse como
// componentes de clase: no existe un equivalente con hooks.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { tieneError: false }
  }

  static getDerivedStateFromError() {
    return { tieneError: true }
  }

  componentDidCatch(error, infoError) {
    console.error(
      'Error no controlado en la aplicación:',
      error,
      infoError
    )
  }

  manejarRecarga = () => {
    this.setState({ tieneError: false })
    window.location.reload()
  }

  render() {
    if (this.state.tieneError) {
      return (
        <div className="container py-5">
          <div className="card shadow p-5 text-center mx-auto" style={{ maxWidth: '480px' }}>
            <h2 className="mb-3">Algo salió mal</h2>
            <p className="text-muted mb-4">
              Ocurrió un error inesperado en la aplicación.
              Intenta recargar la página; si el problema
              persiste, contacta al administrador del sistema.
            </p>
            <button
              className="btn btn-warning"
              onClick={this.manejarRecarga}
            >
              Recargar página
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
