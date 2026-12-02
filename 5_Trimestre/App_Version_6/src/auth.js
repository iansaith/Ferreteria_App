import { authAPI } from './api.js'

const CLAVE_TOKEN = 'token'

const obtenerMensajeError = (
  error,
  mensajePredeterminado
) => {
  if (!error.response) {
    return 'No se pudo conectar con el servidor'
  }

  return (
    error.response.data?.message ||
    mensajePredeterminado
  )
}

// INICIAR SESIÓN
export const login = async (email, password) => {
  try {
    const respuesta = await authAPI.login({
      email,
      password
    })

    const { token, usuario } = respuesta.data

    if (!token || !usuario) {
      return {
        success: false,
        message: 'Respuesta de autenticación inválida'
      }
    }

    localStorage.setItem(CLAVE_TOKEN, token)

    return {
      success: true,
      usuario
    }
  } catch (error) {
    return {
      success: false,
      message: obtenerMensajeError(
        error,
        'Error al iniciar sesión'
      )
    }
  }
}

// REGISTRO
export const registro = async (datosUsuario) => {
  try {
    const respuesta = await authAPI.registro(
      datosUsuario
    )

    const { token, usuario } = respuesta.data

    if (!token || !usuario) {
      return {
        success: false,
        message: 'Respuesta de registro inválida'
      }
    }

    localStorage.setItem(CLAVE_TOKEN, token)

    return {
      success: true,
      usuario
    }
  } catch (error) {
    return {
      success: false,
      message: obtenerMensajeError(
        error,
        'Error al registrar usuario'
      )
    }
  }
}

// RESTAURAR SESIÓN
export const obtenerUsuarioActual = async () => {
  const token = obtenerToken()

  if (!token) {
    return null
  }

  try {
    const respuesta =
      await authAPI.obtenerUsuarioActual()

    return respuesta.data.usuario || null
  } catch {
    // Si el backend rechaza el token, se elimina
    // para evitar intentar reutilizar una sesión inválida.
    cerrarSesion()
    return null
  }
}

// CERRAR SESIÓN
export const cerrarSesion = () => {
  localStorage.removeItem(CLAVE_TOKEN)
}

// OBTENER TOKEN ACTUAL
export const obtenerToken = () => {
  return localStorage.getItem(CLAVE_TOKEN)
}