import apiClient from './apiClient'

export const authService = {
  async login({ email, password }) {
    const response = await apiClient.post('/auth/login', {
      email: email.trim(),
      password,
    })
    return response.data
  },

  async register({ nombre, apellidoPaterno, apellidoMaterno, email, password }) {
    const response = await apiClient.post('/auth/register', {
      nombre: nombre.trim(),
      apellidoPaterno: apellidoPaterno.trim(),
      apellidoMaterno: apellidoMaterno ? apellidoMaterno.trim() : null,
      email: email.trim(),
      password,
    })
    return response.data
  },

  async refresh(refreshToken) {
    const response = await apiClient.post('/auth/refresh', { refreshToken })
    return response.data
  },

  async getMe() {
    const response = await apiClient.get('/auth/me')
    return response.data
  },
}

export default authService
