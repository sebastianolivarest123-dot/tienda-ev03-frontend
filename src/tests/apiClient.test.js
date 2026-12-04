import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import apiClient, {
  saveAuthSession,
  getAccessToken,
  getRefreshToken,
  extractApiErrorMessage,
} from '../services/apiClient'

describe('apiClient - Interceptor JWT y Refresh Automático', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('adjunta automáticamente el encabezado Authorization Bearer si existe accessToken', async () => {
    saveAuthSession({
      accessToken: 'mi-token-secreto',
      refreshToken: 'mi-refresh',
      usuario: { id: 1, rol: 'CLIENTE' },
    })

    let capturedHeaders = null
    apiClient.defaults.adapter = async (config) => {
      capturedHeaders = config.headers
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    const res = await apiClient.get('/auth/me')
    expect(res.data.ok).toBe(true)
    expect(capturedHeaders.Authorization).toBe('Bearer mi-token-secreto')
  })

  it('renueva el token automáticamente en 401 mediante POST /auth/refresh y reintenta la petición', async () => {
    saveAuthSession({
      accessToken: 'expired-access',
      refreshToken: 'valid-refresh',
      usuario: { id: 3, rol: 'CLIENTE' },
    })

    const refreshSpy = vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: {
        accessToken: 'renewed-access-token',
        refreshToken: 'renewed-refresh-token',
        usuario: { id: 3, nombre: 'Camila', rol: 'CLIENTE' },
      },
    })

    let attempts = 0
    apiClient.defaults.adapter = async (config) => {
      attempts += 1
      if (attempts === 1) {
        const err = new Error('Unauthorized')
        err.config = config
        err.response = { status: 401, data: { message: 'Token expirado' } }
        throw err
      }
      return {
        data: { id: 3, email: 'cliente@duocuc.cl' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }

    const res = await apiClient.get('/boletas/mis-boletas')

    expect(refreshSpy).toHaveBeenCalledTimes(1)
    expect(attempts).toBe(2)
    expect(res.data.email).toBe('cliente@duocuc.cl')
    expect(getAccessToken()).toBe('renewed-access-token')
    expect(getRefreshToken()).toBe('renewed-refresh-token')
  })

  it('limpia la sesión y emite evento si el refresh token falla o expiró', async () => {
    saveAuthSession({
      accessToken: 'expired-access',
      refreshToken: 'expired-refresh',
      usuario: { id: 3, rol: 'CLIENTE' },
    })

    vi.spyOn(axios, 'post').mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Refresh expirado' } },
    })

    const expiredHandler = vi.fn()
    window.addEventListener('fleurs:session-expired', expiredHandler)

    apiClient.defaults.adapter = async (config) => {
      const err = new Error('Unauthorized')
      err.config = config
      err.response = { status: 401 }
      throw err
    }

    await expect(apiClient.get('/auth/me')).rejects.toBeDefined()
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
    expect(expiredHandler).toHaveBeenCalledTimes(1)

    window.removeEventListener('fleurs:session-expired', expiredHandler)
  })

  it('extrae mensajes de validación y de error desde respuestas de la API', () => {
    const valErr = {
      response: {
        data: {
          validationErrors: {
            nombre: 'El nombre es obligatorio.',
            precio: 'El precio debe ser mayor a 0.',
          },
        },
      },
    }
    expect(extractApiErrorMessage(valErr)).toContain('El nombre es obligatorio.')
    expect(extractApiErrorMessage({ response: { data: { message: 'Stock insuficiente' } } })).toBe(
      'Stock insuficiente',
    )
  })
})
