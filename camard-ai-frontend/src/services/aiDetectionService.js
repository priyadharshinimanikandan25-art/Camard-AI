import axios from 'axios'

const API_BASE_URL = '/api/ai'

// Add request/response logging
axios.interceptors.request.use(
  config => {
    console.log('[AXIOS] Sending request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      dataSize: config.data?.length || 'N/A'
    })
    return config
  },
  error => {
    console.error('[AXIOS] Request error:', error)
    return Promise.reject(error)
  }
)

axios.interceptors.response.use(
  response => {
    console.log('[AXIOS] Response received:', {
      status: response.status,
      url: response.config.url,
      dataSize: JSON.stringify(response.data).length
    })
    return response
  },
  error => {
    console.error('[AXIOS] Response error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.message
    })
    return Promise.reject(error)
  }
)

/**
 * AI Detection Service
 * Communicates with backend Spring Boot API which proxies to Python AI Service (port 5000)
 */

/**
 * Detect violence/crowd in an image
 * @param {string} imageBase64 - Base64 encoded image
 * @param {number} threshold - Detection threshold (0-1)
 * @param {number} cameraId - Optional camera ID for database storage
 * @returns {Promise} Detection result
 */
export const detectViolence = async (imageBase64, threshold = 0.7, cameraId = null) => {
  try {
    console.log('detectViolence called with threshold:', threshold, 'cameraId:', cameraId)
    const response = await axios.post(`${API_BASE_URL}/detect/violence`, {
      image: imageBase64,
      threshold,
      cameraId,
    })
    console.log('Violence detection response:', response.data)
    return response.data
  } catch (error) {
    console.error('Violence detection error:', error.response?.data || error.message)
    throw error
  }
}

/**
 * Detect fire in an image
 * @param {string} imageBase64 - Base64 encoded image
 * @param {number} threshold - Detection threshold (0-1)
 * @param {number} cameraId - Optional camera ID for database storage
 * @returns {Promise} Detection result
 */
export const detectFire = async (imageBase64, threshold = 0.7, cameraId = null) => {
  try {
    console.log('detectFire called')
    const response = await axios.post(`${API_BASE_URL}/detect/fire`, {
      image: imageBase64,
      threshold,
      cameraId,
    })
    console.log('Fire detection response:', response.data)
    return response.data
  } catch (error) {
    console.error('Fire detection error:', error.response?.data || error.message)
    throw error
  }
}

/**
 * Detect intrusion/unauthorized person in an image
 * @param {string} imageBase64 - Base64 encoded image
 * @param {number} threshold - Detection threshold (0-1)
 * @param {number} cameraId - Optional camera ID for database storage
 * @returns {Promise} Detection result
 */
export const detectIntrusion = async (imageBase64, threshold = 0.7, cameraId = null) => {
  try {
    console.log('detectIntrusion called')
    const response = await axios.post(`${API_BASE_URL}/detect/intrusion`, {
      image: imageBase64,
      threshold,
      cameraId,
    })
    console.log('Intrusion detection response:', response.data)
    return response.data
  } catch (error) {
    console.error('Intrusion detection error:', error.response?.data || error.message)
    throw error
  }
}

/**
 * Detect all incident types in image (and save to database if camera ID provided)
 * @param {string} imageBase64 - Base64 encoded image
 * @param {number} cameraId - Camera ID for database storage
 * @returns {Promise} Combined detection results
 */
export const detectAllIncidents = async (imageBase64, cameraId = null) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/detect/all`, {
      image: imageBase64,
      cameraId,
    })
    return response.data
  } catch (error) {
    console.error('All detections error:', error)
    throw error
  }
}

/**
 * Start camera stream with AI detection
 * @param {number} cameraId - Camera ID
 * @returns {Promise} Stream start result
 */
export const startCameraStream = async (cameraId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/camera/stream/start/${cameraId}`)
    return response.data
  } catch (error) {
    console.error('Start stream error:', error)
    throw error
  }
}

/**
 * Stop camera stream
 * @param {number} cameraId - Camera ID
 * @returns {Promise} Stream stop result
 */
export const stopCameraStream = async (cameraId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/camera/stream/stop/${cameraId}`)
    return response.data
  } catch (error) {
    console.error('Stop stream error:', error)
    throw error
  }
}

/**
 * Get camera stream status
 * @param {number} cameraId - Camera ID
 * @returns {Promise} Stream status
 */
export const getCameraStreamStatus = async (cameraId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/camera/stream/status/${cameraId}`)
    return response.data
  } catch (error) {
    console.error('Get stream status error:', error)
    throw error
  }
}

/**
 * Get all active streams
 * @returns {Promise} List of active streams
 */
export const getActiveStreams = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/camera/stream/active`)
    return response.data
  } catch (error) {
    console.error('Get active streams error:', error)
    throw error
  }
}

/**
 * Convert image/video frame to base64
 * @param {Blob} blob - Image blob
 * @returns {Promise<string>} Base64 encoded string
 */
export const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      // Remove data:image/xxx;base64, prefix
      const base64 = reader.result.split(',')[1]
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

/**
 * Capture frame from video element
 * @param {HTMLVideoElement} videoElement - Video element
 * @returns {string} Base64 encoded image
 */
export const captureVideoFrame = (videoElement) => {
  const canvas = document.createElement('canvas')
  canvas.width = videoElement.videoWidth
  canvas.height = videoElement.videoHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(videoElement, 0, 0)
  // Return base64 without prefix
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1]
}

export default {
  detectViolence,
  detectFire,
  detectIntrusion,
  detectAllIncidents,
  startCameraStream,
  stopCameraStream,
  getCameraStreamStatus,
  getActiveStreams,
  blobToBase64,
  captureVideoFrame,
}
