import apiClient from './api'

/**
 * Incident Service
 * Handles incident API calls
 */

/**
 * Get all incidents
 */
export const getIncidents = async (params) => {
  try {
    const response = await apiClient.get('/incidents', { params })
    return response.data
  } catch (error) {
    console.error('Get incidents error:', error)
    throw error
  }
}

/**
 * Get incident by ID
 */
export const getIncidentById = async (id) => {
  try {
    const response = await apiClient.get(`/incidents/${id}`)
    return response.data
  } catch (error) {
    console.error('Get incident error:', error)
    throw error
  }
}

/**
 * Create new incident
 */
export const createIncident = async (incidentData) => {
  try {
    const response = await apiClient.post('/incidents', incidentData)
    return response.data
  } catch (error) {
    console.error('Create incident error:', error)
    throw error
  }
}

/**
 * Acknowledge incident
 */
export const acknowledgeIncident = async (id, notes) => {
  try {
    const response = await apiClient.post(`/incidents/${id}/acknowledge?notes=${notes || ''}`)
    return response.data
  } catch (error) {
    console.error('Acknowledge incident error:', error)
    throw error
  }
}

/**
 * Resolve incident
 */
export const resolveIncident = async (id, resolutionNotes) => {
  try {
    const response = await apiClient.post(
      `/incidents/${id}/resolve?resolutionNotes=${resolutionNotes || ''}`
    )
    return response.data
  } catch (error) {
    console.error('Resolve incident error:', error)
    throw error
  }
}

/**
 * Get incidents by status
 */
export const getIncidentsByStatus = async (status) => {
  try {
    const response = await apiClient.get(`/incidents/status/${status}`)
    return response.data
  } catch (error) {
    console.error('Get incidents by status error:', error)
    throw error
  }
}

export default {
  getIncidents,
  getIncidentById,
  createIncident,
  acknowledgeIncident,
  resolveIncident,
  getIncidentsByStatus,
}
