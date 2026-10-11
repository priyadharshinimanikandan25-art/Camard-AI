import { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import * as incidentService from '../services/incidentService'
import * as cameraService from '../services/cameraService'
import {
  FaPlus,
  FaExclamationTriangle,
  FaClock,
  FaCheckCircle,
  FaTimes,
  FaFilter,
  FaSearch,
  FaSync,
  FaEdit,
  FaEye,
  FaChevronDown,
} from 'react-icons/fa'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/layout/DashboardLayout'

const Incidents = () => {
  const { user, token } = useContext(AuthContext)
  const navigate = useNavigate()

  const [incidents, setIncidents] = useState([])
  const [filteredIncidents, setFilteredIncidents] = useState([])
  const [cameras, setCameras] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showAcknowledgeModal, setShowAcknowledgeModal] = useState(false)
  const [showResolveModal, setShowResolveModal] = useState(false)
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [acknowledgeNotes, setAcknowledgeNotes] = useState('')
  const [resolveNotes, setResolveNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createForm, setCreateForm] = useState({
    description: '',
    incidentType: 'SUSPICIOUS_ACTIVITY',
    severity: 'MEDIUM',
    cameraId: '',
    detectedAt: new Date().toISOString().slice(0, 16),
  })

  // Fetch incidents and cameras on mount
  useEffect(() => {
    fetchIncidents()
    fetchCameras()
  }, [])

  // Filter incidents based on search and filters
  useEffect(() => {
    let filtered = incidents

    if (searchTerm) {
      filtered = filtered.filter(
        incident =>
          incident.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          incident.id?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter) {
      filtered = filtered.filter(incident => incident.status === statusFilter)
    }

    if (severityFilter) {
      filtered = filtered.filter(incident => incident.severity === severityFilter)
    }

    setFilteredIncidents(filtered)
  }, [incidents, searchTerm, statusFilter, severityFilter])

  const fetchIncidents = async () => {
    try {
      setLoading(true)
      const response = await incidentService.getIncidents()
      if (response.success) {
        setIncidents(response.data || [])
      } else {
        toast.error('Failed to fetch incidents')
      }
    } catch (error) {
      console.error('Error fetching incidents:', error)
      toast.error('Failed to fetch incidents')
    } finally {
      setLoading(false)
    }
  }

  const fetchCameras = async () => {
    try {
      const response = await cameraService.getAllCameras()
      if (response.success) {
        setCameras(response.data || [])
      }
    } catch (error) {
      console.error('Error fetching cameras:', error)
    }
  }

  const handleCreateIncident = async (e) => {
    e.preventDefault()
    if (!createForm.cameraId) {
      toast.error('Please select a camera')
      return
    }

    setSubmitting(true)
    try {
      const response = await incidentService.createIncident({
        ...createForm,
        cameraId: parseInt(createForm.cameraId),
      })

      if (response.success) {
        toast.success('Incident created successfully')
        setCreateForm({
          description: '',
          incidentType: 'SUSPICIOUS_ACTIVITY',
          severity: 'MEDIUM',
          cameraId: '',
          detectedAt: new Date().toISOString().slice(0, 16),
        })
        setShowCreateModal(false)
        await fetchIncidents()
      } else {
        toast.error(response.message || 'Failed to create incident')
      }
    } catch (error) {
      console.error('Error creating incident:', error)
      toast.error(error.response?.data?.message || 'Failed to create incident')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAcknowledgeIncident = async () => {
    if (!selectedIncident) return

    setSubmitting(true)
    try {
      const response = await incidentService.acknowledgeIncident(
        selectedIncident.id,
        acknowledgeNotes
      )

      if (response.success) {
        toast.success('Incident acknowledged')
        setShowAcknowledgeModal(false)
        setAcknowledgeNotes('')
        await fetchIncidents()
      } else {
        toast.error(response.message || 'Failed to acknowledge incident')
      }
    } catch (error) {
      console.error('Error acknowledging incident:', error)
      toast.error(error.response?.data?.message || 'Failed to acknowledge incident')
    } finally {
      setSubmitting(false)
    }
  }

  const handleResolveIncident = async () => {
    if (!selectedIncident) return

    setSubmitting(true)
    try {
      const response = await incidentService.resolveIncident(selectedIncident.id, resolveNotes)

      if (response.success) {
        toast.success('Incident resolved')
        setShowResolveModal(false)
        setResolveNotes('')
        await fetchIncidents()
      } else {
        toast.error(response.message || 'Failed to resolve incident')
      }
    } catch (error) {
      console.error('Error resolving incident:', error)
      toast.error(error.response?.data?.message || 'Failed to resolve incident')
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      NEW: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      ACKNOWLEDGED: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      RESOLVED: 'bg-green-500/20 text-green-400 border-green-500/30',
      PENDING: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    }
    return colors[status] || colors.NEW
  }

  const getSeverityColor = (severity) => {
    const colors = {
      LOW: 'bg-green-500/20 text-green-400 border-green-500/30',
      MEDIUM: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      HIGH: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/30',
    }
    return colors[severity] || colors.MEDIUM
  }

  const canCreateIncident = ['ADMIN', 'MANAGER', 'OPERATOR'].includes(user?.role)
  const canAcknowledge = ['ADMIN', 'MANAGER', 'OPERATOR', 'SECURITY OFFICER'].includes(
    user?.role
  )
  const canResolve = ['ADMIN', 'MANAGER'].includes(user?.role)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Incident Management</h1>
            <p className="text-gray-400">Monitor and manage security incidents</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setRefreshing(true)
                fetchIncidents().finally(() => setRefreshing(false))
              }}
              disabled={refreshing}
              className="btn-secondary flex items-center gap-2"
            >
              <FaSync className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
            {canCreateIncident && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <FaPlus /> Create Incident
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative md:col-span-2">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search incidents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-12 w-full"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Statuses</option>
              <option value="NEW">New</option>
              <option value="ACKNOWLEDGED">Acknowledged</option>
              <option value="RESOLVED">Resolved</option>
              <option value="PENDING">Pending</option>
            </select>

            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Severities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        </div>

        {/* Incidents Table */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : filteredIncidents.length === 0 ? (
            <div className="text-center py-12">
              <FaExclamationTriangle className="text-6xl text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No incidents found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">ID</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">
                      Description
                    </th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">
                      Type
                    </th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">
                      Severity
                    </th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">
                      Detected
                    </th>
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIncidents.map((incident) => (
                    <tr
                      key={incident.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <span className="text-white font-medium text-sm">#{incident.id}</span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-gray-300 text-sm truncate max-w-xs">
                          {incident.description}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-gray-400 text-sm capitalize">
                          {incident.incidentType?.replace(/_/g, ' ') || 'N/A'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSeverityColor(
                            incident.severity
                          )}`}
                        >
                          {incident.severity}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                            incident.status
                          )}`}
                        >
                          {incident.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                          <FaClock className="text-xs" />
                          <span>
                            {incident.detectedAt
                              ? new Date(incident.detectedAt).toLocaleDateString()
                              : 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedIncident(incident)
                              // View details could be implemented
                            }}
                            title="View Details"
                            className="text-primary hover:text-cyan-400 transition-colors"
                          >
                            <FaEye />
                          </button>
                          {canAcknowledge &&
                            (incident.status === 'NEW' || incident.status === 'PENDING') && (
                              <button
                                onClick={() => {
                                  setSelectedIncident(incident)
                                  setShowAcknowledgeModal(true)
                                }}
                                title="Acknowledge"
                                className="text-yellow-400 hover:text-yellow-300 transition-colors"
                              >
                                <FaCheckCircle />
                              </button>
                            )}
                          {canResolve && incident.status === 'ACKNOWLEDGED' && (
                            <button
                              onClick={() => {
                                setSelectedIncident(incident)
                                setShowResolveModal(true)
                              }}
                              title="Resolve"
                              className="text-green-400 hover:text-green-300 transition-colors"
                            >
                              <FaCheckCircle />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create Incident Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism p-8 rounded-xl max-w-md w-full border border-white/10 animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Create Incident</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleCreateIncident} className="space-y-4">
                <div>
                  <label className="block text-gray-300 mb-2 text-sm font-medium">
                    Description <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={createForm.description}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, description: e.target.value })
                    }
                    placeholder="Describe the incident..."
                    className="input-field h-24 resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-2 text-sm font-medium">
                    Camera <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={createForm.cameraId}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, cameraId: e.target.value })
                    }
                    className="input-field"
                    required
                  >
                    <option value="">Select a camera</option>
                    {cameras.map((camera) => (
                      <option key={camera.id} value={camera.id}>
                        {camera.cameraName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 mb-2 text-sm font-medium">
                    Incident Type
                  </label>
                  <select
                    value={createForm.incidentType}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, incidentType: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
                    <option value="UNAUTHORIZED_ACCESS">Unauthorized Access</option>
                    <option value="THEFT">Theft</option>
                    <option value="VANDALISM">Vandalism</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 mb-2 text-sm font-medium">
                    Severity
                  </label>
                  <select
                    value={createForm.severity}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, severity: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 mb-2 text-sm font-medium">
                    Detected At
                  </label>
                  <input
                    type="datetime-local"
                    value={createForm.detectedAt}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, detectedAt: e.target.value })
                    }
                    className="input-field"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {submitting ? 'Creating...' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Acknowledge Modal */}
        {showAcknowledgeModal && selectedIncident && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism p-8 rounded-xl max-w-md w-full border border-white/10 animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Acknowledge Incident</h2>
                <button
                  onClick={() => {
                    setShowAcknowledgeModal(false)
                    setAcknowledgeNotes('')
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  <FaTimes />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAcknowledgeIncident()
                }}
                className="space-y-4"
              >
                <div>
                  <p className="text-gray-300 mb-4">
                    Incident: <span className="font-semibold">{selectedIncident.description}</span>
                  </p>
                  <label className="block text-gray-300 mb-2 text-sm font-medium">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={acknowledgeNotes}
                    onChange={(e) => setAcknowledgeNotes(e.target.value)}
                    placeholder="Add any notes..."
                    className="input-field h-24 resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {submitting ? 'Acknowledging...' : 'Acknowledge'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAcknowledgeModal(false)
                      setAcknowledgeNotes('')
                    }}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Resolve Modal */}
        {showResolveModal && selectedIncident && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism p-8 rounded-xl max-w-md w-full border border-white/10 animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Resolve Incident</h2>
                <button
                  onClick={() => {
                    setShowResolveModal(false)
                    setResolveNotes('')
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  <FaTimes />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleResolveIncident()
                }}
                className="space-y-4"
              >
                <div>
                  <p className="text-gray-300 mb-4">
                    Incident: <span className="font-semibold">{selectedIncident.description}</span>
                  </p>
                  <label className="block text-gray-300 mb-2 text-sm font-medium">
                    Resolution Notes <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={resolveNotes}
                    onChange={(e) => setResolveNotes(e.target.value)}
                    placeholder="Describe the resolution..."
                    className="input-field h-24 resize-none"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting || !resolveNotes.trim()}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {submitting ? 'Resolving...' : 'Resolve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowResolveModal(false)
                      setResolveNotes('')
                    }}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Incidents
