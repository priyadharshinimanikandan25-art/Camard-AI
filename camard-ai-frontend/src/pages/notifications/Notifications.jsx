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
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const Notifications = () => {
  const [filterType, setFilterType] = useState('ALL')
  const [filterRead, setFilterRead] = useState('ALL')

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'HIGH',
      title: 'High Risk Incident Detected',
      message: 'Unauthorized access attempt in Building A, Floor 3',
      time: '2 mins ago',
      read: false,
      icon: FaExclamationTriangle,
    },
    {
      id: 2,
      type: 'MEDIUM',
      title: 'Camera Offline Alert',
      message: 'Camera-E-205 went offline. Please check connection.',
      time: '15 mins ago',
      read: false,
      icon: FaExclamationTriangle,
    },
    {
      id: 3,
      type: 'LOW',
      title: 'System Update Completed',
      message: 'AI detection system updated to version 2.1.5',
      time: '1 hour ago',
      read: true,
      icon: FaCheckCircle,
    },
    {
      id: 4,
      type: 'INFO',
      title: 'Daily Report Generated',
      message: 'Security report for 2026-08-03 is now available',
      time: '2 hours ago',
      read: true,
      icon: FaInfoCircle,
    },
    {
      id: 5,
      type: 'HIGH',
      title: 'Emergency Alert',
      message: 'Fire alarm triggered in Building C',
      time: '3 hours ago',
      read: true,
      icon: FaExclamationTriangle,
    },
    {
      id: 6,
      type: 'MEDIUM',
      title: 'Maintenance Scheduled',
      message: 'System maintenance scheduled for tonight 2:00 AM - 4:00 AM',
      time: '5 hours ago',
      read: false,
      icon: FaInfoCircle,
    },
    {
      id: 7,
      type: 'LOW',
      title: 'New Camera Added',
      message: 'Camera-H-501 successfully registered in Building H',
      time: '1 day ago',
      read: true,
      icon: FaCheckCircle,
    },
    {
      id: 8,
      type: 'INFO',
      title: 'User Access Updated',
      message: 'Your access permissions have been updated',
      time: '1 day ago',
      read: true,
      icon: FaInfoCircle,
    },
  ])

  const getTypeColor = (type) => {
    switch (type) {
      case 'HIGH':
        return { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30' }
      case 'MEDIUM':
        return { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30' }
      case 'LOW':
        return { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' }
      case 'INFO':
        return { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' }
      default:
        return { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/30' }
    }
  }

  const filteredNotifications = notifications.filter((notif) => {
    const matchesType = filterType === 'ALL' || notif.type === filterType
    const matchesRead =
      filterRead === 'ALL' ||
      (filterRead === 'UNREAD' && !notif.read) ||
      (filterRead === 'READ' && notif.read)
    return matchesType && matchesRead
  })

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleMarkAsRead = (id) => {
    setNotifications(
      notifications.map((notif) => (notif.id === id ? { ...notif, read: true } : notif))
    )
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Notifications</h1>
            <p className="text-gray-400">
              Manage your security alerts and system notifications
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg font-semibold transition-colors flex items-center gap-2"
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

        {/* Filters */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex items-center gap-2">
              <FaFilter className="text-gray-500" />
              <span className="text-gray-400 text-sm font-medium">Filter by:</span>
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
            >
              <option value="ALL">All Types</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
              <option value="INFO">Information</option>
            </select>
            <select
              value={filterRead}
              onChange={(e) => setFilterRead(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
            >
              <option value="ALL">All Notifications</option>
              <option value="UNREAD">Unread Only</option>
              <option value="READ">Read Only</option>
            </select>
            <div className="flex-1"></div>
            <div className="px-4 py-2 bg-primary/20 text-primary rounded-lg font-semibold">
              {unreadCount} Unread
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total</span>
              <FaBell className="text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">{notifications.length}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Unread</span>
              <FaBell className="text-yellow-400 animate-pulse" />
            </div>
            <p className="text-3xl font-bold text-white">{unreadCount}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">High Priority</span>
              <FaExclamationTriangle className="text-red-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {notifications.filter((n) => n.type === 'HIGH').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Today</span>
              <FaClock className="text-cyan-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {notifications.filter((n) => n.time.includes('mins') || n.time.includes('hour')).length}
            </p>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="glassmorphism p-12 rounded-xl border border-white/10 text-center">
              <FaBell className="text-6xl text-gray-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No Notifications</h3>
              <p className="text-gray-400">You're all caught up!</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const colors = getTypeColor(notification.type)
              const Icon = notification.icon
              return (
                <div
                  key={notification.id}
                  className={`glassmorphism p-6 rounded-xl border ${colors.border} ${
                    !notification.read ? 'bg-white/5' : ''
                  } hover:bg-white/10 transition-all duration-300`}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className={`p-3 ${colors.bg} rounded-lg`}>
                      <Icon className={`text-2xl ${colors.text}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-white font-semibold mb-1">{notification.title}</h3>
                          <p className="text-gray-400 text-sm">{notification.message}</p>
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full animate-pulse ml-4"></div>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 text-gray-500 text-xs">
                            <FaClock />
                            <span>{notification.time}</span>
                          </div>
                          <span className={`px-2 py-1 ${colors.bg} ${colors.text} rounded-full text-xs font-semibold`}>
                            {notification.type}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          {!notification.read && (
                            <button
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="px-3 py-1 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2"
                            >
                              <FaCheckCircle />
                              Mark Read
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(notification.id)}
                            className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-semibold transition-colors"
                          >
                            <FaTrash />
                          </button>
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

export default Notifications
