import axios from 'axios'
import { AUTH_LOGOUT_EVENT } from './auth-events'

const fallbackUrl = import.meta.env.DEV ? 'http://localhost:3000' : ''
const baseURL = import.meta.env.VITE_API_URL ?? fallbackUrl

if (!baseURL) {
  throw new Error('VITE_API_URL must be set for production builds')
}

export const api = axios.create({ baseURL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem('token')
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT))
    }
    return Promise.reject(error)
  },
)
