import axios from 'axios'

const API_BASE_URL = '/api/cameras'

/**
 * Camera Service
 * API calls for camera management
 */

/**
 * Get all cameras
 */
export const getAllCameras = async () => {
  try {
    const response = await axios.get(API_BASE_URL)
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
    const response = await axios.get(`${API_BASE_URL}/${id}`)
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
    const response = await axios.post(API_BASE_URL, cameraData)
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
    const response = await axios.put(`${API_BASE_URL}/${id}`, cameraData)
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
    const response = await axios.delete(`${API_BASE_URL}/${id}`)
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
    const response = await axios.put(`${API_BASE_URL}/${id}/status?status=${status}`)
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
    const response = await axios.get(`${API_BASE_URL}/status/${status}`)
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
    const response = await axios.get(`${API_BASE_URL}/stats`)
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
