import { useState, useEffect, useContext, useCallback } from 'react'
import { AuthContext } from '../../context/AuthContext'
import * as incidentService from '../../services/incidentService'
import { downloadCSV, formatDateForDisplay } from '../../utils/exportUtils'
import DashboardLayout from '../../components/layout/DashboardLayout'
import {
  FaDownload,
  FaSearch,
  FaFilter,
  FaSort,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
} from 'react-icons/fa'
import toast from 'react-hot-toast'

const IncidentReport = () => {
  const { user } = useContext(AuthContext)
  const [incidents, setIncidents] = useState([])
  const [filteredIncidents, setFilteredIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [severityFilter, setSeverityFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [startDate, setStartDate] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 30)
    return date.toISOString().split('T')[0]
  })
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0])

  // Sort states
  const [sortColumn, setSortColumn] = useState('detectedAt')
  const [sortDirection, setSortDirection] = useState('desc')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  // Fetch incidents
  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await incidentService.getIncidents()
        const data = Array.isArray(response)
          ? response
          : response.data || response || []

        setIncidents(data)
      } catch (err) {
        console.error('Error fetching incidents:', err)
        setError('Failed to load incidents')
        toast.error('Failed to load incidents')
      } finally {
        setLoading(false)
      }
    }

    fetchIncidents()
  }, [])

  // Filter and sort incidents
  useEffect(() => {
    let filtered = [...incidents]

    // Date range filter
    if (startDate && endDate) {
      const start = new Date(startDate).getTime()
      const end = new Date(endDate).getTime()

      filtered = filtered.filter((incident) => {
        const incidentDate = new Date(incident.detectedAt).getTime()
        return incidentDate >= start && incidentDate <= end
      })
    }

    // Severity filter
    if (severityFilter !== 'ALL') {
      filtered = filtered.filter((incident) => {
        const severity = incident.riskLevel || incident.severity || ''
        return severity === severityFilter
      })
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((incident) => {
        const status = incident.status || ''
        return status === statusFilter
      })
    }

    // Type filter
    if (typeFilter !== 'ALL') {
      filtered = filtered.filter((incident) => {
        const type = incident.incidentType || ''
        return type === typeFilter
      })
    }

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter((incident) => {
        return (
          (incident.id && String(incident.id).toLowerCase().includes(term)) ||
          (incident.cameraName && incident.cameraName.toLowerCase().includes(term)) ||
          (incident.description && incident.description.toLowerCase().includes(term))
        )
      })
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortColumn]
      let bVal = b[sortColumn]

      if (aVal === null || aVal === undefined) aVal = ''
      if (bVal === null || bVal === undefined) bVal = ''

      if (sortColumn === 'detectedAt' || sortColumn === 'acknowledgedAt' || sortColumn === 'resolvedAt') {
        aVal = new Date(aVal).getTime()
        bVal = new Date(bVal).getTime()
      }

      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })

    setFilteredIncidents(filtered)
    setCurrentPage(1)
  }, [incidents, searchTerm, severityFilter, statusFilter, typeFilter, startDate, endDate, sortColumn, sortDirection])

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('desc')
    }
  }

  const handleExport = () => {
    if (filteredIncidents.length === 0) {
      toast.error('No incidents to export')
      return
    }

    const exportData = filteredIncidents.map((incident) => ({
      ID: incident.id,
      Camera: incident.cameraName || `Camera ${incident.cameraId}`,
      Type: incident.incidentType || '',
      Severity: incident.riskLevel || incident.severity || '',
      Status: incident.status || '',
      'Detected At': formatDateForDisplay(incident.detectedAt),
      'Acknowledged At': incident.acknowledgedAt ? formatDateForDisplay(incident.acknowledgedAt) : 'N/A',
      'Resolved At': incident.resolvedAt ? formatDateForDisplay(incident.resolvedAt) : 'N/A',
      Description: incident.description || '',
    }))

    downloadCSV(exportData, `incident-report-${new Date().toISOString().split('T')[0]}.csv`)
    toast.success('Report exported successfully')
  }

  // Pagination
  const totalPages = Math.ceil(filteredIncidents.length / itemsPerPage)
  const paginatedIncidents = filteredIncidents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const getSeverityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
      case 'HIGH':
        return 'text-red-400 bg-red-900/20'
      case 'MEDIUM':
        return 'text-yellow-400 bg-yellow-900/20'
      case 'LOW':
        return 'text-green-400 bg-green-900/20'
      default:
        return 'text-gray-400 bg-gray-900/20'
    }
  }

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'RESOLVED':
        return <FaCheckCircle className="text-green-400" />
      case 'ACKNOWLEDGED':
        return <FaClock className="text-yellow-400" />
      case 'PENDING':
        return <FaExclamationTriangle className="text-red-400" />
      default:
        return <FaClock className="text-gray-400" />
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading incidents...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
                <FaExclamationTriangle className="text-yellow-400" />
                Incident Reports
              </h1>
              <p className="text-gray-400">Comprehensive incident history and analysis</p>
            </div>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
            >
              <FaDownload />
              Export CSV
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FaFilter className="text-gray-400" />
            <h2 className="text-lg font-semibold text-white">Filters</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Search</label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  placeholder="Camera, incident ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Severity */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Severity</label>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="ALL">All</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="ALL">All</option>
                <option value="PENDING">Pending</option>
                <option value="ACKNOWLEDGED">Acknowledged</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="ALL">All</option>
                <option value="CROWDING">Crowding</option>
                <option value="LOITERING">Loitering</option>
                <option value="ANOMALY">Anomaly</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-700/50 border-b border-slate-700">
                  <th className="px-6 py-4 text-left">
                    <button
                      onClick={() => handleSort('id')}
                      className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      ID {sortColumn === 'id' && <FaSort />}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button
                      onClick={() => handleSort('cameraName')}
                      className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      Camera {sortColumn === 'cameraName' && <FaSort />}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button
                      onClick={() => handleSort('incidentType')}
                      className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      Type {sortColumn === 'incidentType' && <FaSort />}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button
                      onClick={() => handleSort('severity')}
                      className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      Severity {sortColumn === 'severity' && <FaSort />}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button
                      onClick={() => handleSort('status')}
                      className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      Status {sortColumn === 'status' && <FaSort />}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button
                      onClick={() => handleSort('detectedAt')}
                      className="flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
                    >
                      Detected {sortColumn === 'detectedAt' && <FaSort />}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Acknowledged</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Resolved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {paginatedIncidents.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <p className="text-gray-400">No incidents found</p>
                    </td>
                  </tr>
                ) : (
                  paginatedIncidents.map((incident) => (
                    <tr key={incident.id} className="hover:bg-slate-700/30 transition">
                      <td className="px-6 py-4 text-sm text-white">{incident.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-300">{incident.cameraName || `Camera ${incident.cameraId}`}</td>
                      <td className="px-6 py-4 text-sm text-gray-300">{incident.incidentType || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getSeverityColor(
                            incident.riskLevel || incident.severity
                          )}`}
                        >
                          {incident.riskLevel || incident.severity || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(incident.status)}
                          <span className="text-gray-300">{incident.status || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {formatDateForDisplay(incident.detectedAt)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {incident.acknowledgedAt ? formatDateForDisplay(incident.acknowledgedAt) : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {incident.resolvedAt ? formatDateForDisplay(incident.resolvedAt) : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-700 bg-slate-900/50">
              <div className="text-sm text-gray-400">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredIncidents.length)} of{' '}
                {filteredIncidents.length} incidents
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded-lg transition"
                >
                  Previous
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 rounded-lg transition ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white rounded-lg transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default IncidentReport
