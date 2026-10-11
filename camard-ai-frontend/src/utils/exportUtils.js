/**
 * Export Utilities
 * Handles CSV export functionality
 */

/**
 * Download data as CSV file
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of the CSV file
 */
export const downloadCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) {
    console.warn('No data to export')
    return
  }

  // Extract headers from first object
  const headers = Object.keys(data[0])

  // Build CSV string
  let csvContent = 'data:text/csv;charset=utf-8,'
  csvContent += headers.join(',') + '\r\n'

  // Add rows with proper quote escaping
  data.forEach((row) => {
    const values = headers.map((header) => {
      const value = row[header]
      if (value === null || value === undefined) {
        return ''
      }
      
      // Convert value to string and escape quotes
      const stringValue = String(value).replace(/"/g, '""')
      
      // Quote field if it contains comma, quotes, or newlines
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue}"`
      }
      
      return stringValue
    })
    
    csvContent += values.join(',') + '\r\n'
  })

  // Create blob and trigger download
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', filename)
  link.style.display = 'none'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Format date for API params
 * @param {Date} date - Date object
 * @returns {string} - ISO date string
 */
export const formatDateForAPI = (date) => {
  if (!date) return null
  return date.toISOString().split('T')[0]
}

/**
 * Format date for display
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
export const formatDateForDisplay = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default {
  downloadCSV,
  formatDateForAPI,
  formatDateForDisplay,
}
