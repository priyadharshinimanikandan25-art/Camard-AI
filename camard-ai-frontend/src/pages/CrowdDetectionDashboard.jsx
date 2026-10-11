import { useState, useEffect, useContext, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import * as incidentService from '../services/incidentService'
import * as cameraService from '../services/cameraService'
import {
  FaSync,
  FaUsers,
  FaExclamationTriangle,
  FaCircle,
  FaCalendarAlt,
} from 'react-icons/fa'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/layout/DashboardLayout'

/**
 * Crowd Detection Dashboard
 * Displays real-time crowd detection incidents with severity filtering
 * and live camera status updates via notification context
 */
const CrowdDetectionDashboard = () => {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const { notifications } = useNotifications()

  const [incidents, setIncidents] = useState([])
  const [filteredIncidents, setFilteredIncidents] = useState([])
  const [cameras, setCameras] = useState([])
  const [cameraMap, setCameraMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [severityFilter, setSeverityFilter] = useState('ALL')

  // Load initial data
  useEffect(() => {
    fetchIncidentsAndCameras()
  }, [])

  // Listen for notification updates
  useEffect(() => {
    if (notifications.length > 0) {
      const latestNotif = notifications[0]
      // Check if it's a crowd detection notification
      if (latestNotif.type === 'CROWD_DETECTION' || latestNotif.detectedObject === 'CROWDING') {
        // Refresh incidents list to show latest
        fetchIncidentsAndCameras()
      }
    }
  }, [notifications])

  const fetchIncidentsAndCameras = useCallback(async () => {
    try {
      setLoading(true)
      
      // Fetch all incidents
      const incidentsResponse = await incidentService.getIncidents()
      if (incidentsResponse.success && Array.isArray(incidentsResponse.data)) {
        // Filter for crowd detection incidents (type CROWDING or triggeredBy CROWD_DETECTION)
        const crowdIncidents = incidentsResponse.data.filter(
          incident =>
            incident.incidentType === 'CROWDING' ||
            incident.triggeredBy === 'CROWD_DETECTION'
        )
        
        // Sort by detectedAt descending (newest first)
        crowdIncidents.sort(
          (a, b) =>
            new Date(b.detectedAt) - new Date(a.detectedAt)
        )
        
        setIncidents(crowdIncidents)
      } else {
        setIncidents([])
      }

      // Fetch cameras
      const camerasResponse = await cameraService.getAllCameras()
      if (camerasResponse.success && Array.isArray(camerasResponse.data)) {
        setCameras(camerasResponse.data)
        // Create map for quick lookup
        const map = {}
        camerasResponse.data.forEach(cam => {
          map[cam.id] = cam
        })
        setCameraMap(map)
      }
    } catch (error) {
      console.error('Error fetching incidents/cameras:', error)
      toast.error('Failed to load crowd detection data')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchIncidentsAndCameras()
    setRefreshing(false)
    toast.success('Crowd detection data refreshed')
  }, [fetchIncidentsAndCameras])

  // Filter incidents by severity
  useEffect(() => {
    let filtered = incidents

    if (severityFilter !== 'ALL') {
      filtered = filtered.filter(incident =>
        incident.riskLevel === severityFilter ||
        incident.severity === severityFilter
      )
    }

    setFilteredIncidents(filtered)
  }, [incidents, severityFilter])

  // Calculate severity counts
  const getSeverityCounts = useCallback(() => {
    return {
      ALL: incidents.length,
      HIGH: incidents.filter(i => i.riskLevel === 'CRITICAL' || i.severity === 'HIGH').length,
      MEDIUM: incidents.filter(i => i.riskLevel === 'MEDIUM' || i.severity === 'MEDIUM').length,
      LOW: incidents.filter(i => i.riskLevel === 'LOW' || i.severity === 'LOW').length,
    }
  }, [incidents])

  // Format timestamp
  const formatTimestamp = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Get severity color
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL':
      case 'HIGH':
        return 'bg-red-900/30 text-red-300 border-red-700'
      case 'MEDIUM':
        return 'bg-orange-900/30 text-orange-300 border-orange-700'
      case 'LOW':
        return 'bg-green-900/30 text-green-300 border-green-700'
      default:
        return 'bg-gray-900/30 text-gray-300 border-gray-700'
    }
  }

  // Get severity label
  const getSeverityLabel = (incident) => {
    return incident.riskLevel || incident.severity || 'MEDIUM'
  }

  const counts = getSeverityCounts()

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading crowd detection data...</p>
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
              <h1 className="text-4xl font-bold text-white mb-2">
                🚨 Crowd Detection Dashboard
              </h1>
              <p className="text-gray-400">Real-time crowd detection monitoring and analysis</p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition"
            >
              <FaSync className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {/* Severity Filter Bar */}
          <div className="flex gap-4 flex-wrap">
            {[
              { label: 'ALL', value: 'ALL', color: 'bg-gray-700' },
              { label: 'HIGH', value: 'CRITICAL', color: 'bg-red-700' },
              { label: 'MEDIUM', value: 'MEDIUM', color: 'bg-orange-700' },
              { label: 'LOW', value: 'LOW', color: 'bg-green-700' },
            ].map(filter => (
              <button
                key={filter.value}
                onClick={() => setSeverityFilter(filter.value)}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  severityFilter === filter.value
                    ? `${filter.color} text-white`
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {filter.label} ({counts[filter.value === 'CRITICAL' ? 'HIGH' : filter.value]})
              </button>
            ))}
          </div>
        </div>

        {/* No Incidents Message */}
        {filteredIncidents.length === 0 && (
          <div className="bg-gradient-to-br from-green-900/20 to-green-800/20 border border-green-700 rounded-lg p-12 text-center">
            <FaUsers className="text-4xl text-green-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Crowd Detections</h3>
            <p className="text-gray-300">
              {severityFilter === 'ALL'
                ? 'Great! No crowd detections at this moment.'
                : `No ${severityFilter.toLowerCase()} severity detections found.`}
            </p>
          </div>
        )}

        {/* Incidents Grid */}
        {filteredIncidents.length > 0 && (
          <div className="space-y-4">
            {/* Incidents Timeline */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden">
              <div className="bg-slate-700/50 px-6 py-4 border-b border-slate-600">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <FaCalendarAlt className="text-blue-400" />
                  Recent Detections
                </h2>
              </div>

              <div className="divide-y divide-slate-700">
                {filteredIncidents.map(incident => (
                  <div
                    key={incident.id}
                    onClick={() => navigate(`/incidents?incidentId=${incident.id}`)}
                    className="p-4 hover:bg-slate-700/30 cursor-pointer transition group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-white group-hover:text-blue-300 transition">
                            {cameraMap[incident.cameraId]?.cameraName || `Camera ${incident.cameraId}`}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSeverityColor(
                              getSeverityLabel(incident)
                            )}`}
                          >
                            {getSeverityLabel(incident)}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                          <div className="flex items-center gap-1">
                            <FaUsers className="text-blue-400" />
                            <span>{incident.crowdCount || 0} people detected</span>
                          </div>
                          {incident.crowdConfidence !== undefined && (
                            <div className="flex items-center gap-1">
                              <span className="text-yellow-400">●</span>
                              <span>Confidence: {incident.crowdConfidence?.toFixed(1) || 0}%</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <FaCalendarAlt className="text-gray-400" />
                            <span>{formatTimestamp(incident.detectedAt)}</span>
                          </div>
                        </div>

                        {incident.description && (
                          <p className="mt-2 text-sm text-gray-400 italic">
                            {incident.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <FaCircle
                          className={`text-sm ${
                            cameraMap[incident.cameraId]?.status === 'ONLINE'
                              ? 'text-green-400'
                              : 'text-red-400'
                          }`}
                        />
                        <span className="text-xs text-gray-400 whitespace-nowrap">
                          {cameraMap[incident.cameraId]?.status || 'UNKNOWN'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Camera Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {cameras.slice(0, 6).map(camera => {
                const cameraIncidents = incidents.filter(i => i.cameraId === camera.id)
                const latestIncident = cameraIncidents[0]

                return (
                  <div
                    key={camera.id}
                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:bg-slate-700/30 transition"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-white font-semibold">{camera.cameraName}</h3>
                        <p className="text-sm text-gray-400">{camera.location || 'No location'}</p>
                      </div>
                      <FaCircle
                        className={`text-lg ${
                          camera.status === 'ONLINE' ? 'text-green-400' : 'text-red-400'
                        }`}
                      />
                    </div>

                    {latestIncident && (
                      <div className="bg-slate-700/30 rounded p-3 text-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-gray-300">Last: {latestIncident.crowdCount} people</span>
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold border ${getSeverityColor(
                              getSeverityLabel(latestIncident)
                            )}`}
                          >
                            {getSeverityLabel(latestIncident)}
                          </span>
                        </div>
                        <p className="text-gray-400 text-xs">
                          {formatTimestamp(latestIncident.detectedAt)}
                        </p>
                      </div>
                    )}

                    {!latestIncident && (
                      <div className="bg-slate-700/30 rounded p-3 text-sm text-gray-400">
                        No detections
                      </div>
                    )}

                    <button
                      onClick={() => navigate(`/incidents?cameraId=${camera.id}`)}
                      className="mt-3 w-full text-blue-400 hover:text-blue-300 text-sm font-medium transition"
                    >
                      View Details →
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default CrowdDetectionDashboard
