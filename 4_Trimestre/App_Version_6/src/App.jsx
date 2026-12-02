import { useState, useEffect } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import FormularioLogin from './templates/F_login'
import FormularioRegistro from './templates/F_registro'
import Dashboard from './templates/Dashboard'
import ResetPassword from './templates/ResetPassword'
import {
  obtenerUsuarioActual,
  cerrarSesion
} from './auth'

function App() {
  const [usuarioActual, setUsuarioActual] = useState(null)
  const [verificando, setVerificando] = useState(true)

  useEffect(() => {
    let componenteActivo = true

    const restaurarSesion = async () => {
      const usuario = await obtenerUsuarioActual()

      if (!componenteActivo) return

      setUsuarioActual(usuario)
      setVerificando(false)
    }

    restaurarSesion()

    return () => {
      componenteActivo = false
    }
  }, [])

  const manejarLogin = (usuario) => {
    setUsuarioActual(usuario)
  }

  const manejarLogout = () => {
    cerrarSesion()
    setUsuarioActual(null)
  }

  if (verificando) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div
          className="spinner-border text-warning"
          role="status"
        >
          <span className="visually-hidden">
            Cargando...
          </span>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            usuarioActual ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <FormularioLogin
                onLoginSuccess={manejarLogin}
              />
            )
          }
        />

        <Route
          path="/registro"
          element={
            <FormularioRegistro
              onRegisterSuccess={manejarLogin}
            />
          }
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

        <Route
          path="/dashboard"
          element={
            usuarioActual ? (
              <div className="container py-4">
                <Dashboard
                  usuarioActual={usuarioActual}
                  onLogout={manejarLogout}
                />
              </div>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </Router>
  )
}

export default App