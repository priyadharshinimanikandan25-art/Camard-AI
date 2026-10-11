import apiClient from './api'

/**
 * Organization Service
 * Handles organization API calls
 */

/**
 * Get all organizations
 */
export const getOrganizations = async () => {
  try {
    const response = await apiClient.get('/organizations')
    return response.data
  } catch (error) {
    console.error('Get organizations error:', error)
    throw error
  }
}

/**
 * Get organization by ID
 */
export const getOrganizationById = async (id) => {
  try {
    const response = await apiClient.get(`/organizations/${id}`)
    return response.data
  } catch (error) {
    console.error('Get organization error:', error)
    throw error
  }
}

/**
 * Create new organization
 */
export const createOrganization = async (organizationData) => {
  try {
    const response = await apiClient.post('/organizations', organizationData)
    return response.data
  } catch (error) {
    console.error('Create organization error:', error)
    throw error
  }
}

/**
 * Update organization
 */
export const updateOrganization = async (id, organizationData) => {
  try {
    const response = await apiClient.put(`/organizations/${id}`, organizationData)
    return response.data
  } catch (error) {
    console.error('Update organization error:', error)
    throw error
  }
}

/**
 * Delete organization
 */
export const deleteOrganization = async (id) => {
  try {
    const response = await apiClient.delete(`/organizations/${id}`)
    return response.data
  } catch (error) {
    console.error('Delete organization error:', error)
    throw error
  }
}

export default {
  getOrganizations,
  getOrganizationById,
  createOrganization,
  updateOrganization,
  deleteOrganization,
}
