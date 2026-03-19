import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const getPlaces = (params) => api.get('/places', { params })
export const getPlace = (id) => api.get(`/places/${id}`)
export const login = (data) => api.post('/auth/login', data)
export const register = (data) => api.post('/auth/register', data)
export const getBookings = () => api.get('/bookings')
export const createBooking = (data) => api.post('/bookings', data)
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`)
export default api