import { useState, useContext, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import {
  FaVideo,
  FaSearch,
  FaBell,
  FaUser,
  FaSignOutAlt,
  FaTachometerAlt,
  FaCamera,
  FaMapMarkerAlt,
  FaDesktop,
  FaExclamationTriangle,
  FaBullhorn,
  FaFileAlt,
  FaChartBar,
  FaCog,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaBuilding,
  FaClock,
} from 'react-icons/fa'
import toast from 'react-hot-toast'

const DashboardLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext)
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  // Navigation items based on role
  const getNavigationItems = () => {
    const commonItems = [
      { path: `/dashboard/${user?.role?.toLowerCase()}`, icon: FaTachometerAlt, label: 'Dashboard' },
    ]

    const roleBasedItems = {
      ADMIN: [
        { path: '/cameras', icon: FaCamera, label: 'Cameras' },
        { path: '/camera-locations', icon: FaMapMarkerAlt, label: 'Camera Locations' },
        { path: '/live-monitoring', icon: FaDesktop, label: 'Live Monitoring' },
        { path: '/incidents', icon: FaExclamationTriangle, label: 'Incidents' },
        { path: '/notifications', icon: FaBullhorn, label: 'Notifications' },
        { path: '/reports', icon: FaFileAlt, label: 'Reports' },
        { path: '/analytics', icon: FaChartBar, label: 'Analytics' },
        { path: '/settings', icon: FaCog, label: 'Settings' },
      ],
      'SECURITY OFFICER': [
        { path: '/live-monitoring', icon: FaDesktop, label: 'Live Monitoring' },
        { path: '/incidents', icon: FaExclamationTriangle, label: 'Incidents' },
        { path: '/notifications', icon: FaBullhorn, label: 'Notifications' },
        { path: '/settings', icon: FaCog, label: 'Settings' },
      ],
      MANAGER: [
        { path: '/cameras', icon: FaCamera, label: 'Cameras' },
        { path: '/incidents', icon: FaExclamationTriangle, label: 'Incidents' },
        { path: '/reports', icon: FaFileAlt, label: 'Reports' },
        { path: '/analytics', icon: FaChartBar, label: 'Analytics' },
        { path: '/settings', icon: FaCog, label: 'Settings' },
      ],
      OPERATOR: [
        { path: '/cameras', icon: FaCamera, label: 'Cameras' },
        { path: '/live-monitoring', icon: FaDesktop, label: 'Live Monitoring' },
        { path: '/notifications', icon: FaBullhorn, label: 'Notifications' },
        { path: '/settings', icon: FaCog, label: 'Settings' },
      ],
      VIEWER: [
        { path: '/cameras', icon: FaCamera, label: 'Cameras' },
        { path: '/reports', icon: FaFileAlt, label: 'Reports' },
        { path: '/notifications', icon: FaBullhorn, label: 'Notifications' },
        { path: '/settings', icon: FaCog, label: 'Settings' },
      ],
    }

    return [...commonItems, ...(roleBasedItems[user?.role] || [])]
  }

  const navigationItems = getNavigationItems()

  // Mock notifications
  const notifications = [
    { id: 1, type: 'HIGH', message: 'Suspicious activity detected in Building A', time: '2 mins ago' },
    { id: 2, type: 'MEDIUM', message: 'Camera 5 went offline', time: '15 mins ago' },
    { id: 3, type: 'LOW', message: 'System backup completed', time: '1 hour ago' },
  ]

  const getNotificationColor = (type) => {
    switch (type) {
      case 'HIGH': return 'text-red-400'
      case 'MEDIUM': return 'text-yellow-400'
      case 'LOW': return 'text-blue-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-dark-card/95 backdrop-blur-xl border-b border-white/10 z-50">
        <div className="h-full px-4 flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {sidebarOpen ? <FaTimes className="text-gray-400" /> : <FaBars className="text-gray-400" />}
            </button>

            <Link to="/" className="flex items-center gap-2">
              <FaVideo className="text-2xl text-primary" />
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
                CAMARD AI
              </span>
            </Link>
          </div>

          {/* Center Section - Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search cameras, incidents, reports..."
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Date & Time */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg mr-2">
              <FaClock className="text-cyan-400" />
              <div className="text-xs">
                <div className="text-gray-400">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                <div className="text-white font-semibold">
                  {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotificationOpen(!notificationOpen)}
                className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <FaBell className="text-gray-400 text-xl" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              </button>

              {notificationOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setNotificationOpen(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-80 glassmorphism rounded-xl shadow-2xl border border-white/10 z-20">
                    <div className="p-4 border-b border-white/10">
                      <h3 className="font-semibold text-white">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-4 hover:bg-white/5 border-b border-white/5 cursor-pointer transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <FaBell className={`mt-1 ${getNotificationColor(notif.type)}`} />
                            <div className="flex-1">
                              <p className="text-sm text-gray-300">{notif.message}</p>
                              <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-white/10">
                      <Link
                        to="/notifications"
                        className="block text-center text-sm text-primary hover:text-cyan-400 transition-colors"
                      >
                        View All Notifications
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <FaUserCircle className="text-gray-400 text-2xl" />
              </button>

              {profileOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileOpen(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-72 glassmorphism rounded-xl shadow-2xl border border-white/10 z-20">
                    <div className="p-4 border-b border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary to-cyan-500 rounded-full flex items-center justify-center">
                          <FaUser className="text-white text-xl" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{user?.fullName}</h3>
                          <p className="text-xs text-gray-400">{user?.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-2">
                      <div className="p-3 mb-2 bg-white/5 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                          <FaUserCircle />
                          <span>Role</span>
                        </div>
                        <p className="text-white font-semibold">{user?.role}</p>
                      </div>

                      <div className="p-3 bg-white/5 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                          <FaBuilding />
                          <span>Organization</span>
                        </div>
                        <p className="text-white font-semibold">{user?.organizationName || 'Camard AI'}</p>
                      </div>
                    </div>

                    <div className="p-2 border-t border-white/10">
                      <Link
                        to="/settings"
                        className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        <FaCog />
                        <span>Settings</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <FaSignOutAlt />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 bottom-0 w-64 bg-dark-card/95 backdrop-blur-xl border-r border-white/10 transform transition-transform duration-300 z-40 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-primary/20 to-cyan-500/20 border border-primary/50 text-white shadow-lg shadow-primary/20'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`text-lg ${isActive ? 'text-primary' : ''}`} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Logout Button at Bottom */}
          <div className="px-3 mt-8">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <FaSignOutAlt className="text-lg" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`pt-16 transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-0'
        }`}
      >
        <div className="p-6">
          {children}
        </div>
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  )
}

export default DashboardLayout
