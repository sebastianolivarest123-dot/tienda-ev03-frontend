import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import authService from '../services/authService'
import {
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  saveAuthSession,
  clearAuthSession,
  USER_STORAGE_KEY,
} from '../services/apiClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const hasTokens = Boolean(getAccessToken() || getRefreshToken())
    return hasTokens ? getStoredUser() : null
  })

  const [isLoadingAuth, setIsLoadingAuth] = useState(() => {
    return Boolean(getAccessToken() || getRefreshToken())
  })

  useEffect(() => {
    let isMounted = true
    const hasTokens = Boolean(getAccessToken() || getRefreshToken())

    if (!hasTokens) {
      clearAuthSession()
      return undefined
    }

    authService
      .getMe()
      .then((profile) => {
        if (!isMounted) return
        setUser(profile)
        try {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile))
        } catch {
          // Ignorar errores de almacenamiento
        }
      })
      .catch(() => {
        if (!isMounted) return
        clearAuthSession()
        setUser(null)
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingAuth(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    const handleSessionExpired = () => {
      clearAuthSession()
      setUser(null)
    }

    const handleTokensRefreshed = (event) => {
      if (event?.detail?.usuario) {
        setUser(event.detail.usuario)
      }
    }

    window.addEventListener('fleurs:session-expired', handleSessionExpired)
    window.addEventListener('fleurs:tokens-refreshed', handleTokensRefreshed)
    return () => {
      window.removeEventListener('fleurs:session-expired', handleSessionExpired)
      window.removeEventListener('fleurs:tokens-refreshed', handleTokensRefreshed)
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const data = await authService.login({ email, password })
    saveAuthSession(data)
    setUser(data.usuario)
    return data.usuario
  }, [])

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload)
    saveAuthSession(data)
    setUser(data.usuario)
    return data.usuario
  }, [])

  const logout = useCallback(() => {
    clearAuthSession()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoadingAuth,
      login,
      register,
      logout,
    }),
    [user, isLoadingAuth, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    return {
      user: null,
      isAuthenticated: false,
      isLoadingAuth: false,
      login: async () => {
        throw new Error('AuthProvider no está montado.')
      },
      register: async () => {
        throw new Error('AuthProvider no está montado.')
      },
      logout: () => {},
    }
  }
  return context
}
