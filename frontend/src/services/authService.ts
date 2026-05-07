import axios from 'axios'
import { LoginCredentials, RegisterData, User, AuthTokens } from '../types'

const API_URL = '/api/auth'

// Create axios instance with default config
export const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const tokens = getTokens()
    if (tokens.access) {
      config.headers.Authorization = `Bearer ${tokens.access}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const tokens = getTokens()
        if (tokens.refresh) {
          const response = await axios.post(`${API_URL}/refresh/`, {
            refresh: tokens.refresh,
          })
          
          const newTokens = response.data
          setTokens(newTokens)
          
          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${newTokens.access}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        clearTokens()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }
    
    return Promise.reject(error)
  }
)

// Token management
const TOKEN_KEY = 'finance_dashboard_tokens'
const USER_KEY = 'finance_dashboard_user'

export const getTokens = (): AuthTokens => {
  const tokens = localStorage.getItem(TOKEN_KEY)
  return tokens ? JSON.parse(tokens) : { access: '', refresh: '' }
}

export const setTokens = (tokens: AuthTokens) => {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
}

export const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

// Auth service methods
export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens }> {
    const response = await api.post(`${API_URL}/login/`, credentials)
    const { user, access, refresh } = response.data
    
    const tokens = { access, refresh }
    setTokens(tokens)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    
    return { user, tokens }
  },

  async register(userData: RegisterData): Promise<{ user: User; tokens: AuthTokens }> {
    const response = await api.post(`${API_URL}/register/`, userData)
    const { user, access, refresh } = response.data
    
    const tokens = { access, refresh }
    setTokens(tokens)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    
    return { user, tokens }
  },

  async logout(): Promise<void> {
    const tokens = getTokens()
    try {
      if (tokens.refresh) {
        await api.post(`${API_URL}/logout/`, { refresh: tokens.refresh })
      }
    } catch (error) {
      // Token may already be cleared or blacklisted - that's fine
    } finally {
      clearTokens()
    }
  },

  async getProfile(): Promise<User> {
    const response = await api.get(`${API_URL}/profile/`)
    const user = response.data
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    return user
  },

  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await api.patch(`${API_URL}/profile/`, userData)
    const user = response.data
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    return user
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(USER_KEY)
    return userStr ? JSON.parse(userStr) : null
  },

  isAuthenticated(): boolean {
    const tokens = getTokens()
    return !!tokens.access
  },

  getTokens,
  setTokens,
  clearTokens,
}

export default authService