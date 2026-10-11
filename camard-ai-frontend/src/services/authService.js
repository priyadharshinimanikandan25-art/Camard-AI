import apiClient from './api'

/**
 * Auth Service
 * Handles authentication API calls
 */

/**
 * Register a new user
 */
export const register = async (fullName, email, password, phoneNumber, role, organizationName, department) => {
  try {
    const response = await apiClient.post('/auth/register', {
      fullName,
      email,
      password,
      confirmPassword: password,
      phoneNumber: phoneNumber || null,
      role: role || 'VIEWER',
      organizationName: organizationName || 'Default Org',
      department: department || null,
    })
    return response.data
  } catch (error) {
    console.error('Register error:', error)
    throw error
  }
}

/**
 * Login with email and password
 */
export const login = async (email, password) => {
  try {
    const response = await apiClient.post('/auth/login', {
      email,
      password,
    })
    return response.data
  } catch (error) {
    console.error('Login error:', error)
    throw error
  }
}

/**
 * Logout (client-side only, backend doesn't require it)
 */
export const logout = () => {
  localStorage.removeItem('authToken')
  localStorage.removeItem('user')
}

export default {
  register,
  login,
  logout,
}
