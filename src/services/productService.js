import apiClient from './apiClient'

export function mapApiProductToUi(item) {
  if (!item) return null
  return {
    id: String(item.id),
    numericId: Number(item.id),
    // Propiedades esperadas por ProductCard y cesta existente
    name: item.nombre ?? item.name ?? '',
    flowers: item.descripcion ?? item.flowers ?? '',
    price: Number(item.precio ?? item.price ?? 0),
    img: item.imagenUrl ?? item.img ?? '',
    // Propiedades completas de dominio de la API REST
    nombre: item.nombre ?? item.name ?? '',
    descripcion: item.descripcion ?? item.flowers ?? '',
    precio: Number(item.precio ?? item.price ?? 0),
    imagenUrl: item.imagenUrl ?? item.img ?? '',
    stock: item.stock !== undefined ? Number(item.stock) : 0,
    activo: item.activo !== undefined ? Boolean(item.activo) : true,
    categoriaId: item.categoriaId ?? null,
    categoriaNombre: item.categoriaNombre ?? '',
  }
}

export const productService = {
  async getProducts(categoriaId = null) {
    const params = categoriaId ? { categoriaId } : undefined
    const response = await apiClient.get('/productos', { params })
    return Array.isArray(response.data) ? response.data.map(mapApiProductToUi) : []
  },

  async getProductById(id) {
    const response = await apiClient.get(`/productos/${id}`)
    return mapApiProductToUi(response.data)
  },

  async createProduct(payload) {
    const response = await apiClient.post('/productos', payload)
    return mapApiProductToUi(response.data)
  },

  async updateProduct(id, payload) {
    const response = await apiClient.put(`/productos/${id}`, payload)
    return mapApiProductToUi(response.data)
  },

  async deleteProduct(id) {
    await apiClient.delete(`/productos/${id}`)
  },
}

export default productService
