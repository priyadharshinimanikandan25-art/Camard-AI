import { createContext, useState, useEffect } from 'react'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser && token) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [token])

  const login = (userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', authToken)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }

  const getDashboardPath = (role) => {
    const paths = {
      ADMIN: '/dashboard/admin',
      'SECURITY OFFICER': '/dashboard/security officer',
      MANAGER: '/dashboard/manager',
      OPERATOR: '/dashboard/operator',
      VIEWER: '/dashboard/viewer',
    }
    return paths[role] || '/login'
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
