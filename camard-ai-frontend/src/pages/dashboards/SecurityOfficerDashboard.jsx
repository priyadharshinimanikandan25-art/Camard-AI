import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import {
  FaCamera,
  FaExclamationTriangle,
  FaShieldAlt,
  FaBell,
  FaCheckCircle,
  FaEye,
  FaMapMarkerAlt,
  FaClock,
  FaCircle,
  FaPlayCircle,
  FaVideo,
  FaChartLine,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'

const SecurityOfficerDashboard = () => {
  const { user } = useContext(AuthContext)

  // Mock data
  const [stats] = useState({
    assignedCameras: 24,
    activeAlerts: 8,
    todayIncidents: 15,
    emergencyAlerts: 2,
  })

  const [activeAlerts] = useState([
    {
      id: 1,
      type: 'EMERGENCY',
      camera: 'Camera-A-105',
      location: 'Building A - Parking Area',
      description: 'Unauthorized vehicle detected',
      time: '2 mins ago',
      riskLevel: 'HIGH',
      status: 'ACTIVE',
    },
    {
      id: 2,
      type: 'EMERGENCY',
      camera: 'Camera-B-203',
      location: 'Building B - Main Entrance',
      description: 'Suspicious individual detected',
      time: '5 mins ago',
      riskLevel: 'HIGH',
      status: 'ACTIVE',
    },
    {
      id: 3,
      type: 'WARNING',
      camera: 'Camera-C-301',
      location: 'Building C - Server Room',
      description: 'Motion detected after hours',
      time: '12 mins ago',
      riskLevel: 'MEDIUM',
      status: 'ACTIVE',
    },
    {
      id: 4,
      type: 'INFO',
      camera: 'Camera-D-102',
      location: 'Building D - Cafeteria',
      description: 'Crowd density threshold exceeded',
      time: '18 mins ago',
      riskLevel: 'LOW',
      status: 'ACTIVE',
    },
  ])

  const [recentIncidents] = useState([
    {
      id: 1,
      camera: 'Camera-A-105',
      location: 'Building A - Floor 3',
      incident: 'Unauthorized Access Attempt',
      time: '10:45 AM',
      status: 'RESOLVED',
      riskLevel: 'HIGH',
    },
    {
      id: 2,
      camera: 'Camera-B-203',
      location: 'Building B - Lobby',
      incident: 'Suspicious Package',
      time: '09:30 AM',
      status: 'INVESTIGATING',
      riskLevel: 'MEDIUM',
    },
    {
      id: 3,
      camera: 'Camera-C-301',
      location: 'Building C - Parking',
      incident: 'Vehicle Left Unattended',
      time: '08:15 AM',
      status: 'RESOLVED',
      riskLevel: 'LOW',
    },
  ])

  const [assignedCameras] = useState([
    {
      id: 1,
      name: 'Camera-A-105',
      location: 'Building A - Floor 3 - Room 305',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      riskScore: 85,
      lastActivity: '2 mins ago',
    },
    {
      id: 2,
      name: 'Camera-B-203',
      location: 'Building B - Floor 2 - Corridor',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      riskScore: 92,
      lastActivity: '1 min ago',
    },
    {
      id: 3,
      name: 'Camera-C-301',
      location: 'Building C - Floor 3 - Server Room',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      riskScore: 78,
      lastActivity: '5 mins ago',
    },
    {
      id: 4,
      name: 'Camera-D-102',
      location: 'Building D - Floor 1 - Reception',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      riskScore: 45,
      lastActivity: '3 mins ago',
    },
    {
      id: 5,
      name: 'Camera-E-205',
      location: 'Building E - Floor 2 - Cafeteria',
      status: 'OFFLINE',
      aiStatus: 'INACTIVE',
      riskScore: 0,
      lastActivity: '1 hour ago',
    },
    {
      id: 6,
      name: 'Camera-F-401',
      location: 'Building F - Floor 4 - Conference Room',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      riskScore: 32,
      lastActivity: '8 mins ago',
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
      case 'ONLINE':
        return 'text-green-400'
      case 'OFFLINE':
        return 'text-red-400'
      default:
        return 'text-gray-400'
    }
  }

  const getRiskScoreColor = (score) => {
    if (score >= 80) return 'text-red-400'
    if (score >= 50) return 'text-yellow-400'
    return 'text-green-400'
  }

  const handleAcknowledgeAlert = (alertId) => {
    alert(`Alert ${alertId} acknowledged`)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">
            Security Dashboard 🛡️
          </h1>
          <p className="text-gray-400">
            Monitor live cameras, respond to alerts, and manage security incidents.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Assigned Cameras */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-blue-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaCamera className="text-2xl text-blue-400" />
              </div>
              <Link
                to="/live-monitoring"
                className="text-xs text-blue-400 hover:text-cyan-400 transition-colors"
              >
                View All
              </Link>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Assigned Cameras</h3>
            <p className="text-3xl font-bold text-white">{stats.assignedCameras}</p>
          </div>

          {/* Active Alerts */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-yellow-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaBell className="text-2xl text-yellow-400" />
              </div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Active Alerts</h3>
            <p className="text-3xl font-bold text-white">{stats.activeAlerts}</p>
          </div>

          {/* Today's Incidents */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-orange-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaExclamationTriangle className="text-2xl text-orange-400" />
              </div>
              <Link
                to="/incidents"
                className="text-xs text-orange-400 hover:text-orange-300 transition-colors"
              >
                View
              </Link>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Today's Incidents</h3>
            <p className="text-3xl font-bold text-white">{stats.todayIncidents}</p>
          </div>

          {/* Emergency Alerts */}
          <div className="glassmorphism p-6 rounded-xl border border-red-500/50 hover:border-red-500 transition-all duration-300 group animate-pulse-slow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-red-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaShieldAlt className="text-2xl text-red-400" />
              </div>
              <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full animate-pulse">
                URGENT
              </span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Emergency Alerts</h3>
            <p className="text-3xl font-bold text-white">{stats.emergencyAlerts}</p>
          </div>
        </div>

        {/* Active Alerts Section */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Active Alerts</h2>
            <Link
              to="/notifications"
              className="text-primary hover:text-cyan-400 text-sm transition-colors"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border ${
                  alert.type === 'EMERGENCY'
                    ? 'bg-red-500/10 border-red-500/50'
                    : alert.type === 'WARNING'
                    ? 'bg-yellow-500/10 border-yellow-500/50'
                    : 'bg-blue-500/10 border-blue-500/50'
                } hover:scale-[1.02] transition-transform duration-300`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FaExclamationTriangle
                      className={
                        alert.type === 'EMERGENCY'
                          ? 'text-red-400'
                          : alert.type === 'WARNING'
                          ? 'text-yellow-400'
                          : 'text-blue-400'
                      }
                    />
                    <span
                      className={`text-xs font-semibold ${
                        alert.type === 'EMERGENCY'
                          ? 'text-red-400'
                          : alert.type === 'WARNING'
                          ? 'text-yellow-400'
                          : 'text-blue-400'
                      }`}
                    >
                      {alert.type}
                    </span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskColor(alert.riskLevel)}`}>
                    {alert.riskLevel}
                  </span>
                </div>

                <h3 className="text-white font-semibold mb-1">{alert.camera}</h3>
                <p className="text-gray-400 text-sm mb-2 flex items-center gap-2">
                  <FaMapMarkerAlt className="text-xs" />
                  {alert.location}
                </p>
                <p className="text-gray-300 text-sm mb-3">{alert.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-400 text-xs">
                    <FaClock />
                    <span>{alert.time}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAcknowledgeAlert(alert.id)}
                      className="px-3 py-1 bg-primary/20 text-primary hover:bg-primary/30 rounded text-xs font-semibold transition-colors"
                    >
                      Acknowledge
                    </button>
                    <Link
                      to={`/live-monitoring?camera=${alert.camera}`}
                      className="px-3 py-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded text-xs font-semibold transition-colors"
                    >
                      View Live
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Camera Monitoring Grid */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Assigned Cameras</h2>
            <Link
              to="/live-monitoring"
              className="text-primary hover:text-cyan-400 text-sm transition-colors flex items-center gap-2"
            >
              <FaPlayCircle />
              Full Screen View
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assignedCameras.map((camera) => (
              <div
                key={camera.id}
                className="glassmorphism rounded-xl border border-white/10 overflow-hidden hover:border-primary/50 transition-all duration-300 group"
              >
                {/* Camera Feed Placeholder */}
                <div className="relative h-48 bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
                  <FaVideo className="text-6xl text-gray-700 group-hover:text-primary transition-colors" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <FaCircle className={`text-xs ${getStatusColor(camera.status)} animate-pulse`} />
                    <span className={`text-xs font-semibold ${getStatusColor(camera.status)}`}>
                      {camera.status}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className="px-2 py-1 bg-black/50 text-white text-xs rounded">
                      LIVE
                    </span>
                  </div>
                  {camera.status === 'ONLINE' && (
                    <div className="absolute bottom-3 right-3">
                      <span className={`text-sm font-bold ${getRiskScoreColor(camera.riskScore)}`}>
                        Risk: {camera.riskScore}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Camera Info */}
                <div className="p-4">
                  <h3 className="text-white font-semibold mb-1">{camera.name}</h3>
                  <p className="text-gray-400 text-xs mb-3 flex items-center gap-2">
                    <FaMapMarkerAlt />
                    {camera.location}
                  </p>

                  <div className="flex items-center justify-between text-xs mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">AI Status:</span>
                      <span className={camera.aiStatus === 'ACTIVE' ? 'text-green-400' : 'text-red-400'}>
                        {camera.aiStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                      <FaClock className="text-xs" />
                      <span>{camera.lastActivity}</span>
                    </div>
                  </div>

                  <Link
                    to={`/live-monitoring?camera=${camera.name}`}
                    className="w-full btn-primary text-sm py-2 flex items-center justify-center gap-2"
                  >
                    <FaEye />
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Recent Incidents</h2>
            <Link to="/incidents" className="text-primary hover:text-cyan-400 text-sm transition-colors">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Camera</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Location</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Incident</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Time</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Risk</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <p className="text-white font-medium">{incident.camera}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-400 text-sm">{incident.location}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-300 text-sm">{incident.incident}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <FaClock className="text-xs" />
                        <span>{incident.time}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskColor(incident.riskLevel)}`}>
                        {incident.riskLevel}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          incident.status === 'RESOLVED'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {incident.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <Link
                        to={`/incidents/${incident.id}`}
                        className="text-primary hover:text-cyan-400 transition-colors flex items-center gap-2"
                      >
                        <FaEye />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default SecurityOfficerDashboard
