import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

export const ACCESS_TOKEN_KEY = 'fleurs_access_token'
export const REFRESH_TOKEN_KEY = 'fleurs_refresh_token'
export const USER_STORAGE_KEY = 'fleurs_user'

export function getAccessToken() {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY)
  } catch {
    return null
  }
}

export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  } catch {
    return null
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveAuthSession({ accessToken, refreshToken, usuario }) {
  try {
    if (accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
    }
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    }
    if (usuario) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(usuario))
    }
  } catch (err) {
    console.error('Error guardando sesión en localStorage:', err)
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
  } catch (err) {
    console.error('Error limpiando sesión en localStorage:', err)
  }
}

export function extractApiErrorMessage(error, fallback = 'Ocurrió un error al procesar la solicitud.') {
  if (!error) return fallback
  const data = error.response?.data
  if (data) {
    if (data.validationErrors && typeof data.validationErrors === 'object') {
      const messages = Object.values(data.validationErrors).filter(Boolean)
      if (messages.length > 0) {
        return messages.join(' ')
      }
    }
    if (typeof data.message === 'string' && data.message.trim().length > 0) {
      return data.message
    }
  }
  if (error.request && !error.response) {
    return 'No fue posible conectar con el servidor. Verifica que la API esté disponible.'
  }
  return error.message || fallback
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

let isRefreshing = false
let pendingQueue = []

function processPendingQueue(error, newAccessToken = null) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(newAccessToken)
    }
  })
  pendingQueue = []
}

function isAuthPublicEndpoint(url = '') {
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/refresh')
  )
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthPublicEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error)
    }

    const storedRefreshToken = getRefreshToken()
    if (!storedRefreshToken) {
      clearAuthSession()
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('fleurs:session-expired'))
      }
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject })
      }).then((newToken) => {
        originalRequest.headers = originalRequest.headers || {}
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return apiClient(originalRequest)
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const refreshResponse = await axios.post(
        `${API_BASE_URL}/auth/refresh`,
        { refreshToken: storedRefreshToken },
        { headers: { 'Content-Type': 'application/json' } },
      )

      const authData = refreshResponse.data
      saveAuthSession(authData)

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('fleurs:tokens-refreshed', { detail: authData }))
      }

      processPendingQueue(null, authData.accessToken)
      originalRequest.headers = originalRequest.headers || {}
      originalRequest.headers.Authorization = `Bearer ${authData.accessToken}`
      return apiClient(originalRequest)
    } catch (refreshError) {
      processPendingQueue(refreshError, null)
      clearAuthSession()
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('fleurs:session-expired'))
      }
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

export default apiClient
