import apiClient from './api'

/**
 * Camera Service
 * API calls for camera management with JWT authentication
 */

/**
 * Get all cameras
 */
export const getAllCameras = async () => {
  try {
    const response = await apiClient.get('/cameras')
    return response.data
  } catch (error) {
    console.error('Get cameras error:', error)
    throw error
  }
}

/**
 * Get camera by ID
 */
export const getCameraById = async (id) => {
  try {
    const response = await apiClient.get(`/cameras/${id}`)
    return response.data
  } catch (error) {
    console.error('Get camera error:', error)
    throw error
  }
}

/**
 * Create new camera
 */
export const createCamera = async (cameraData) => {
  try {
    const response = await apiClient.post('/cameras', cameraData)
    return response.data
  } catch (error) {
    console.error('Create camera error:', error)
    throw error
  }
}

/**
 * Update camera
 */
export const updateCamera = async (id, cameraData) => {
  try {
    const response = await apiClient.put(`/cameras/${id}`, cameraData)
    return response.data
  } catch (error) {
    console.error('Update camera error:', error)
    throw error
  }
}

/**
 * Delete camera
 */
export const deleteCamera = async (id) => {
  try {
    const response = await apiClient.delete(`/cameras/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete camera error:', error)
    throw error
  }
}

/**
 * Update camera status
 */
export const updateCameraStatus = async (id, status) => {
  try {
    const response = await apiClient.put(`/cameras/${id}/status?status=${status}`)
    return response.data
  } catch (error) {
    console.error('Update camera status error:', error)
    throw error
  }
}

/**
 * Get cameras by status
 */
export const getCamerasByStatus = async (status) => {
  try {
    const response = await apiClient.get(`/cameras/status/${status}`)
    return response.data
  } catch (error) {
    console.error('Get cameras by status error:', error)
    throw error
  }
}

/**
 * Get camera stats
 */
export const getCameraStats = async () => {
  try {
    const response = await apiClient.get('/cameras/stats')
    return response.data
  } catch (error) {
    console.error('Get camera stats error:', error)
    throw error
  }
}

export default {
  getAllCameras,
  getCameraById,
  createCamera,
  updateCamera,
  deleteCamera,
  updateCameraStatus,
  getCamerasByStatus,
  getCameraStats,
}
