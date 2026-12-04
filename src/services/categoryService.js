import apiClient from './apiClient'

export const categoryService = {
  async getCategories() {
    const response = await apiClient.get('/categorias')
    return Array.isArray(response.data) ? response.data : []
  },

  async getCategoryById(id) {
    const response = await apiClient.get(`/categorias/${id}`)
    return response.data
  },

  async createCategory(payload) {
    const response = await apiClient.post('/categorias', payload)
    return response.data
  },

  async updateCategory(id, payload) {
    const response = await apiClient.put(`/categorias/${id}`, payload)
    return response.data
  },

  async deleteCategory(id) {
    await apiClient.delete(`/categorias/${id}`)
  },
}

export default categoryService
