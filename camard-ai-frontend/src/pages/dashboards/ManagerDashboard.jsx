import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import {
  FaCamera,
  FaExclamationTriangle,
  FaFileAlt,
  FaChartBar,
  FaDownload,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaChartLine,
  FaCalendarAlt,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { Line, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS } from 'chart.js'

const ManagerDashboard = () => {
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

  // Mock data
  const [stats] = useState({
    organizationCameras: 128,
    totalIncidents: 156,
    reportsGenerated: 24,
    avgResponseTime: '3.2 min',
  })

  const [recentReports] = useState([
    {
      id: 1,
      name: 'Daily Security Report',
      type: 'Daily',
      date: '2026-08-04',
      incidents: 23,
      status: 'Completed',
      generatedBy: 'Admin User',
    },
    {
      id: 2,
      name: 'Weekly Incident Summary',
      type: 'Weekly',
      date: '2026-08-03',
      incidents: 145,
      status: 'Completed',
      generatedBy: 'Manager',
    },
    {
      id: 3,
      name: 'Monthly Analytics Report',
      type: 'Monthly',
      date: '2026-07-31',
      incidents: 589,
      status: 'Completed',
      generatedBy: 'Manager',
    },
  ])

  const [incidentStatistics] = useState([
    {
      category: 'Unauthorized Access',
      count: 45,
      percentage: 28.8,
      trend: 'up',
      change: 12,
    },
    {
      category: 'Suspicious Activity',
      count: 38,
      percentage: 24.4,
      trend: 'down',
      change: 8,
    },
    {
      category: 'Equipment Malfunction',
      count: 28,
      percentage: 17.9,
      trend: 'up',
      change: 5,
    },
    {
      category: 'After Hours Activity',
      count: 25,
      percentage: 16.0,
      trend: 'down',
      change: 3,
    },
    {
      category: 'Other',
      count: 20,
      percentage: 12.8,
      trend: 'up',
      change: 2,
    },
  ])

  const [cameraPerformance] = useState([
    {
      building: 'Building A',
      totalCameras: 32,
      onlineCameras: 30,
      incidents: 45,
      uptime: 98.5,
    },
    {
      building: 'Building B',
      totalCameras: 28,
      onlineCameras: 26,
      incidents: 38,
      uptime: 96.2,
    },
    {
      building: 'Building C',
      totalCameras: 24,
      onlineCameras: 22,
      incidents: 28,
      uptime: 94.8,
    },
    {
      building: 'Building D',
      totalCameras: 22,
      onlineCameras: 21,
      incidents: 25,
      uptime: 97.1,
    },
    {
      building: 'Building E',
      totalCameras: 22,
      onlineCameras: 16,
      incidents: 20,
      uptime: 88.3,
    },
  ])

  // Incident Trend Chart Data (Last 30 days)
  const incidentTrendData = {
    labels: Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`),
    datasets: [
      {
        label: 'Total Incidents',
        data: [12, 19, 15, 25, 22, 18, 23, 20, 17, 21, 24, 19, 16, 22, 20, 18, 25, 23, 19, 21, 24, 22, 20, 18, 23, 21, 19, 22, 20, 23],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  }

  // Incident Category Distribution
  const incidentCategoryData = {
    labels: incidentStatistics.map((stat) => stat.category),
    datasets: [
      {
        data: incidentStatistics.map((stat) => stat.count),
        backgroundColor: [
          'rgba(239, 68, 68, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(168, 85, 247, 0.8)',
        ],
        borderColor: [
          'rgb(239, 68, 68)',
          'rgb(251, 191, 36)',
          'rgb(59, 130, 246)',
          'rgb(34, 197, 94)',
          'rgb(168, 85, 247)',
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

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: 'rgb(156, 163, 175)',
          padding: 15,
        },
      },
    },
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">
            Manager Dashboard 📊
          </h1>
          <p className="text-gray-400">
            Monitor organization-wide security, generate reports, and analyze incident trends.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Organization Cameras */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-blue-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaCamera className="text-2xl text-blue-400" />
              </div>
              <div className="flex items-center gap-1 text-green-400 text-sm">
                <FaArrowUp className="text-xs" />
                <span>8%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Organization Cameras</h3>
            <p className="text-3xl font-bold text-white">{stats.organizationCameras}</p>
            <p className="text-xs text-gray-500 mt-2">Across all buildings</p>
          </div>

          {/* Total Incidents */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-orange-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaExclamationTriangle className="text-2xl text-orange-400" />
              </div>
              <div className="flex items-center gap-1 text-red-400 text-sm">
                <FaArrowUp className="text-xs" />
                <span>5%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Incidents</h3>
            <p className="text-3xl font-bold text-white">{stats.totalIncidents}</p>
            <p className="text-xs text-gray-500 mt-2">This month</p>
          </div>

          {/* Reports Generated */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaFileAlt className="text-2xl text-purple-400" />
              </div>
              <div className="flex items-center gap-1 text-green-400 text-sm">
                <FaArrowUp className="text-xs" />
                <span>12%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Reports Generated</h3>
            <p className="text-3xl font-bold text-white">{stats.reportsGenerated}</p>
            <p className="text-xs text-gray-500 mt-2">This month</p>
          </div>

          {/* Avg Response Time */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-green-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-lg group-hover:scale-110 transition-transform">
                <FaClock className="text-2xl text-green-400" />
              </div>
              <div className="flex items-center gap-1 text-green-400 text-sm">
                <FaArrowDown className="text-xs" />
                <span>15%</span>
              </div>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Avg Response Time</h3>
            <p className="text-3xl font-bold text-white">{stats.avgResponseTime}</p>
            <p className="text-xs text-gray-500 mt-2">Improved by 15%</p>
          </div>
        </div>

        {/* Quick Report Generation */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4">Quick Report Generation</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/reports?type=daily"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30 rounded-lg border border-blue-500/30 transition-all duration-300 group"
            >
              <div>
                <h3 className="text-white font-semibold mb-1">Daily Report</h3>
                <p className="text-xs text-gray-400">Generate today's report</p>
              </div>
              <FaFileAlt className="text-2xl text-blue-400 group-hover:scale-110 transition-transform" />
            </Link>

            <Link
              to="/reports?type=weekly"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 rounded-lg border border-purple-500/30 transition-all duration-300 group"
            >
              <div>
                <h3 className="text-white font-semibold mb-1">Weekly Report</h3>
                <p className="text-xs text-gray-400">Last 7 days summary</p>
              </div>
              <FaFileAlt className="text-2xl text-purple-400 group-hover:scale-110 transition-transform" />
            </Link>

            <Link
              to="/reports?type=monthly"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 rounded-lg border border-green-500/30 transition-all duration-300 group"
            >
              <div>
                <h3 className="text-white font-semibold mb-1">Monthly Report</h3>
                <p className="text-xs text-gray-400">This month's analytics</p>
              </div>
              <FaFileAlt className="text-2xl text-green-400 group-hover:scale-110 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Incident Trend Chart */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Incident Trend (30 Days)</h2>
              <Link to="/analytics" className="text-primary hover:text-cyan-400 text-sm transition-colors">
                View Details
              </Link>
            </div>
            <div className="h-64">
              <Line data={incidentTrendData} options={chartOptions} />
            </div>
          </div>

          {/* Incident Category Distribution */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Incident Categories</h2>
              <Link to="/analytics" className="text-primary hover:text-cyan-400 text-sm transition-colors">
                View Details
              </Link>
            </div>
            <div className="h-64">
              <Doughnut data={incidentCategoryData} options={doughnutOptions} />
            </div>
          </div>
        </div>

        {/* Incident Statistics */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Incident Statistics by Category</h2>
            <Link to="/analytics" className="text-primary hover:text-cyan-400 text-sm transition-colors">
              View All
            </Link>
          </div>

          <div className="space-y-4">
            {incidentStatistics.map((stat, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white font-semibold">{stat.category}</h3>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-white">{stat.count}</span>
                      <div className={`flex items-center gap-1 text-sm ${stat.trend === 'up' ? 'text-red-400' : 'text-green-400'}`}>
                        {stat.trend === 'up' ? <FaArrowUp className="text-xs" /> : <FaArrowDown className="text-xs" />}
                        <span>{stat.change}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-cyan-500 rounded-full transition-all duration-500"
                      style={{ width: `${stat.percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{stat.percentage.toFixed(1)}% of total incidents</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Camera Performance by Building */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Camera Performance by Building</h2>
            <Link to="/cameras" className="text-primary hover:text-cyan-400 text-sm transition-colors">
              View All Cameras
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Building</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Total Cameras</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Online</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Offline</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Incidents</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Uptime</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold text-sm">Status</th>
                </tr>
              </thead>
              <tbody>
                {cameraPerformance.map((building, index) => (
                  <tr
                    key={index}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <p className="text-white font-medium">{building.building}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-300">{building.totalCameras}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <FaCheckCircle className="text-green-400" />
                        <span className="text-green-400 font-semibold">{building.onlineCameras}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <FaTimesCircle className="text-red-400" />
                        <span className="text-red-400 font-semibold">{building.totalCameras - building.onlineCameras}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-orange-400 font-semibold">{building.incidents}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold ${building.uptime >= 95 ? 'text-green-400' : building.uptime >= 90 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {building.uptime}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          building.uptime >= 95
                            ? 'bg-green-500/20 text-green-400'
                            : building.uptime >= 90
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {building.uptime >= 95 ? 'Excellent' : building.uptime >= 90 ? 'Good' : 'Needs Attention'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Recent Reports</h2>
            <Link to="/reports" className="text-primary hover:text-cyan-400 text-sm transition-colors">
              View All Reports
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentReports.map((report) => (
              <div
                key={report.id}
                className="glassmorphism p-4 rounded-xl border border-white/10 hover:border-primary/50 transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="p-3 bg-blue-500/20 rounded-lg group-hover:scale-110 transition-transform">
                    <FaFileAlt className="text-blue-400" />
                  </div>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full font-semibold">
                    {report.status}
                  </span>
                </div>

                <h3 className="text-white font-semibold mb-2">{report.name}</h3>
                <div className="space-y-1 text-xs text-gray-400 mb-4">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt />
                    <span>{report.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaExclamationTriangle />
                    <span>{report.incidents} Incidents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaChartBar />
                    <span>{report.type} Report</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link
                    to={`/reports/${report.id}`}
                    className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-2"
                  >
                    <FaEye />
                    View
                  </Link>
                  <button className="px-3 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-semibold transition-colors">
                    <FaDownload />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ManagerDashboard
