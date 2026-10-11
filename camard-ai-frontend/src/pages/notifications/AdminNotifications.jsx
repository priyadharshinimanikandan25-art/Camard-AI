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
  FaUserShield,
  FaServer,
  FaShieldAlt,
  FaArrowRight,
  FaDownload,
  FaEnvelope,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const AdminNotifications = () => {
  const [filterType, setFilterType] = useState('ALL')
  const [filterRead, setFilterRead] = useState('ALL')
  const [filterCategory, setFilterCategory] = useState('ALL')
  const [notificationActions, setNotificationActions] = useState({})

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'CRITICAL',
      category: 'SECURITY',
      title: 'Security Breach Attempt',
      message: 'Unauthorized access attempt from unknown IP 192.168.1.105 - Multiple failed login attempts',
      time: '1 min ago',
      read: false,
      icon: FaExclamationTriangle,
      details: {
        ip: '192.168.1.105',
        attempts: 5,
        source: 'Web Interface',
      },
      actions: ['View Logs', 'Block IP', 'Alert Team'],
    },
    {
      id: 2,
      type: 'HIGH',
      category: 'SYSTEM',
      title: 'Database Performance Issue',
      message: 'Database response time exceeds 2 seconds. Current load: 85%',
      time: '5 mins ago',
      read: false,
      icon: FaServer,
      details: {
        component: 'PostgreSQL',
        load: '85%',
        status: 'Monitor',
      },
      actions: ['Optimize', 'Scale Resources', 'Investigate'],
    },
    {
      id: 3,
      type: 'HIGH',
      category: 'USER',
      title: 'User Role Change Request',
      message: 'User "john_operator@camard.ai" requested role upgrade from OPERATOR to MANAGER',
      time: '10 mins ago',
      read: false,
      icon: FaUserShield,
      details: {
        user: 'john_operator@camard.ai',
        requestedRole: 'MANAGER',
        currentRole: 'OPERATOR',
      },
      actions: ['Approve', 'Deny', 'Review'],
    },
    {
      id: 4,
      type: 'MEDIUM',
      category: 'SYSTEM',
      title: 'Scheduled Backup Completed',
      message: 'Daily backup completed successfully - 2.4 GB backed up',
      time: '1 hour ago',
      read: true,
      icon: FaCheckCircle,
      details: {
        size: '2.4 GB',
        duration: '45 minutes',
        status: 'Success',
      },
      actions: ['View Details', 'Download'],
    },
    {
      id: 5,
      type: 'MEDIUM',
      category: 'SECURITY',
      title: 'API Rate Limit Exceeded',
      message: 'API rate limit exceeded for client: mobile-app-v2.1',
      time: '2 hours ago',
      read: true,
      icon: FaExclamationTriangle,
      details: {
        client: 'mobile-app-v2.1',
        requests: '1200/hour',
        limit: '1000/hour',
      },
      actions: ['Adjust Limit', 'Block', 'Monitor'],
    },
    {
      id: 6,
      type: 'INFO',
      category: 'SYSTEM',
      title: 'System Update Available',
      message: 'Spring Boot security patch v3.5.5 is now available',
      time: '3 hours ago',
      read: true,
      icon: FaInfoCircle,
      details: {
        version: '3.5.5',
        type: 'Security Patch',
        severity: 'High',
      },
      actions: ['Update', 'Schedule', 'Ignore'],
    },
    {
      id: 7,
      type: 'HIGH',
      category: 'QUOTA',
      title: 'Storage Quota Warning',
      message: 'Storage usage at 78% of total quota. Only 520 GB remaining',
      time: '4 hours ago',
      read: true,
      icon: FaExclamationTriangle,
      details: {
        used: '2.8 TB',
        total: '3.6 TB',
        remaining: '520 GB',
      },
      actions: ['Increase Quota', 'Cleanup', 'Archive'],
    },
    {
      id: 8,
      type: 'INFO',
      category: 'AUDIT',
      title: 'Compliance Report Generated',
      message: 'Monthly compliance report (August 2026) is ready for review',
      time: '1 day ago',
      read: true,
      icon: FaCheckCircle,
      details: {
        month: 'August 2026',
        incidents: 42,
        resolved: '100%',
      },
      actions: ['View Report', 'Download', 'Export'],
    },
  ])

  const getTypeColor = (type) => {
    switch (type) {
      case 'CRITICAL':
        return { bg: 'bg-red-600/20', text: 'text-red-300', border: 'border-red-600/40', badge: 'bg-red-600/40' }
      case 'HIGH':
        return { bg: 'bg-orange-600/20', text: 'text-orange-300', border: 'border-orange-600/40', badge: 'bg-orange-600/40' }
      case 'MEDIUM':
        return { bg: 'bg-yellow-600/20', text: 'text-yellow-300', border: 'border-yellow-600/40', badge: 'bg-yellow-600/40' }
      case 'INFO':
        return { bg: 'bg-blue-600/20', text: 'text-blue-300', border: 'border-blue-600/40', badge: 'bg-blue-600/40' }
      default:
        return { bg: 'bg-gray-600/20', text: 'text-gray-300', border: 'border-gray-600/40', badge: 'bg-gray-600/40' }
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'SECURITY':
        return FaShieldAlt
      case 'SYSTEM':
        return FaServer
      case 'USER':
        return FaUserShield
      case 'AUDIT':
        return FaCheckCircle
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
  const criticalCount = notifications.filter((n) => n.type === 'CRITICAL').length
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
    toast.success(`Action taken: ${action}`)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
              <FaUserShield />
              Admin Notifications
            </h1>
            <p className="text-gray-400">System-wide security, system health, and administrative alerts</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg font-semibold transition-colors flex items-center gap-2"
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

        {/* Alert Cards */}
        {criticalCount > 0 && (
          <div className="glassmorphism p-4 rounded-xl border border-red-600/40 bg-red-600/10">
            <div className="flex items-center gap-3">
              <FaExclamationTriangle className="text-red-400 text-xl animate-pulse" />
              <div className="flex-1">
                <p className="text-red-300 font-semibold">{criticalCount} CRITICAL Alert(s) Require Immediate Attention</p>
                <p className="text-red-400/70 text-sm">Review and take action to resolve security issues</p>
              </div>
              <FaArrowRight className="text-red-400" />
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Priority Level</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors"
              >
                <option value="ALL">All Levels</option>
                <option value="CRITICAL">🔴 Critical</option>
                <option value="HIGH">🟠 High</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="INFO">🔵 Info</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors"
              >
                <option value="ALL">All Categories</option>
                <option value="SECURITY">🔒 Security</option>
                <option value="SYSTEM">🖥️ System</option>
                <option value="USER">👤 User</option>
                <option value="QUOTA">📦 Quota</option>
                <option value="AUDIT">📋 Audit</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Status</label>
              <select
                value={filterRead}
                onChange={(e) => setFilterRead(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors"
              >
                <option value="ALL">All Notifications</option>
                <option value="UNREAD">Unread Only</option>
                <option value="READ">Read Only</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Status</label>
              <div className="flex gap-2">
                <div className="px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-semibold text-sm text-center flex-1">
                  {unreadCount} Unread
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="glassmorphism p-4 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-xs uppercase">Total</span>
              <FaBell className="text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white">{notifications.length}</p>
          </div>
          <div className="glassmorphism p-4 rounded-xl border border-red-600/40 bg-red-600/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-red-400 text-xs uppercase">Critical</span>
              <FaExclamationTriangle className="text-red-400 animate-pulse" />
            </div>
            <p className="text-2xl font-bold text-red-300">{criticalCount}</p>
          </div>
          <div className="glassmorphism p-4 rounded-xl border border-orange-600/40 bg-orange-600/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-orange-400 text-xs uppercase">High</span>
              <FaExclamationTriangle className="text-orange-400" />
            </div>
            <p className="text-2xl font-bold text-orange-300">{highCount}</p>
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
              <span className="text-green-400 text-xs uppercase">Security</span>
              <FaShieldAlt className="text-green-400" />
            </div>
            <p className="text-2xl font-bold text-green-300">
              {notifications.filter((n) => n.category === 'SECURITY').length}
            </p>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="glassmorphism p-12 rounded-xl border border-white/10 text-center">
              <FaBell className="text-6xl text-gray-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Notifications</h3>
              <p className="text-gray-400">You're all caught up with system administration tasks!</p>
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
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-white font-semibold text-lg">{notification.title}</h3>
                              <span className={`px-2 py-0.5 ${colors.badge} ${colors.text} rounded-full text-xs font-bold uppercase`}>
                                {notification.type}
                              </span>
                            </div>
                            <p className="text-gray-400 text-sm">{notification.message}</p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse flex-shrink-0 mt-1"></div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 my-4 p-3 bg-white/5 rounded-lg border border-white/10">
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
                                className="px-3 py-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg text-xs font-semibold transition-colors"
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

export default AdminNotifications
