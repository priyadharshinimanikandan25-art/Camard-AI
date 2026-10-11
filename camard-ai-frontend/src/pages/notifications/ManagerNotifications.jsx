import { useState } from 'react'
import {
  FaBell,
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTrash,
  FaClock,
  FaFilter,
  FaCheckDouble,
  FaClipboardList,
  FaUsers,
  FaCamera,
  FaArrowRight,
  FaChartBar,
  FaCheckSquare,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const ManagerNotifications = () => {
  const [filterType, setFilterType] = useState('ALL')
  const [filterRead, setFilterRead] = useState('ALL')
  const [filterCategory, setFilterCategory] = useState('ALL')
  const [notificationActions, setNotificationActions] = useState({})

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'HIGH',
      category: 'INCIDENT',
      title: 'Multiple Incidents in Building A',
      message: 'High-risk incidents detected: 3 unauthorized access attempts, 1 fire alarm',
      time: '2 mins ago',
      read: false,
      icon: FaExclamationTriangle,
      details: {
        building: 'Building A',
        incidents: 4,
        camera: 'CAM-A-201',
      },
      actions: ['Review Incidents', 'Alert Team', 'Generate Report'],
    },
    {
      id: 2,
      type: 'MEDIUM',
      category: 'CAMERA',
      title: 'Camera Offline - Maintenance Required',
      message: 'Camera CAM-B-305 went offline. Last seen 15 minutes ago.',
      time: '15 mins ago',
      read: false,
      icon: FaCamera,
      details: {
        camera: 'CAM-B-305',
        location: 'Floor 3 East',
        status: 'Offline',
      },
      actions: ['Send Technician', 'Check Connection', 'Replace'],
    },
    {
      id: 3,
      type: 'HIGH',
      category: 'OPERATION',
      title: 'Operator Left Station - No Coverage',
      message: 'Operator "Sarah_Operator" logged out without assigning backup. Building C unmonitored.',
      time: '20 mins ago',
      read: false,
      icon: FaUsers,
      details: {
        operator: 'Sarah_Operator',
        location: 'Building C',
        coverage: 'None',
      },
      actions: ['Assign Backup', 'Alert Admin', 'Review Logs'],
    },
    {
      id: 4,
      type: 'MEDIUM',
      category: 'SCHEDULE',
      title: 'Daily Report Ready for Review',
      message: 'Security report for today has been generated and is ready for your review',
      time: '1 hour ago',
      read: true,
      icon: FaClipboardList,
      details: {
        date: '2026-09-23',
        incidents: 12,
        status: 'Ready',
      },
      actions: ['View Report', 'Approve', 'Download'],
    },
    {
      id: 5,
      type: 'LOW',
      category: 'TEAM',
      title: 'New Operator Assigned to Shift',
      message: 'Operator "Mike_NewOp" has been assigned to the night shift (10 PM - 6 AM)',
      time: '2 hours ago',
      read: true,
      icon: FaUsers,
      details: {
        operator: 'Mike_NewOp',
        shift: 'Night',
        hours: '10 PM - 6 AM',
      },
      actions: ['Confirm', 'View Details', 'Send Message'],
    },
    {
      id: 6,
      type: 'MEDIUM',
      category: 'INCIDENT',
      title: 'High Volume Incident Detection',
      message: 'Unusual spike in crowd detection - 12 incidents in last 30 minutes',
      time: '3 hours ago',
      read: true,
      icon: FaChartBar,
      details: {
        timeframe: 'Last 30 mins',
        incidents: 12,
        type: 'Crowd Detection',
      },
      actions: ['Investigate', 'Investigate Location', 'Check Cameras'],
    },
    {
      id: 7,
      type: 'LOW',
      category: 'SCHEDULE',
      title: 'Weekly Briefing Scheduled',
      message: 'Weekly security briefing scheduled for tomorrow at 10:00 AM',
      time: '4 hours ago',
      read: true,
      icon: FaCheckSquare,
      details: {
        date: '2026-09-24',
        time: '10:00 AM',
        location: 'Conference Room A',
      },
      actions: ['Confirm', 'Reschedule', 'Send Invite'],
    },
    {
      id: 8,
      type: 'INFO',
      category: 'SYSTEM',
      title: 'Camera Coverage Analysis Complete',
      message: 'Monthly camera coverage analysis shows 98.5% uptime across all locations',
      time: '1 day ago',
      read: true,
      icon: FaInfoCircle,
      details: {
        uptime: '98.5%',
        cameras: 28,
        issues: 1,
      },
      actions: ['View Details', 'Share Report'],
    },
  ])

  const getTypeColor = (type) => {
    switch (type) {
      case 'HIGH':
        return { bg: 'bg-red-600/20', text: 'text-red-300', border: 'border-red-600/40', badge: 'bg-red-600/40' }
      case 'MEDIUM':
        return { bg: 'bg-yellow-600/20', text: 'text-yellow-300', border: 'border-yellow-600/40', badge: 'bg-yellow-600/40' }
      case 'LOW':
        return { bg: 'bg-green-600/20', text: 'text-green-300', border: 'border-green-600/40', badge: 'bg-green-600/40' }
      case 'INFO':
        return { bg: 'bg-blue-600/20', text: 'text-blue-300', border: 'border-blue-600/40', badge: 'bg-blue-600/40' }
      default:
        return { bg: 'bg-gray-600/20', text: 'text-gray-300', border: 'border-gray-600/40', badge: 'bg-gray-600/40' }
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'INCIDENT':
        return FaExclamationTriangle
      case 'CAMERA':
        return FaCamera
      case 'OPERATION':
        return FaUsers
      case 'SCHEDULE':
        return FaCheckSquare
      case 'TEAM':
        return FaUsers
      case 'SYSTEM':
        return FaInfoCircle
      default:
        return FaBell
    }
  }

  const filteredNotifications = notifications.filter((notif) => {
    const matchesType = filterType === 'ALL' || notif.type === filterType
    const matchesRead = filterRead === 'ALL' || (filterRead === 'UNREAD' && !notif.read) || (filterRead === 'READ' && notif.read)
    const matchesCategory = filterCategory === 'ALL' || notif.category === filterCategory
    return matchesType && matchesRead && matchesCategory
  })

  const unreadCount = notifications.filter((n) => !n.read).length
  const highCount = notifications.filter((n) => n.type === 'HIGH').length

  const handleMarkAsRead = (id) => {
    setNotifications(notifications.map((notif) => (notif.id === id ? { ...notif, read: true } : notif)))
    toast.success('Notification marked as read')
  }

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((notif) => ({ ...notif, read: true })))
    toast.success('All notifications marked as read')
  }

  const handleDelete = (id) => {
    setNotifications(notifications.filter((notif) => notif.id !== id))
    toast.success('Notification deleted')
  }

  const handleDeleteAll = () => {
    if (window.confirm('Are you sure you want to delete all notifications?')) {
      setNotifications([])
      toast.success('All notifications deleted')
    }
  }

  const handleAction = (notificationId, action) => {
    setNotificationActions({
      ...notificationActions,
      [notificationId]: action,
    })
    toast.success(`Action: ${action}`)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
              <FaClipboardList />
              Manager Notifications
            </h1>
            <p className="text-gray-400">Incidents, team operations, and management alerts</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <FaCheckDouble />
              Mark All Read
            </button>
            <button
              onClick={handleDeleteAll}
              className="px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <FaTrash />
              Delete All
            </button>
          </div>
        </div>

        {/* Alert Banner */}
        {highCount > 0 && (
          <div className="glassmorphism p-4 rounded-xl border border-red-600/40 bg-red-600/10">
            <div className="flex items-center gap-3">
              <FaExclamationTriangle className="text-red-400 text-xl animate-pulse" />
              <div className="flex-1">
                <p className="text-red-300 font-semibold">{highCount} High Priority Alert(s) Require Attention</p>
                <p className="text-red-400/70 text-sm">Review incidents and coordinate team response</p>
              </div>
              <FaArrowRight className="text-red-400" />
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Priority</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-yellow-500/50 transition-colors"
              >
                <option value="ALL">All Priorities</option>
                <option value="HIGH">🔴 High</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="LOW">🟢 Low</option>
                <option value="INFO">🔵 Info</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-yellow-500/50 transition-colors"
              >
                <option value="ALL">All Categories</option>
                <option value="INCIDENT">🚨 Incidents</option>
                <option value="CAMERA">📷 Cameras</option>
                <option value="OPERATION">👥 Operations</option>
                <option value="TEAM">🎯 Team</option>
                <option value="SCHEDULE">📅 Schedule</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Status</label>
              <select
                value={filterRead}
                onChange={(e) => setFilterRead(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-yellow-500/50 transition-colors"
              >
                <option value="ALL">All Notifications</option>
                <option value="UNREAD">Unread Only</option>
                <option value="READ">Read Only</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Summary</label>
              <div className="px-3 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg font-semibold text-sm text-center">
                {unreadCount} Unread
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glassmorphism p-4 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-xs uppercase">Total</span>
              <FaBell className="text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white">{notifications.length}</p>
          </div>
          <div className="glassmorphism p-4 rounded-xl border border-red-600/40 bg-red-600/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-red-400 text-xs uppercase">High Priority</span>
              <FaExclamationTriangle className="text-red-400 animate-pulse" />
            </div>
            <p className="text-2xl font-bold text-red-300">{highCount}</p>
          </div>
          <div className="glassmorphism p-4 rounded-xl border border-blue-600/40 bg-blue-600/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-400 text-xs uppercase">Unread</span>
              <FaBell className="text-blue-400 animate-pulse" />
            </div>
            <p className="text-2xl font-bold text-blue-300">{unreadCount}</p>
          </div>
          <div className="glassmorphism p-4 rounded-xl border border-green-600/40 bg-green-600/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-green-400 text-xs uppercase">Incidents</span>
              <FaChartBar className="text-green-400" />
            </div>
            <p className="text-2xl font-bold text-green-300">
              {notifications.filter((n) => n.category === 'INCIDENT').length}
            </p>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="glassmorphism p-12 rounded-xl border border-white/10 text-center">
              <FaBell className="text-6xl text-gray-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">All Caught Up</h3>
              <p className="text-gray-400">No notifications in this category at the moment</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const colors = getTypeColor(notification.type)
              const Icon = notification.icon
              const CategoryIcon = getCategoryIcon(notification.category)
              const action = notificationActions[notification.id]

              return (
                <div
                  key={notification.id}
                  className={`glassmorphism rounded-xl border ${colors.border} ${
                    !notification.read ? 'bg-white/5' : ''
                  } hover:bg-white/10 transition-all duration-300 overflow-hidden`}
                >
                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`p-3 ${colors.bg} rounded-lg flex-shrink-0`}>
                        <Icon className={`text-2xl ${colors.text}`} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="text-white font-semibold">{notification.title}</h3>
                              <span className={`px-2 py-0.5 ${colors.badge} ${colors.text} rounded-full text-xs font-bold uppercase`}>
                                {notification.type}
                              </span>
                            </div>
                            <p className="text-gray-400 text-sm">{notification.message}</p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse flex-shrink-0 mt-1"></div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 my-4 p-3 bg-white/5 rounded-lg border border-white/10">
                          {Object.entries(notification.details).map(([key, value]) => (
                            <div key={key}>
                              <p className="text-gray-500 text-xs uppercase">{key}</p>
                              <p className="text-gray-200 font-semibold text-sm">{value}</p>
                            </div>
                          ))}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between flex-wrap gap-3">
                          <div className="flex items-center gap-2 text-gray-500 text-xs">
                            <FaClock />
                            <span>{notification.time}</span>
                            <span className="text-gray-600">•</span>
                            <span className="flex items-center gap-1">
                              <CategoryIcon className="text-xs" />
                              {notification.category}
                            </span>
                          </div>

                          <div className="flex gap-2 flex-wrap">
                            {notification.actions.map((actionText) => (
                              <button
                                key={actionText}
                                onClick={() => handleAction(notification.id, actionText)}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                  action === actionText
                                    ? 'bg-green-500/30 text-green-400 border border-green-500/50'
                                    : 'bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10'
                                }`}
                              >
                                {action === actionText ? '✓ ' : ''}{actionText}
                              </button>
                            ))}
                            {!notification.read && (
                              <button
                                onClick={() => handleMarkAsRead(notification.id)}
                                className="px-3 py-1 bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 rounded-lg text-xs font-semibold transition-colors"
                              >
                                <FaCheckCircle className="inline mr-1" />
                                Read
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(notification.id)}
                              className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-semibold transition-colors"
                            >
                              <FaTrash className="inline" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ManagerNotifications
