import { useState } from 'react'
import {
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaDownload,
  FaEye,
  FaCamera,
  FaMapMarkerAlt,
  FaClock,
  FaUser,
  FaCheckCircle,
  FaTimesCircle,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const Incidents = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRisk, setFilterRisk] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [selectedIncident, setSelectedIncident] = useState(null)

  const [incidents] = useState([
    {
      id: 1,
      incidentId: 'INC-2026-001',
      camera: 'Camera-A-105',
      location: 'Building A - Floor 3 - Room 305',
      detectedObject: 'Unauthorized Person',
      riskLevel: 'HIGH',
      status: 'INVESTIGATING',
      timestamp: '2026-08-04 10:30:45 AM',
      description: 'Unauthorized access attempt detected in restricted area',
      assignedTo: 'Security Officer',
      image: null,
    },
    {
      id: 2,
      incidentId: 'INC-2026-002',
      camera: 'Camera-B-203',
      location: 'Building B - Floor 2 - Corridor',
      detectedObject: 'Suspicious Package',
      riskLevel: 'HIGH',
      status: 'RESOLVED',
      timestamp: '2026-08-04 09:15:20 AM',
      description: 'Unattended package found in corridor, investigated and cleared',
      assignedTo: 'Security Officer',
      image: null,
    },
    {
      id: 3,
      incidentId: 'INC-2026-003',
      camera: 'Camera-C-301',
      location: 'Building C - Floor 3 - Server Room',
      detectedObject: 'Motion After Hours',
      riskLevel: 'MEDIUM',
      status: 'INVESTIGATING',
      timestamp: '2026-08-04 08:45:10 AM',
      description: 'Unusual activity detected after working hours',
      assignedTo: 'IT Security',
      image: null,
    },
    {
      id: 4,
      incidentId: 'INC-2026-004',
      camera: 'Camera-D-102',
      location: 'Building D - Floor 1 - Reception',
      detectedObject: 'Crowd Density Exceeded',
      riskLevel: 'LOW',
      status: 'RESOLVED',
      timestamp: '2026-08-04 07:30:55 AM',
      description: 'Large gathering detected at reception area',
      assignedTo: 'Facility Manager',
      image: null,
    },
    {
      id: 5,
      incidentId: 'INC-2026-005',
      camera: 'Camera-E-205',
      location: 'Building E - Floor 2 - Cafeteria',
      detectedObject: 'Slip and Fall',
      riskLevel: 'MEDIUM',
      status: 'RESOLVED',
      timestamp: '2026-08-03 06:20:30 PM',
      description: 'Person slipped in cafeteria, medical assistance provided',
      assignedTo: 'Safety Officer',
      image: null,
    },
    {
      id: 6,
      incidentId: 'INC-2026-006',
      camera: 'Camera-F-401',
      location: 'Building F - Floor 4 - Conference Room',
      detectedObject: 'Equipment Tampering',
      riskLevel: 'HIGH',
      status: 'INVESTIGATING',
      timestamp: '2026-08-03 05:10:15 PM',
      description: 'Unauthorized access to conference room equipment',
      assignedTo: 'Security Officer',
      image: null,
    },
  ])

  const getRiskColor = (level) => {
    switch (level) {
      case 'HIGH':
        return 'text-red-400 bg-red-500/20 border-red-500/50'
      case 'MEDIUM':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/50'
      case 'LOW':
        return 'text-blue-400 bg-blue-500/20 border-blue-500/50'
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/50'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'RESOLVED':
        return 'bg-green-500/20 text-green-400'
      case 'INVESTIGATING':
        return 'bg-yellow-500/20 text-yellow-400'
      case 'PENDING':
        return 'bg-orange-500/20 text-orange-400'
      case 'REJECTED':
        return 'bg-red-500/20 text-red-400'
      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.incidentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.camera.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.detectedObject.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRisk = filterRisk === 'ALL' || incident.riskLevel === filterRisk
    const matchesStatus = filterStatus === 'ALL' || incident.status === filterStatus
    return matchesSearch && matchesRisk && matchesStatus
  })

  const handleExportPDF = () => {
    toast.success('Exporting incidents to PDF...')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Incident Management</h1>
            <p className="text-gray-400">Monitor and manage security incidents</p>
          </div>
          <button onClick={handleExportPDF} className="btn-primary flex items-center gap-2">
            <FaDownload />
            Export PDF
          </button>
        </div>

        {/* Search and Filters */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search by incident ID, camera, location, or object..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            <div className="flex items-center gap-2">
              <FaFilter className="text-gray-500" />
              <select
                value={filterRisk}
                onChange={(e) => setFilterRisk(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
              >
                <option value="ALL">All Risk Levels</option>
                <option value="HIGH">High Risk</option>
                <option value="MEDIUM">Medium Risk</option>
                <option value="LOW">Low Risk</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
              >
                <option value="ALL">All Status</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="RESOLVED">Resolved</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Incidents</span>
              <FaExclamationTriangle className="text-orange-400" />
            </div>
            <p className="text-3xl font-bold text-white">{incidents.length}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">High Risk</span>
              <FaExclamationTriangle className="text-red-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {incidents.filter((i) => i.riskLevel === 'HIGH').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Investigating</span>
              <FaTimesCircle className="text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {incidents.filter((i) => i.status === 'INVESTIGATING').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Resolved</span>
              <FaCheckCircle className="text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {incidents.filter((i) => i.status === 'RESOLVED').length}
            </p>
          </div>
        </div>

        {/* Incidents Table */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Incident ID</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Camera</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Location</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Detected Object</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Risk Level</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Status</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Time</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <p className="text-white font-semibold">{incident.incidentId}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <FaCamera className="text-blue-400" />
                        <span className="text-gray-300">{incident.camera}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <FaMapMarkerAlt className="text-primary" />
                        <span>{incident.location}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-300 text-sm">{incident.detectedObject}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(incident.riskLevel)}`}>
                        {incident.riskLevel}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(incident.status)}`}>
                        {incident.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-400 text-xs">
                        <FaClock />
                        <span>{incident.timestamp}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => setSelectedIncident(incident)}
                        className="p-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg transition-colors"
                      >
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Incident Detail Modal */}
        {selectedIncident && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism rounded-xl border border-white/10 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedIncident.incidentId}</h2>
                  <p className="text-gray-400 text-sm">{selectedIncident.timestamp}</p>
                </div>
                <button
                  onClick={() => setSelectedIncident(null)}
                  className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>

              <div className="p-6">
                {/* Incident Image Placeholder */}
                <div className="relative h-64 bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl flex items-center justify-center mb-6">
                  <FaCamera className="text-6xl text-gray-700" />
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(selectedIncident.riskLevel)}`}>
                      {selectedIncident.riskLevel} RISK
                    </span>
                  </div>
                </div>

                {/* Incident Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-gray-400 text-sm">Camera</label>
                      <p className="text-white font-semibold">{selectedIncident.camera}</p>
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm">Location</label>
                      <p className="text-white">{selectedIncident.location}</p>
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm">Detected Object</label>
                      <p className="text-white font-semibold">{selectedIncident.detectedObject}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-gray-400 text-sm">Status</label>
                      <p>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedIncident.status)}`}>
                          {selectedIncident.status}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm">Assigned To</label>
                      <div className="flex items-center gap-2 text-white">
                        <FaUser className="text-primary" />
                        <span>{selectedIncident.assignedTo}</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm">Timestamp</label>
                      <p className="text-white">{selectedIncident.timestamp}</p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="glassmorphism p-4 rounded-xl border border-white/10">
                  <label className="text-gray-400 text-sm mb-2 block">Description</label>
                  <p className="text-white">{selectedIncident.description}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Incidents
