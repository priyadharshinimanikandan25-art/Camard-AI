import apiClient from './api'

/**
 * User Service
 * Handles user profile API calls
 */

/**
 * Get current user profile
 */
export const getCurrentUser = async () => {
  try {
    const response = await apiClient.get('/users/me')
    return response.data
  } catch (error) {
    console.error('Get current user error:', error)
    throw error
  }
}

/**
 * Update user profile
 */
export const updateUserProfile = async (userData) => {
  try {
    const response = await apiClient.put('/users/me', userData)
    return response.data
  } catch (error) {
    console.error('Update user profile error:', error)
    throw error
  }
}

export default {
  getCurrentUser,
  updateUserProfile,
}
