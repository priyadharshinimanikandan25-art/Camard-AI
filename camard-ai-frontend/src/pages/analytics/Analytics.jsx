import { useState } from 'react'
import {
  FaChartBar,
  FaCamera,
  FaExclamationTriangle,
  FaCheckCircle,
  FaPercentage,
  FaCalendarAlt,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2'

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7days')

  // Chart Data
  const incidentTrendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Total Incidents',
        data: [12, 19, 15, 25, 22, 18, 23],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'High Risk',
        data: [3, 5, 4, 7, 6, 4, 5],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  }

  const cameraStatusData = {
    labels: ['Online', 'Offline', 'Maintenance'],
    datasets: [
      {
        data: [115, 13, 0],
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

  const incidentCategoryData = {
    labels: ['Unauthorized Access', 'Suspicious Activity', 'Equipment Issue', 'After Hours', 'Other'],
    datasets: [
      {
        data: [45, 38, 28, 25, 20],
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

  const cameraPerformanceData = {
    labels: ['Building A', 'Building B', 'Building C', 'Building D', 'Building E'],
    datasets: [
      {
        label: 'Incidents',
        data: [45, 38, 28, 25, 20],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
      },
    ],
  }

  const detectionAccuracyData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Detection Accuracy %',
        data: [85, 87, 89, 91, 92, 94, 95],
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.4,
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
            <p className="text-gray-400">Comprehensive security analytics and insights</p>
          </div>
          <div className="flex items-center gap-2">
            <FaCalendarAlt className="text-gray-500" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="1year">Last Year</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-blue-500/50 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <FaCamera className="text-2xl text-blue-400" />
              </div>
              <span className="text-xs text-green-400">+8%</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Cameras</h3>
            <p className="text-3xl font-bold text-white">128</p>
            <p className="text-xs text-gray-500 mt-2">Across all locations</p>
          </div>

          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-orange-500/50 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-lg">
                <FaExclamationTriangle className="text-2xl text-orange-400" />
              </div>
              <span className="text-xs text-red-400">+5%</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Total Incidents</h3>
            <p className="text-3xl font-bold text-white">156</p>
            <p className="text-xs text-gray-500 mt-2">This month</p>
          </div>

          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-red-500/50 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-red-500/20 rounded-lg">
                <FaExclamationTriangle className="text-2xl text-red-400" />
              </div>
              <span className="text-xs text-red-400">+12%</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">High Risk Incidents</h3>
            <p className="text-3xl font-bold text-white">28</p>
            <p className="text-xs text-gray-500 mt-2">Needs attention</p>
          </div>

          <div className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-green-500/50 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-lg">
                <FaPercentage className="text-2xl text-green-400" />
              </div>
              <span className="text-xs text-green-400">+2%</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Detection Accuracy</h3>
            <p className="text-3xl font-bold text-white">95%</p>
            <p className="text-xs text-gray-500 mt-2">AI Performance</p>
          </div>
        </div>

        {/* Main Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Incident Trend */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Incident Trend</h2>
              <FaChartBar className="text-primary" />
            </div>
            <div className="h-64">
              <Line data={incidentTrendData} options={chartOptions} />
            </div>
          </div>

          {/* Camera Status */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Camera Status Distribution</h2>
              <FaCamera className="text-cyan-400" />
            </div>
            <div className="h-64">
              <Doughnut data={cameraStatusData} options={pieChartOptions} />
            </div>
          </div>

          {/* Incident Categories */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Incident Categories</h2>
              <FaExclamationTriangle className="text-orange-400" />
            </div>
            <div className="h-64">
              <Pie data={incidentCategoryData} options={pieChartOptions} />
            </div>
          </div>

          {/* Detection Accuracy Trend */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Detection Accuracy Trend</h2>
              <FaCheckCircle className="text-green-400" />
            </div>
            <div className="h-64">
              <Line data={detectionAccuracyData} options={chartOptions} />
            </div>
          </div>

          {/* Camera Performance by Building */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Camera Performance by Building</h2>
              <FaChartBar className="text-blue-400" />
            </div>
            <div className="h-64">
              <Bar data={cameraPerformanceData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-6">Key Performance Indicators</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white/5 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-400 text-sm">Average Response Time</h3>
                <FaCheckCircle className="text-green-400" />
              </div>
              <p className="text-3xl font-bold text-white mb-2">3.2 min</p>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">15% improvement from last month</p>
            </div>

            <div className="p-6 bg-white/5 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-400 text-sm">Incident Resolution Rate</h3>
                <FaCheckCircle className="text-cyan-400" />
              </div>
              <p className="text-3xl font-bold text-white mb-2">87%</p>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-cyan-500 h-2 rounded-full" style={{ width: '87%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Within 24 hours</p>
            </div>

            <div className="p-6 bg-white/5 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-400 text-sm">System Uptime</h3>
                <FaCheckCircle className="text-green-400" />
              </div>
              <p className="text-3xl font-bold text-white mb-2">99.9%</p>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '99%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Last 30 days</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Analytics
