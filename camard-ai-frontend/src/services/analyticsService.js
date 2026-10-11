import apiClient from './api'

/**
 * Analytics Service
 * Handles analytics API calls
 */

/**
 * Get incident trends
 */
export const getIncidentTrends = async (params) => {
  try {
    const response = await apiClient.get('/api/v1/analytics/incident-trends', { params })
    return response.data
  } catch (error) {
    console.error('Get incident trends error:', error)
    throw error
  }
}

/**
 * Get crowd metrics
 */
export const getCrowdMetrics = async (params) => {
  try {
    const response = await apiClient.get('/api/v1/analytics/crowd-metrics', { params })
    return response.data
  } catch (error) {
    console.error('Get crowd metrics error:', error)
    throw error
  }
}

/**
 * Get camera status
 */
export const getCameraStatus = async (params) => {
  try {
    const response = await apiClient.get('/api/v1/analytics/camera-status', { params })
    return response.data
  } catch (error) {
    console.error('Get camera status error:', error)
    throw error
  }
}

/**
 * Get severity breakdown
 */
export const getSeverityBreakdown = async (params) => {
  try {
    const response = await apiClient.get('/api/v1/analytics/severity-breakdown', { params })
    return response.data
  } catch (error) {
    console.error('Get severity breakdown error:', error)
    throw error
  }
}

/**
 * Get detection accuracy
 */
export const getDetectionAccuracy = async (params) => {
  try {
    const response = await apiClient.get('/api/v1/analytics/detection-accuracy', { params })
    return response.data
  } catch (error) {
    console.error('Get detection accuracy error:', error)
    throw error
  }
}

/**
 * Get organization metrics
 */
export const getOrganizationMetrics = async (params) => {
  try {
    const response = await apiClient.get('/api/v1/analytics/organization-metrics', { params })
    return response.data
  } catch (error) {
    console.error('Get organization metrics error:', error)
    throw error
  }
}

export default {
  getIncidentTrends,
  getCrowdMetrics,
  getCameraStatus,
  getSeverityBreakdown,
  getDetectionAccuracy,
  getOrganizationMetrics,
}
