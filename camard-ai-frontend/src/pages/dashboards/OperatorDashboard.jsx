import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import {
  FaCamera,
  FaCheckCircle,
  FaBell,
  FaClock,
  FaVideo,
  FaCircle,
  FaMapMarkerAlt,
  FaEye,
  FaSyncAlt,
  FaExclamationTriangle,
  FaTools,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'

const OperatorDashboard = () => {
  const { user } = useContext(AuthContext)

  const [stats] = useState({
    assignedCameras: 18,
    currentStatus: 'All Systems Operational',
    notifications: 6,
    recentActivity: 12,
  })

  const [assignedCameras] = useState([
    {
      id: 1,
      name: 'Camera-A-105',
      location: 'Building A - Floor 3 - Room 305',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      lastMaintenance: '2 days ago',
      nextMaintenance: '28 days',
    },
    {
      id: 2,
      name: 'Camera-B-203',
      location: 'Building B - Floor 2 - Corridor',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      lastMaintenance: '5 days ago',
      nextMaintenance: '25 days',
    },
    {
      id: 3,
      name: 'Camera-C-301',
      location: 'Building C - Floor 3 - Server Room',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      lastMaintenance: '1 day ago',
      nextMaintenance: '29 days',
    },
    {
      id: 4,
      name: 'Camera-D-102',
      location: 'Building D - Floor 1 - Reception',
      status: 'MAINTENANCE',
      aiStatus: 'INACTIVE',
      lastMaintenance: 'Today',
      nextMaintenance: '30 days',
    },
    {
      id: 5,
      name: 'Camera-E-205',
      location: 'Building E - Floor 2 - Cafeteria',
      status: 'OFFLINE',
      aiStatus: 'INACTIVE',
      lastMaintenance: '10 days ago',
      nextMaintenance: 'Overdue',
    },
    {
      id: 6,
      name: 'Camera-F-401',
      location: 'Building F - Floor 4 - Conference Room',
      status: 'ONLINE',
      aiStatus: 'ACTIVE',
      lastMaintenance: '3 days ago',
      nextMaintenance: '27 days',
    },
  ])

  const [recentAlerts] = useState([
    {
      id: 1,
      camera: 'Camera-E-205',
      type: 'System Alert',
      message: 'Camera offline - requires immediate attention',
      time: '5 mins ago',
      priority: 'HIGH',
    },
    {
      id: 2,
      camera: 'Camera-D-102',
      type: 'Maintenance',
      message: 'Scheduled maintenance in progress',
      time: '1 hour ago',
      priority: 'MEDIUM',
    },
    {
      id: 3,
      camera: 'Camera-A-105',
      type: 'System Update',
      message: 'Firmware update completed successfully',
      time: '3 hours ago',
      priority: 'LOW',
    },
  ])

  const [recentActivities] = useState([
    {
      id: 1,
      action: 'Status Update',
      description: 'Camera-D-102 status changed to MAINTENANCE',
      time: '1 hour ago',
      user: user?.fullName,
    },
    {
      id: 2,
      action: 'Camera Check',
      description: 'Performed routine check on Camera-A-105',
      time: '2 hours ago',
      user: user?.fullName,
    },
    {
      id: 3,
      action: 'Alert Acknowledged',
      description: 'Acknowledged low battery alert for Camera-B-203',
      time: '4 hours ago',
      user: user?.fullName,
    },
    {
      id: 4,
      action: 'Maintenance',
      description: 'Completed maintenance on Camera-C-301',
      time: '1 day ago',
      user: user?.fullName,
    },
  ])

  const getStatusColor = (status) => {
    switch (status) {
      case 'ONLINE':
        return 'text-green-400 bg-green-500/20 border-green-500/50'
      case 'OFFLINE':
        return 'text-red-400 bg-red-500/20 border-red-500/50'
      case 'MAINTENANCE':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/50'
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/50'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH':
        return 'text-red-400 bg-red-500/20'
      case 'MEDIUM':
        return 'text-yellow-400 bg-yellow-500/20'
      case 'LOW':
        return 'text-blue-400 bg-blue-500/20'
      default:
        return 'text-gray-400 bg-gray-500/20'
    }
  }

  const handleUpdateStatus = (cameraId, newStatus) => {
    alert(`Camera ${cameraId} status updated to ${newStatus}`)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">
            Operator Dashboard 🔧
          </h1>
          <p className="text-gray-400">
            Monitor assigned cameras, update status, and manage maintenance activities.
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
                to="/cameras"
                className="text-xs text-blue-400 hover:text-cyan-400 transition-colors"
              >
                View All
              </Link>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Assigned Cameras</h3>
            <p className="text-3xl font-bold text-white">{stats.assignedCameras}</p>
          </div>

          {/* Current Status */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-green-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaCheckCircle className="text-2xl text-green-400" />
              </div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">System Status</h3>
            <p className="text-lg font-bold text-white">{stats.currentStatus}</p>
          </div>

          {/* Notifications */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-yellow-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaBell className="text-2xl text-yellow-400" />
              </div>
              <Link
                to="/notifications"
                className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors"
              >
                View
              </Link>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Notifications</h3>
            <p className="text-3xl font-bold text-white">{stats.notifications}</p>
          </div>

          {/* Recent Activity */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaClock className="text-2xl text-purple-400" />
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Recent Activities</h3>
            <p className="text-3xl font-bold text-white">{stats.recentActivity}</p>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4">Recent Alerts</h2>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className={`p-2 rounded-lg ${getPriorityColor(alert.priority)}`}>
                    <FaExclamationTriangle />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-semibold">{alert.camera}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getPriorityColor(alert.priority)}`}>
                        {alert.priority}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">{alert.type}: {alert.message}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <FaClock />
                      <span>{alert.time}</span>
                    </div>
                  </div>
                </div>
                <button className="px-3 py-1 bg-primary/20 text-primary hover:bg-primary/30 rounded text-xs font-semibold transition-colors">
                  View
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Assigned Cameras Grid */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Assigned Cameras</h2>
            <Link
              to="/live-monitoring"
              className="text-primary hover:text-cyan-400 text-sm transition-colors flex items-center gap-2"
            >
              <FaEye />
              Live Monitoring
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assignedCameras.map((camera) => (
              <div
                key={camera.id}
                className="glassmorphism rounded-xl border border-white/10 overflow-hidden hover:border-primary/50 transition-all duration-300"
              >
                {/* Camera Feed Placeholder */}
                <div className="relative h-40 bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
                  <FaVideo className="text-5xl text-gray-700" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <FaCircle
                      className={`text-xs animate-pulse ${
                        camera.status === 'ONLINE'
                          ? 'text-green-400'
                          : camera.status === 'MAINTENANCE'
                          ? 'text-yellow-400'
                          : 'text-red-400'
                      }`}
                    />
                    <span
                      className={`text-xs font-semibold ${
                        camera.status === 'ONLINE'
                          ? 'text-green-400'
                          : camera.status === 'MAINTENANCE'
                          ? 'text-yellow-400'
                          : 'text-red-400'
                      }`}
                    >
                      {camera.status}
                    </span>
                  </div>
                </div>

                {/* Camera Info */}
                <div className="p-4">
                  <h3 className="text-white font-semibold mb-1">{camera.name}</h3>
                  <p className="text-gray-400 text-xs mb-3 flex items-center gap-2">
                    <FaMapMarkerAlt />
                    {camera.location}
                  </p>

                  <div className="space-y-2 text-xs mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">AI Status:</span>
                      <span className={camera.aiStatus === 'ACTIVE' ? 'text-green-400' : 'text-red-400'}>
                        {camera.aiStatus}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Last Maintenance:</span>
                      <span className="text-gray-300">{camera.lastMaintenance}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Next Maintenance:</span>
                      <span
                        className={
                          camera.nextMaintenance === 'Overdue' ? 'text-red-400 font-semibold' : 'text-gray-300'
                        }
                      >
                        {camera.nextMaintenance}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(camera.id, 'MAINTENANCE')}
                      className="flex-1 px-3 py-2 bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <FaTools />
                      Maintain
                    </button>
                    <Link
                      to={`/cameras/${camera.id}`}
                      className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-2"
                    >
                      <FaEye />
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-6">Recent Activities</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Action</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Description</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">User</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentActivities.map((activity) => (
                  <tr
                    key={activity.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-500/20 rounded-lg">
                          <FaSyncAlt className="text-blue-400 text-sm" />
                        </div>
                        <span className="text-white font-medium">{activity.action}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-400 text-sm">{activity.description}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-300 text-sm">{activity.user}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <FaClock className="text-xs" />
                        <span>{activity.time}</span>
                      </div>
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

export default OperatorDashboard
