// Una función por endpoint del contrato. Las páginas solo usan este archivo.
import api from './api'
import * as mock from './mock'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const request = async (mockFn, httpFn) => {
  try {
    if (USE_MOCK) return await mockFn()
    const { data } = await httpFn()
    return data
  } catch (err) {
    const status = err.status ?? err.response?.status
    const message = err.response?.data?.message || err.message || 'Error inesperado'
    throw Object.assign(new Error(message), { status })
  }
}

// Auth
export const register = (body) => request(() => mock.register(body), () => api.post('/bff/auth/register', body))
export const login = (body) => request(() => mock.login(body), () => api.post('/bff/auth/login', body))

// Catálogo
export const getCatalog = () => request(() => mock.getCatalog(), () => api.get('/bff/catalog'))
export const getProduct = (id) => request(() => mock.getProduct(id), () => api.get(`/bff/catalog/${id}`))

// Pedidos públicos
export const quoteOrder = (body) => request(() => mock.quoteOrder(body), () => api.post('/bff/orders/quote', body))
export const createWhatsappOrder = (body) =>
  request(() => mock.createWhatsappOrder(body), () => api.post('/bff/orders/whatsapp', body))

// Privadas
export const getProfile = () => request(() => mock.getProfile(), () => api.get('/bff/profile'))
export const createProduct = (body) => request(() => mock.createProduct(body), () => api.post('/bff/products', body))
export const getOrders = (status) =>
  request(() => mock.getOrders(status), () => api.get('/bff/orders', { params: { status } }))
export const confirmOrder = (id) => request(() => mock.confirmOrder(id), () => api.patch(`/bff/orders/${id}/confirm`))
export const cancelOrder = (id) => request(() => mock.cancelOrder(id), () => api.patch(`/bff/orders/${id}/cancel`))
export const getInventory = () => request(() => mock.getInventory(), () => api.get('/bff/inventory'))
export const createMovement = (body) =>
  request(() => mock.createMovement(body), () => api.post('/bff/inventory/movements', body))
