import { useState, useEffect, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import {
  FaUsers,
  FaCamera,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaShieldAlt,
  FaBell,
  FaHeartbeat,
  FaPlus,
  FaMapMarkerAlt,
  FaUserPlus,
  FaFileAlt,
  FaArrowUp,
  FaArrowDown,
  FaClock,
  FaEye,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { Line, Pie, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const SuperAdminDashboard = () => {
  const { user } = useContext(AuthContext)

  // Cleanup charts on unmount
  useEffect(() => {
    return () => {
      // Destroy all chart instances
      const chartInstances = ChartJS.instances
      if (chartInstances && Array.isArray(chartInstances)) {
        chartInstances.forEach(instance => {
          if (instance && typeof instance.destroy === 'function') {
            instance.destroy()
          }
        })
      }
    }
  }, [])

  // Mock dashboard data with elevated permissions
  const [stats, setStats] = useState({
    totalOrganizations: 12,
    totalUsers: 245,
    totalCameras: 1280,
    onlineCameras: 1152,
    offlineCameras: 128,
    todayIncidents: 234,
    highRiskAlerts: 45,
    pendingNotifications: 87,
    systemHealth: 98,
  })

  const [recentActivities, setRecentActivities] = useState([
    {
      id: 1,
      type: 'organization',
      title: 'New Organization Added',
      description: 'TechCorp Industries registered',
      time: '5 mins ago',
      user: 'Super Admin',
    },
    {
      id: 2,
      type: 'incident',
      title: 'Critical Incident Detected',
      description: 'Security breach attempt in Zone A',
      time: '12 mins ago',
      user: 'Security Officer',
    },
    {
      id: 3,
      type: 'user',
      title: 'Admin User Created',
      description: 'Jane Doe added as Organization Admin',
      time: '25 mins ago',
      user: 'Super Admin',
    },
    {
      id: 4,
      type: 'system',
      title: 'System Update Deployed',
      description: 'Version 2.1.0 deployed to all nodes',
      time: '45 mins ago',
      user: 'System',
    },
    {
      id: 5,
      type: 'audit',
      title: 'Audit Log Generated',
      description: 'Daily audit report for all organizations',
      time: '1 hour ago',
      user: 'System',
    },
  ])

  // Chart Data - System Incident Trend (Last 7 days)
  const incidentTrendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Incidents',
        data: [120, 190, 150, 250, 220, 180, 234],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Critical Alerts',
        data: [30, 50, 40, 70, 60, 40, 45],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  }

  // Organization Status Pie Chart
  const organizationStatusData = {
    labels: ['Active', 'Inactive', 'Maintenance'],
    datasets: [
      {
        data: [10, 2, 0],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(251, 191, 36, 0.8)',
        ],
        borderColor: ['rgb(34, 197, 94)', 'rgb(239, 68, 68)', 'rgb(251, 191, 36)'],
        borderWidth: 2,
      },
    ],
  }

  // System Risk Distribution Bar Chart
  const riskDistributionData = {
    labels: ['Low Risk', 'Medium Risk', 'High Risk', 'Critical'],
    datasets: [
      {
        label: 'Incidents',
        data: [450, 280, 150, 45],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(251, 191, 36)',
          'rgb(249, 115, 22)',
          'rgb(239, 68, 68)',
        ],
        borderWidth: 2,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'rgb(156, 163, 175)',
        },
      },
    },
    scales: {
      x: {
        ticks: { color: 'rgb(156, 163, 175)' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
      },
      y: {
        ticks: { color: 'rgb(156, 163, 175)' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
      },
    },
  }

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'rgb(156, 163, 175)',
          padding: 15,
        },
      },
    },
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case 'organization':
        return <FaShieldAlt className="text-purple-400" />
      case 'incident':
        return <FaExclamationTriangle className="text-red-400" />
      case 'user':
        return <FaUsers className="text-green-400" />
      case 'system':
        return <FaHeartbeat className="text-cyan-400" />
      case 'audit':
        return <FaFileAlt className="text-yellow-400" />
      default:
        return <FaBell className="text-gray-400" />
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.fullName}! 👑
          </h1>
          <p className="text-gray-400">
            Super Admin Dashboard - Complete system oversight and control
          </p>
        </div>

        {/* Dashboard Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Organizations */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaShieldAlt className="text-2xl text-purple-400" />
              </div>
              <div className="flex items-center gap-1 text-green-400 text-sm">
                <FaArrowUp className="text-xs" />
                <span>5%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Organizations</h3>
            <p className="text-3xl font-bold text-white">{stats.totalOrganizations}</p>
          </div>

          {/* Total Users */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-blue-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaUsers className="text-2xl text-blue-400" />
              </div>
              <div className="flex items-center gap-1 text-green-400 text-sm">
                <FaArrowUp className="text-xs" />
                <span>12%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Users</h3>
            <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
          </div>

          {/* Total Cameras */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-cyan-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-cyan-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaCamera className="text-2xl text-cyan-400" />
              </div>
              <div className="flex items-center gap-1 text-green-400 text-sm">
                <FaArrowUp className="text-xs" />
                <span>8%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Cameras</h3>
            <p className="text-3xl font-bold text-white">{stats.totalCameras}</p>
          </div>

          {/* High Risk Alerts */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-red-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-red-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaExclamationTriangle className="text-2xl text-red-400" />
              </div>
              <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full">
                CRITICAL
              </span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Critical Alerts</h3>
            <p className="text-3xl font-bold text-white">{stats.highRiskAlerts}</p>
          </div>

          {/* Online Cameras */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-green-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaCheckCircle className="text-2xl text-green-400" />
              </div>
              <span className="text-xs text-gray-400">
                {Math.round((stats.onlineCameras / stats.totalCameras) * 100)}% Online
              </span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Online Cameras</h3>
            <p className="text-3xl font-bold text-white">{stats.onlineCameras}</p>
          </div>

          {/* Today's Incidents */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-orange-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaExclamationTriangle className="text-2xl text-orange-400" />
              </div>
              <div className="flex items-center gap-1 text-orange-400 text-sm">
                <FaArrowUp className="text-xs" />
                <span>5%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Today's Incidents</h3>
            <p className="text-3xl font-bold text-white">{stats.todayIncidents}</p>
          </div>

          {/* Pending Notifications */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-yellow-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaBell className="text-2xl text-yellow-400" />
              </div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Pending Notifications</h3>
            <p className="text-3xl font-bold text-white">{stats.pendingNotifications}</p>
          </div>

          {/* System Health */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-green-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaHeartbeat className="text-2xl text-green-400" />
              </div>
              <span className="text-xs text-green-400">Excellent</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">System Health</h3>
            <p className="text-3xl font-bold text-white">{stats.systemHealth}%</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4">Super Admin Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/admin/organizations"
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 rounded-lg border border-purple-500/30 transition-all duration-300 group"
            >
              <div className="p-3 bg-purple-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaShieldAlt className="text-purple-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Manage Organizations</h3>
                <p className="text-xs text-gray-400">Create/edit organizations</p>
              </div>
            </Link>

            <Link
              to="/admin/users"
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30 rounded-lg border border-blue-500/30 transition-all duration-300 group"
            >
              <div className="p-3 bg-blue-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaUserPlus className="text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Manage Users</h3>
                <p className="text-xs text-gray-400">Create/assign roles</p>
              </div>
            </Link>

            <Link
              to="/admin/audit"
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 rounded-lg border border-green-500/30 transition-all duration-300 group"
            >
              <div className="p-3 bg-green-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaFileAlt className="text-green-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Audit Logs</h3>
                <p className="text-xs text-gray-400">View system logs</p>
              </div>
            </Link>

            <Link
              to="/admin/system"
              className="flex items-center gap-3 p-4 bg-gradient-to-r from-red-500/20 to-orange-500/20 hover:from-red-500/30 hover:to-orange-500/30 rounded-lg border border-red-500/30 transition-all duration-300 group"
            >
              <div className="p-3 bg-red-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaHeartbeat className="text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">System Settings</h3>
                <p className="text-xs text-gray-400">Global configuration</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Incident Trend Chart */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4">System Incident Trend (Last 7 Days)</h2>
            <div className="h-64">
              <Line data={incidentTrendData} options={chartOptions} />
            </div>
          </div>

          {/* Organization Status Pie Chart */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4">Organization Status Distribution</h2>
            <div className="h-64">
              <Pie data={organizationStatusData} options={pieChartOptions} />
            </div>
          </div>

          {/* System Risk Distribution Bar Chart */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 lg:col-span-2">
            <h2 className="text-xl font-bold text-white mb-4">System-Wide Risk Distribution</h2>
            <div className="h-64">
              <Bar data={riskDistributionData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* System Activity Table */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">System Activity</h2>
            <Link to="/admin/activity" className="text-primary hover:text-cyan-400 text-sm transition-colors">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Type</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Activity</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Description</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">User</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Time</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentActivities.map((activity) => (
                  <tr
                    key={activity.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/5">
                        {getActivityIcon(activity.type)}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-white font-medium">{activity.title}</p>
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
                    <td className="py-4 px-4">
                      <button className="text-primary hover:text-cyan-400 transition-colors">
                        <FaEye />
                      </button>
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

export default SuperAdminDashboard
