import { useState } from 'react'
import {
  FaVideo,
  FaExpand,
  FaCircle,
  FaMapMarkerAlt,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaExclamationTriangle,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'

const LiveMonitoring = () => {
  const [selectedCamera, setSelectedCamera] = useState(null)
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'fullscreen'
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')

  const [cameras] = useState([
    {
      id: 1,
      name: 'Camera-A-105',
      location: 'Building A - Floor 3 - Room 305',
      status: 'ONLINE',
      aiDetection: 'ACTIVE',
      riskScore: 85,
      department: 'Security',
    },
    {
      id: 2,
      name: 'Camera-B-203',
      location: 'Building B - Floor 2 - Corridor',
      status: 'ONLINE',
      aiDetection: 'ACTIVE',
      riskScore: 92,
      department: 'Operations',
    },
    {
      id: 3,
      name: 'Camera-C-301',
      location: 'Building C - Floor 3 - Server Room',
      status: 'ONLINE',
      aiDetection: 'ACTIVE',
      riskScore: 78,
      department: 'IT',
    },
    {
      id: 4,
      name: 'Camera-D-102',
      location: 'Building D - Floor 1 - Reception',
      status: 'ONLINE',
      aiDetection: 'ACTIVE',
      riskScore: 45,
      department: 'Admin',
    },
    {
      id: 5,
      name: 'Camera-E-205',
      location: 'Building E - Floor 2 - Cafeteria',
      status: 'OFFLINE',
      aiDetection: 'INACTIVE',
      riskScore: 0,
      department: 'Facilities',
    },
    {
      id: 6,
      name: 'Camera-F-401',
      location: 'Building F - Floor 4 - Conference Room',
      status: 'ONLINE',
      aiDetection: 'ACTIVE',
      riskScore: 32,
      department: 'HR',
    },
    {
      id: 7,
      name: 'Camera-G-101',
      location: 'Building G - Floor 1 - Main Entrance',
      status: 'ONLINE',
      aiDetection: 'ACTIVE',
      riskScore: 67,
      department: 'Security',
    },
    {
      id: 8,
      name: 'Camera-H-203',
      location: 'Building H - Floor 2 - Parking Area',
      status: 'ONLINE',
      aiDetection: 'ACTIVE',
      riskScore: 54,
      department: 'Security',
    },
  ])

  const filteredCameras = cameras.filter((camera) => {
    const matchesSearch =
      camera.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      camera.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      camera.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'ALL' || camera.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const getStatusColor = (status) => {
    return status === 'ONLINE' ? 'text-green-400' : 'text-red-400'
  }

  const getRiskScoreColor = (score) => {
    if (score >= 80) return 'text-red-400'
    if (score >= 50) return 'text-yellow-400'
    return 'text-green-400'
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Live Monitoring</h1>
            <p className="text-gray-400">Real-time camera surveillance and AI detection</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('fullscreen')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                viewMode === 'fullscreen'
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              Fullscreen
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search by camera name, location, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            <div className="flex items-center gap-2">
              <FaFilter className="text-gray-500" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
              >
                <option value="ALL">All Status</option>
                <option value="ONLINE">Online</option>
                <option value="OFFLINE">Offline</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Cameras</span>
              <FaVideo className="text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">{cameras.length}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Online</span>
              <FaCheckCircle className="text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter((c) => c.status === 'ONLINE').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">High Risk</span>
              <FaExclamationTriangle className="text-red-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter((c) => c.riskScore >= 80).length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">AI Active</span>
              <FaCircle className="text-cyan-400 animate-pulse" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter((c) => c.aiDetection === 'ACTIVE').length}
            </p>
          </div>
        </div>

        {/* Camera Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCameras.map((camera) => (
            <div
              key={camera.id}
              className="glassmorphism rounded-xl border border-white/10 overflow-hidden hover:border-primary/50 transition-all duration-300 cursor-pointer"
              onClick={() => setSelectedCamera(camera)}
            >
              {/* Video Feed Placeholder */}
              <div className="relative h-48 bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
                <FaVideo className="text-6xl text-gray-700" />
                
                {/* Status Indicator */}
                <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1 bg-black/50 rounded-lg backdrop-blur-sm">
                  <FaCircle className={`text-xs animate-pulse ${getStatusColor(camera.status)}`} />
                  <span className={`text-xs font-semibold ${getStatusColor(camera.status)}`}>
                    {camera.status}
                  </span>
                </div>

                {/* LIVE Badge */}
                {camera.status === 'ONLINE' && (
                  <div className="absolute top-3 right-3 px-2 py-1 bg-red-500 text-white text-xs font-bold rounded animate-pulse">
                    LIVE
                  </div>
                )}

                {/* Risk Score */}
                {camera.status === 'ONLINE' && (
                  <div className="absolute bottom-3 right-3 px-3 py-1 bg-black/50 rounded-lg backdrop-blur-sm">
                    <span className={`text-sm font-bold ${getRiskScoreColor(camera.riskScore)}`}>
                      Risk: {camera.riskScore}%
                    </span>
                  </div>
                )}

                {/* Fullscreen Button */}
                <button className="absolute bottom-3 left-3 p-2 bg-black/50 hover:bg-black/70 rounded-lg backdrop-blur-sm transition-colors">
                  <FaExpand className="text-white" />
                </button>
              </div>

              {/* Camera Info */}
              <div className="p-4">
                <h3 className="text-white font-semibold mb-2">{camera.name}</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-400">
                    <FaMapMarkerAlt className="text-primary" />
                    <span>{camera.location}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">AI Detection:</span>
                    <span
                      className={
                        camera.aiDetection === 'ACTIVE' ? 'text-green-400 font-semibold' : 'text-red-400'
                      }
                    >
                      {camera.aiDetection}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Department:</span>
                    <span className="text-cyan-400 font-semibold">{camera.department}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Camera Detail Modal */}
        {selectedCamera && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism rounded-xl border border-white/10 max-w-6xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedCamera.name}</h2>
                  <p className="text-gray-400 text-sm">{selectedCamera.location}</p>
                </div>
                <button
                  onClick={() => setSelectedCamera(null)}
                  className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
              <div className="p-6">
                {/* Large Video Feed */}
                <div className="relative h-96 bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl flex items-center justify-center mb-6">
                  <FaVideo className="text-9xl text-gray-700" />
                  <div className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-sm font-bold rounded animate-pulse">
                    LIVE
                  </div>
                  <div className="absolute bottom-4 right-4 px-4 py-2 bg-black/50 rounded-lg backdrop-blur-sm">
                    <span className={`text-xl font-bold ${getRiskScoreColor(selectedCamera.riskScore)}`}>
                      Risk Score: {selectedCamera.riskScore}%
                    </span>
                  </div>
                </div>

                {/* Camera Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glassmorphism p-4 rounded-xl border border-white/10">
                    <h3 className="text-white font-semibold mb-3">Camera Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Status:</span>
                        <span className={getStatusColor(selectedCamera.status)}>
                          {selectedCamera.status}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">AI Detection:</span>
                        <span className="text-green-400">{selectedCamera.aiDetection}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Department:</span>
                        <span className="text-white">{selectedCamera.department}</span>
                      </div>
                    </div>
                  </div>

                  <div className="glassmorphism p-4 rounded-xl border border-white/10">
                    <h3 className="text-white font-semibold mb-3">Detection Stats</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Today's Detections:</span>
                        <span className="text-white font-semibold">24</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">High Risk Alerts:</span>
                        <span className="text-red-400 font-semibold">3</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Last Activity:</span>
                        <span className="text-white">2 mins ago</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default LiveMonitoring
