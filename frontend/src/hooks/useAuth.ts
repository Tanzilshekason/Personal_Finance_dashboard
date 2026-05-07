import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { User, LoginCredentials, RegisterData } from '../types'

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const navigate = useNavigate()

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedUser = authService.getCurrentUser()
        const tokens = authService.getTokens()
        
        if (storedUser && tokens.access) {
          setUser(storedUser)
          setIsAuthenticated(true)
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        authService.clearTokens()
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true)
    try {
      const { user, tokens } = await authService.login(credentials)
      setUser(user)
      setIsAuthenticated(true)
      return { user, tokens }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(async (userData: RegisterData) => {
    setIsLoading(true)
    try {
      const { user, tokens } = await authService.register(userData)
      setUser(user)
      setIsAuthenticated(true)
      return { user, tokens }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    // Clear tokens & state immediately so re-authentication doesn't happen on navigate
    authService.clearTokens()
    setUser(null)
    setIsAuthenticated(false)
    navigate('/login')
    // Blacklist token on server in the background (fire and forget)
    authService.logout().catch(() => {})
  }, [navigate])


  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }, [])

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
  }
}