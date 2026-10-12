import { createContext, useState, useEffect } from 'react'
import * as userService from '../services/userService'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('authToken'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('authToken')
      const storedUser = localStorage.getItem('user')

      if (storedToken && storedUser) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = (userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('authToken', authToken)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('user')
    localStorage.removeItem('authToken')
  }

  const getDashboardPath = (role) => {
    const paths = {
      SUPER_ADMIN: '/dashboard/superadmin',
      ADMIN: '/dashboard/admin',
      SECURITY_OFFICER: '/dashboard/securityofficer',
      MANAGER: '/dashboard/manager',
      OPERATOR: '/dashboard/operator',
      VIEWER: '/dashboard/viewer',
    }
    console.log('getDashboardPath called with role:', role)
    console.log('Available paths:', Object.keys(paths))
    console.log('Role matches:', paths[role])
    const result = paths[role] || '/dashboard/viewer'
    console.log('Returning path:', result)
    return result
  }

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    getDashboardPath,
    isAuthenticated: !!token,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
