import apiClient from './apiClient'

export const userService = {
  async getUsers() {
    const response = await apiClient.get('/usuarios')
    return Array.isArray(response.data) ? response.data : []
  },

  async getUserById(id) {
    const response = await apiClient.get(`/usuarios/${id}`)
    return response.data
  },

  async createUser(payload) {
    const response = await apiClient.post('/usuarios', payload)
    return response.data
  },

  async updateUser(id, payload) {
    const response = await apiClient.put(`/usuarios/${id}`, payload)
    return response.data
  },

  async deleteUser(id) {
    await apiClient.delete(`/usuarios/${id}`)
  },
}

export default userService
