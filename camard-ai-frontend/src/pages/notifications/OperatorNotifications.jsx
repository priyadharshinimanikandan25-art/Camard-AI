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
  FaEye,
  FaVideo,
  FaAlarmExclamation,
  FaArrowRight,
  FaComments,
  FaCheckSquare,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const OperatorNotifications = () => {
  const [filterType, setFilterType] = useState('ALL')
  const [filterRead, setFilterRead] = useState('ALL')
  const [filterCategory, setFilterCategory] = useState('ALL')
  const [acknowledgedNotifications, setAcknowledgedNotifications] = useState({})

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'CRITICAL',
      category: 'THREAT',
      title: 'Fire Detection - Immediate Action Required',
      message: 'Fire alarm triggered in Building C, Floor 2. Evacuate immediately and alert emergency services.',
      time: '30 secs ago',
      read: false,
      icon: FaAlarmExclamation,
      details: {
        location: 'Building C, Floor 2',
        camera: 'CAM-C-204',
        action: 'EVACUATE',
      },
      requiresAck: true,
    },
    {
      id: 2,
      type: 'HIGH',
      category: 'THREAT',
      title: 'Unauthorized Access Detected',
      message: 'Person detected in restricted area (Basement, Server Room). Multiple failed access attempts.',
      time: '2 mins ago',
      read: false,
      icon: FaExclamationTriangle,
      details: {
        location: 'Basement',
        camera: 'CAM-B-001',
        attempts: 3,
      },
      requiresAck: true,
    },
    {
      id: 3,
      type: 'HIGH',
      category: 'INCIDENT',
      title: 'Crowd Detection - Building A Lobby',
      message: 'Unusual crowd gathering detected. 25+ people in confined area. Check for unusual activity.',
      time: '5 mins ago',
      read: false,
      icon: FaVideo,
      details: {
        location: 'Building A Lobby',
        camera: 'CAM-A-001',
        personCount: '25+',
      },
      requiresAck: true,
    },
    {
      id: 4,
      type: 'MEDIUM',
      category: 'NOTICE',
      title: 'Shift Change Reminder',
      message: 'Your shift ends in 30 minutes. Please hand over to the next operator.',
      time: '30 mins ago',
      read: true,
      icon: FaCheckSquare,
      details: {
        shiftEnd: '5:30 PM',
        nextOperator: 'Mike_Operator',
      },
      requiresAck: false,
    },
    {
      id: 5,
      type: 'MEDIUM',
      category: 'INCIDENT',
      title: 'Loitering Detected - Parking Lot',
      message: 'Person loitering near building entrance. Duration: 15 minutes. No movement detected.',
      time: '45 mins ago',
      read: true,
      icon: FaEye,
      details: {
        location: 'Parking Lot',
        camera: 'CAM-P-001',
        duration: '15 mins',
      },
      requiresAck: false,
    },
    {
      id: 6,
      type: 'LOW',
      category: 'UPDATE',
      title: 'Camera Status - Normal',
      message: 'CAM-D-105 is now back online. Connection restored.',
      time: '1 hour ago',
      read: true,
      icon: FaCheckCircle,
      details: {
        camera: 'CAM-D-105',
        location: 'Building D',
        status: 'Online',
      },
      requiresAck: false,
    },
    {
      id: 7,
      type: 'INFO',
      category: 'NOTICE',
      title: 'Manager Assignment Message',
      message: 'Your manager left a message: "Please pay extra attention to Building A entrances today."',
      time: '2 hours ago',
      read: true,
      icon: FaComments,
      details: {
        from: 'Manager Sarah',
        message: 'Extra watch on Building A',
      },
      requiresAck: false,
    },
    {
      id: 8,
      type: 'LOW',
      category: 'UPDATE',
      title: 'System Health - All Good',
      message: 'All cameras online and functioning normally. System operating at 100% capacity.',
      time: '3 hours ago',
      read: true,
      icon: FaCheckCircle,
      details: {
        status: 'Healthy',
        cameras: '28/28 Online',
        uptime: '100%',
      },
      requiresAck: false,
    },
  ])

  const getTypeColor = (type) => {
    switch (type) {
      case 'CRITICAL':
        return { bg: 'bg-red-700/30', text: 'text-red-200', border: 'border-red-600/60', badge: 'bg-red-600/50' }
      case 'HIGH':
        return { bg: 'bg-orange-600/30', text: 'text-orange-200', border: 'border-orange-600/60', badge: 'bg-orange-600/50' }
      case 'MEDIUM':
        return { bg: 'bg-yellow-600/20', text: 'text-yellow-200', border: 'border-yellow-600/40', badge: 'bg-yellow-600/40' }
      case 'LOW':
        return { bg: 'bg-green-600/20', text: 'text-green-200', border: 'border-green-600/40', badge: 'bg-green-600/40' }
      case 'INFO':
        return { bg: 'bg-blue-600/20', text: 'text-blue-200', border: 'border-blue-600/40', badge: 'bg-blue-600/40' }
      default:
        return { bg: 'bg-gray-600/20', text: 'text-gray-200', border: 'border-gray-600/40', badge: 'bg-gray-600/40' }
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'THREAT':
        return FaAlarmExclamation
      case 'INCIDENT':
        return FaExclamationTriangle
      case 'UPDATE':
        return FaCheckCircle
      case 'NOTICE':
        return FaCheckSquare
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
  const requiresAckCount = notifications.filter((n) => n.requiresAck && !acknowledgedNotifications[n.id]).length

  const handleMarkAsRead = (id) => {
    setNotifications(notifications.map((notif) => (notif.id === id ? { ...notif, read: true } : notif)))
    toast.success('Notification marked as read')
  }

  const handleAcknowledge = (id) => {
    setAcknowledgedNotifications({
      ...acknowledgedNotifications,
      [id]: true,
    })
    handleMarkAsRead(id)
    toast.success('Incident acknowledged!')
  }

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((notif) => ({ ...notif, read: true })))
    toast.success('All notifications marked as read')
  }

  const handleDelete = (id) => {
    setNotifications(notifications.filter((notif) => notif.id !== id))
    toast.success('Notification deleted')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
              <FaVideo />
              Operator Alerts & Notifications
            </h1>
            <p className="text-gray-400">Real-time threats, incidents, and operational updates</p>
          </div>
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            <FaCheckDouble />
            Mark All Read
          </button>
        </div>

        {/* Critical Alert Banner */}
        {(criticalCount > 0 || requiresAckCount > 0) && (
          <div className={`glassmorphism p-5 rounded-xl border ${criticalCount > 0 ? 'border-red-600/60 bg-red-700/20' : 'border-orange-600/60 bg-orange-700/20'} animate-pulse`}>
            <div className="flex items-center gap-4">
              <FaAlarmExclamation className={`text-3xl ${criticalCount > 0 ? 'text-red-400 animate-bounce' : 'text-orange-400'}`} />
              <div className="flex-1">
                <p className={`font-bold text-lg ${criticalCount > 0 ? 'text-red-300' : 'text-orange-300'}`}>
                  {requiresAckCount} Incident(s) Require Your Attention!
                </p>
                <p className={criticalCount > 0 ? 'text-red-400/70' : 'text-orange-400/70'}>
                  {criticalCount > 0 ? 'Critical threat detected - Immediate action needed' : 'High priority incidents - Please acknowledge'}
                </p>
              </div>
              <FaArrowRight className={criticalCount > 0 ? 'text-red-400' : 'text-orange-400'} />
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Alert Level</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-green-500/50 transition-colors"
              >
                <option value="ALL">All Levels</option>
                <option value="CRITICAL">🔴 Critical - Immediate</option>
                <option value="HIGH">🟠 High - Urgent</option>
                <option value="MEDIUM">🟡 Medium - Important</option>
                <option value="LOW">🟢 Low - Notice</option>
                <option value="INFO">🔵 Info</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-green-500/50 transition-colors"
              >
                <option value="ALL">All Categories</option>
                <option value="THREAT">🚨 Threats</option>
                <option value="INCIDENT">📹 Incidents</option>
                <option value="NOTICE">📢 Notices</option>
                <option value="UPDATE">✅ Updates</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Status</label>
              <select
                value={filterRead}
                onChange={(e) => setFilterRead(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-green-500/50 transition-colors"
              >
                <option value="ALL">All Notifications</option>
                <option value="UNREAD">Unread Only</option>
                <option value="READ">Read Only</option>
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-sm font-medium mb-2 block">Quick Stats</label>
              <div className="flex gap-2">
                <div className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg font-bold text-sm flex-1 text-center">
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
          {criticalCount > 0 && (
            <div className="glassmorphism p-4 rounded-xl border border-red-600/60 bg-red-700/20 animate-pulse">
              <div className="flex items-center justify-between mb-2">
                <span className="text-red-400 text-xs uppercase font-bold">Critical</span>
                <FaAlarmExclamation className="text-red-400 animate-bounce" />
              </div>
              <p className="text-2xl font-bold text-red-300">{criticalCount}</p>
            </div>
          )}
          {highCount > 0 && (
            <div className="glassmorphism p-4 rounded-xl border border-orange-600/40 bg-orange-600/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-orange-400 text-xs uppercase">High</span>
                <FaExclamationTriangle className="text-orange-400" />
              </div>
              <p className="text-2xl font-bold text-orange-300">{highCount}</p>
            </div>
          )}
          <div className="glassmorphism p-4 rounded-xl border border-blue-600/40 bg-blue-600/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-400 text-xs uppercase">Unread</span>
              <FaBell className="text-blue-400 animate-pulse" />
            </div>
            <p className="text-2xl font-bold text-blue-300">{unreadCount}</p>
          </div>
          <div className={`glassmorphism p-4 rounded-xl border ${requiresAckCount > 0 ? 'border-yellow-600/40 bg-yellow-600/10' : 'border-green-600/40 bg-green-600/10'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs uppercase font-semibold ${requiresAckCount > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
                Needs Ack
              </span>
              <FaCheckCircle className={requiresAckCount > 0 ? 'text-yellow-400 animate-pulse' : 'text-green-400'} />
            </div>
            <p className={`text-2xl font-bold ${requiresAckCount > 0 ? 'text-yellow-300' : 'text-green-300'}`}>{requiresAckCount}</p>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="glassmorphism p-12 rounded-xl border border-white/10 text-center">
              <FaBell className="text-6xl text-gray-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Alerts</h3>
              <p className="text-gray-400">All systems normal - stay vigilant!</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const colors = getTypeColor(notification.type)
              const Icon = notification.icon
              const CategoryIcon = getCategoryIcon(notification.category)
              const isAcknowledged = acknowledgedNotifications[notification.id]

              return (
                <div
                  key={notification.id}
                  className={`glassmorphism rounded-xl border ${colors.border} ${
                    !notification.read ? colors.bg : ''
                  } hover:bg-white/10 transition-all duration-300 overflow-hidden ${
                    notification.type === 'CRITICAL' ? 'ring-2 ring-red-500/50' : ''
                  }`}
                >
                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`p-4 ${colors.bg} rounded-lg flex-shrink-0 relative`}>
                        <Icon className={`text-2xl ${colors.text}`} />
                        {!notification.read && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className={`font-bold ${colors.text}`}>{notification.title}</h3>
                              <span className={`px-2.5 py-0.5 ${colors.badge} ${colors.text} rounded-full text-xs font-bold uppercase`}>
                                {notification.type}
                              </span>
                            </div>
                            <p className="text-gray-300 text-sm font-medium">{notification.message}</p>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 my-4 p-4 bg-white/5 rounded-lg border border-white/10">
                          {Object.entries(notification.details).map(([key, value]) => (
                            <div key={key}>
                              <p className="text-gray-500 text-xs uppercase font-semibold">{key}</p>
                              <p className="text-gray-100 font-bold text-sm">{value}</p>
                            </div>
                          ))}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between flex-wrap gap-3">
                          <div className="flex items-center gap-3 text-gray-400 text-xs font-medium">
                            <div className="flex items-center gap-1">
                              <FaClock />
                              <span>{notification.time}</span>
                            </div>
                            <span className="text-gray-600">•</span>
                            <span className="flex items-center gap-1">
                              <CategoryIcon className="text-xs" />
                              {notification.category}
                            </span>
                          </div>

                          <div className="flex gap-2 flex-wrap">
                            {notification.requiresAck && !isAcknowledged && (
                              <button
                                onClick={() => handleAcknowledge(notification.id)}
                                className="px-4 py-2 bg-green-500/30 text-green-300 border border-green-500/50 hover:bg-green-500/40 rounded-lg font-bold transition-colors flex items-center gap-2 animate-pulse"
                              >
                                <FaCheckCircle />
                                Acknowledge
                              </button>
                            )}
                            {isAcknowledged && (
                              <div className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg font-semibold flex items-center gap-2">
                                <FaCheckCircle />
                                Acknowledged
                              </div>
                            )}
                            {!notification.read && (
                              <button
                                onClick={() => handleMarkAsRead(notification.id)}
                                className="px-3 py-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-semibold transition-colors"
                              >
                                Mark Read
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

export default OperatorNotifications
