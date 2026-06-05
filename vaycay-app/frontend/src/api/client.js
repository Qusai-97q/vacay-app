import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vaycay_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/login')) {
      localStorage.removeItem('vaycay_token')
      localStorage.removeItem('vaycay_user')
    }
    return Promise.reject(err)
  }
)

export default api

// API helpers
export const authAPI = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  register: (data) => api.post('/api/auth/register', data),
  me: () => api.get('/api/auth/me'),
}

export const hotelsAPI = {
  list: (params) => api.get('/api/hotels', { params }),
  get: (id) => api.get(`/api/hotels/${id}`),
  create: (data) => api.post('/api/hotels', data),
  update: (id, data) => api.patch(`/api/hotels/${id}`, data),
  approve: (id) => api.post(`/api/hotels/${id}/approve`),
  reject: (id) => api.post(`/api/hotels/${id}/reject`),
  suspend: (id) => api.post(`/api/hotels/${id}/suspend`),
  myManaged: () => api.get('/api/hotels/my/managed'),
  adminAll: () => api.get('/api/hotels/admin/all'),
}

export const roomsAPI = {
  forHotel: (hotelId, params) => api.get(`/api/rooms/hotel/${hotelId}`, { params }),
  forHotelAdmin: (hotelId) => api.get(`/api/rooms/admin/hotel/${hotelId}`),
  get: (id) => api.get(`/api/rooms/${id}`),
  create: (data) => api.post('/api/rooms', data),
  update: (id, data) => api.patch(`/api/rooms/${id}`, data),
  delete: (id) => api.delete(`/api/rooms/${id}`),
}

export const bookingsAPI = {
  create: (data) => api.post('/api/bookings', data),
  pay: (id, data) => api.post(`/api/bookings/${id}/pay`, data),
  mine: () => api.get('/api/bookings/me'),
  get: (id) => api.get(`/api/bookings/${id}`),
  update: (id, data) => api.patch(`/api/bookings/${id}`, data),
  delete: (id) => api.delete(`/api/bookings/${id}`),
  forHotel: (hotelId) => api.get(`/api/bookings/hotel/${hotelId}/all`),
  adminAll: () => api.get('/api/bookings/admin/all'),
}

export const reviewsAPI = {
  forHotel: (hotelId) => api.get(`/api/reviews/hotel/${hotelId}`),
  create: (data) => api.post('/api/reviews', data),
}

export const adminAPI = {
  dashboard: () => api.get('/api/admin/dashboard'),
  analytics: () => api.get('/api/admin/analytics'),
  users: (params) => api.get('/api/admin/users', { params }),
  deleteUser: (id) => api.delete(`/api/admin/users/${id}`),
}
