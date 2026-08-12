import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import {
  FaCamera,
  FaBell,
  FaFileAlt,
  FaExclamationTriangle,
  FaEye,
  FaLock,
  FaClock,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaDownload,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'

const ViewerDashboard = () => {
  const { user } = useContext(AuthContext)

  const [stats] = useState({
    totalCameras: 128,
    todayAlerts: 15,
    notifications: 8,
    reports: 24,
  })

  const [recentAlerts] = useState([
    {
      id: 1,
      camera: 'Camera-A-105',
      location: 'Building A - Floor 3',
      type: 'Motion Detected',
      time: '10 mins ago',
      severity: 'LOW',
    },
    {
      id: 2,
      camera: 'Camera-B-203',
      location: 'Building B - Floor 2',
      type: 'Suspicious Activity',
      time: '25 mins ago',
      severity: 'MEDIUM',
    },
    {
      id: 3,
      camera: 'Camera-C-301',
      location: 'Building C - Floor 3',
      type: 'Unauthorized Access',
      time: '1 hour ago',
      severity: 'HIGH',
    },
  ])

  const [availableCameras] = useState([
    {
      id: 1,
      name: 'Camera-A-105',
      location: 'Building A - Floor 3 - Room 305',
      building: 'Building A',
      status: 'ONLINE',
    },
    {
      id: 2,
      name: 'Camera-B-203',
      location: 'Building B - Floor 2 - Corridor',
      building: 'Building B',
      status: 'ONLINE',
    },
    {
      id: 3,
      name: 'Camera-C-301',
      location: 'Building C - Floor 3 - Server Room',
      building: 'Building C',
      status: 'ONLINE',
    },
    {
      id: 4,
      name: 'Camera-D-102',
      location: 'Building D - Floor 1 - Reception',
      building: 'Building D',
      status: 'ONLINE',
    },
    {
      id: 5,
      name: 'Camera-E-205',
      location: 'Building E - Floor 2 - Cafeteria',
      building: 'Building E',
      status: 'OFFLINE',
    },
    {
      id: 6,
      name: 'Camera-F-401',
      location: 'Building F - Floor 4 - Conference Room',
      building: 'Building F',
      status: 'ONLINE',
    },
  ])

  const [availableReports] = useState([
    {
      id: 1,
      name: 'Daily Security Report',
      type: 'Daily',
      date: '2026-08-04',
      description: 'Comprehensive daily security overview',
    },
    {
      id: 2,
      name: 'Weekly Incident Summary',
      type: 'Weekly',
      date: '2026-08-03',
      description: 'Weekly analysis of all incidents',
    },
    {
      id: 3,
      name: 'Monthly Analytics Report',
      type: 'Monthly',
      date: '2026-07-31',
      description: 'Monthly performance and analytics',
    },
  ])

  const [notifications] = useState([
    {
      id: 1,
      title: 'System Maintenance Scheduled',
      message: 'Maintenance window: Tomorrow 2:00 AM - 4:00 AM',
      time: '2 hours ago',
      type: 'INFO',
    },
    {
      id: 2,
      title: 'New Report Available',
      message: 'Daily security report for 2026-08-03 is now available',
      time: '5 hours ago',
      type: 'INFO',
    },
    {
      id: 3,
      title: 'Camera Status Update',
      message: 'Camera-E-205 is currently offline',
      time: '1 day ago',
      type: 'WARNING',
    },
  ])

  const getSeverityColor = (severity) => {
    switch (severity) {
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

  const getNotificationType = (type) => {
    switch (type) {
      case 'WARNING':
        return 'text-yellow-400'
      case 'INFO':
        return 'text-blue-400'
      default:
        return 'text-gray-400'
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">
            Viewer Dashboard 👁️
          </h1>
          <p className="text-gray-400">
            Access camera feeds, view reports, and monitor security notifications (Read-only access).
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Cameras */}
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
            <h3 className="text-gray-400 text-sm mb-1">Total Cameras</h3>
            <p className="text-3xl font-bold text-white">{stats.totalCameras}</p>
            <p className="text-xs text-gray-500 mt-2">Available to view</p>
          </div>

          {/* Today's Alerts */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-orange-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaExclamationTriangle className="text-2xl text-orange-400" />
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Today's Alerts</h3>
            <p className="text-3xl font-bold text-white">{stats.todayAlerts}</p>
            <p className="text-xs text-gray-500 mt-2">Security alerts</p>
          </div>

          {/* Notifications */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-yellow-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaBell className="text-2xl text-yellow-400" />
              </div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Notifications</h3>
            <p className="text-3xl font-bold text-white">{stats.notifications}</p>
            <p className="text-xs text-gray-500 mt-2">Unread messages</p>
          </div>

          {/* Reports */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaFileAlt className="text-2xl text-purple-400" />
              </div>
              <Link
                to="/reports"
                className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
              >
                View
              </Link>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Reports</h3>
            <p className="text-3xl font-bold text-white">{stats.reports}</p>
            <p className="text-xs text-gray-500 mt-2">Available reports</p>
          </div>
        </div>

        {/* Access Notice */}
        <div className="glassmorphism p-6 rounded-xl border border-yellow-500/30 bg-yellow-500/5">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <FaLock className="text-xl text-yellow-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-2">Read-Only Access</h3>
              <p className="text-gray-400 text-sm">
                You have viewer permissions. You can view cameras, reports, and notifications but cannot make any changes
                or modifications to the system. Contact your administrator if you need additional permissions.
              </p>
            </div>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Recent Alerts</h2>
            <Link to="/notifications" className="text-primary hover:text-cyan-400 text-sm transition-colors">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="p-2 bg-orange-500/20 rounded-lg">
                    <FaExclamationTriangle className="text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-semibold">{alert.camera}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                      <FaMapMarkerAlt className="text-xs" />
                      {alert.location}
                    </p>
                    <p className="text-gray-300 text-sm mb-2">{alert.type}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <FaClock />
                      <span>{alert.time}</span>
                    </div>
                  </div>
                </div>
                <Link
                  to={`/cameras/${alert.id}`}
                  className="px-3 py-1 bg-primary/20 text-primary hover:bg-primary/30 rounded text-xs font-semibold transition-colors flex items-center gap-2"
                >
                  <FaEye />
                  View
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Available Cameras */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Available Cameras</h2>
            <Link to="/cameras" className="text-primary hover:text-cyan-400 text-sm transition-colors">
              View All Cameras
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableCameras.map((camera) => (
              <div
                key={camera.id}
                className="glassmorphism p-4 rounded-xl border border-white/10 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-white font-semibold">{camera.name}</h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      camera.status === 'ONLINE'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {camera.status}
                  </span>
                </div>

                <p className="text-gray-400 text-xs mb-1 flex items-center gap-2">
                  <FaMapMarkerAlt />
                  {camera.location}
                </p>
                <p className="text-gray-500 text-xs mb-4">{camera.building}</p>

                <Link
                  to={`/cameras/${camera.id}`}
                  className="w-full btn-primary text-sm py-2 flex items-center justify-center gap-2"
                >
                  <FaEye />
                  View Camera
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Available Reports & Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Available Reports */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Available Reports</h2>
              <Link to="/reports" className="text-primary hover:text-cyan-400 text-sm transition-colors">
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {availableReports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-500/20 rounded-lg">
                        <FaFileAlt className="text-purple-400" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold mb-1">{report.name}</h3>
                        <p className="text-gray-400 text-xs mb-2">{report.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <FaCalendarAlt />
                            <span>{report.date}</span>
                          </div>
                          <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full">
                            {report.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Link
                      to={`/reports/${report.id}`}
                      className="flex-1 px-3 py-2 bg-primary/20 text-primary hover:bg-primary/30 rounded text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <FaEye />
                      View Report
                    </Link>
                    <button className="px-3 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded text-xs font-semibold transition-colors">
                      <FaDownload />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Notifications</h2>
              <Link to="/notifications" className="text-primary hover:text-cyan-400 text-sm transition-colors">
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${getNotificationType(notification.type) === 'text-yellow-400' ? 'bg-yellow-500/20' : 'bg-blue-500/20'}`}>
                      <FaBell className={getNotificationType(notification.type)} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">{notification.title}</h3>
                      <p className="text-gray-400 text-sm mb-2">{notification.message}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <FaClock />
                        <span>{notification.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ViewerDashboard
