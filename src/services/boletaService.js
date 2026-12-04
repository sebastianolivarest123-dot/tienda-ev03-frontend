import apiClient from './apiClient'

export const boletaService = {
  async createBoleta(items) {
    const response = await apiClient.post('/boletas', { items })
    return response.data
  },

  async getMyBoletas() {
    const response = await apiClient.get('/boletas/mis-boletas')
    return Array.isArray(response.data) ? response.data : []
  },

  async getAllBoletas() {
    const response = await apiClient.get('/boletas')
    return Array.isArray(response.data) ? response.data : []
  },

  async getBoletaById(id) {
    const response = await apiClient.get(`/boletas/${id}`)
    return response.data
  },

  async updateBoletaStatus(id, estado) {
    const response = await apiClient.put(`/boletas/${id}`, { estado })
    return response.data
  },

  async deleteBoleta(id) {
    await apiClient.delete(`/boletas/${id}`)
  },
}

export default boletaService
