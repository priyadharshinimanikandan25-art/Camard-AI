import { useState, useEffect, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import * as analyticsService from '../../services/analyticsService'
import { formatDateForAPI } from '../../utils/exportUtils'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { FaTachometerAlt, FaClock, FaCheckCircle } from 'react-icons/fa'
import toast from 'react-hot-toast'

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const PerformanceDashboard = () => {
  const { user } = useContext(AuthContext)
  const [startDate, setStartDate] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 30)
    return date
  })
  const [endDate, setEndDate] = useState(new Date())
  const [groupBy, setGroupBy] = useState('DAY')

  const [accuracyData, setAccuracyData] = useState(null)
  const [uptimeData, setUptimeData] = useState(null)
  const [performanceMetrics, setPerformanceMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch performance data
  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        setLoading(true)
        setError(null)

        const params = {
          organizationId: user?.organizationId,
          startDate: formatDateForAPI(startDate),
          endDate: formatDateForAPI(endDate),
          groupBy,
        }

        // Fetch detection accuracy and camera status
        const [accuracyResponse, statusResponse] = await Promise.all([
          analyticsService.getDetectionAccuracy(params),
          analyticsService.getCameraStatus(params),
        ])

        setAccuracyData(accuracyResponse?.data || accuracyResponse)
        setUptimeData(statusResponse?.data || statusResponse)

        // Calculate performance metrics
        if (accuracyResponse?.data || accuracyResponse) {
          const data = accuracyResponse?.data || accuracyResponse
          if (Array.isArray(data) && data.length > 0) {
            const avgManualAccuracy =
              data.reduce((sum, d) => sum + (d.manualAccuracy || 0), 0) / data.length
            const avgCrowdAccuracy =
              data.reduce((sum, d) => sum + (d.crowdAccuracy || 0), 0) / data.length
            const avgResponseTime =
              data.reduce((sum, d) => sum + (d.responseTimeMs || 0), 0) / data.length

            setPerformanceMetrics({
              manualAccuracy: avgManualAccuracy.toFixed(2),
              crowdAccuracy: avgCrowdAccuracy.toFixed(2),
              responseTimeMs: avgResponseTime.toFixed(0),
              dataPoints: data.length,
            })
          }
        }
      } catch (err) {
        console.error('Error fetching performance data:', err)
        setError('Failed to load performance data')
        toast.error('Failed to load performance data')
      } finally {
        setLoading(false)
      }
    }

    fetchPerformance()
  }, [startDate, endDate, groupBy])

  // Prepare accuracy bar chart data
  const getAccuracyChartData = () => {
    if (!accuracyData || !Array.isArray(accuracyData)) {
      return null
    }

    return {
      labels: accuracyData.map((d) => d.date || d.period || ''),
      datasets: [
        {
          label: 'Manual Detection Accuracy (%)',
          data: accuracyData.map((d) => d.manualAccuracy || 0),
          backgroundColor: '#3B82F6',
          borderColor: '#1E40AF',
          borderWidth: 2,
          borderRadius: 4,
          yAxisID: 'y',
        },
        {
          label: 'Crowd Detection Accuracy (%)',
          data: accuracyData.map((d) => d.crowdAccuracy || 0),
          backgroundColor: '#10B981',
          borderColor: '#059669',
          borderWidth: 2,
          borderRadius: 4,
          yAxisID: 'y',
        },
      ],
    }
  }

  // Prepare uptime bar chart data
  const getUptimeChartData = () => {
    if (!uptimeData || !Array.isArray(uptimeData)) {
      return null
    }

    return {
      labels: uptimeData.map((d) => d.cameraName || `Camera ${d.id}`),
      datasets: [
        {
          label: 'Uptime (%)',
          data: uptimeData.map((d) => d.uptime || 0),
          backgroundColor: uptimeData.map((d) => {
            const uptime = d.uptime || 0
            if (uptime >= 95) return '#10B981'
            if (uptime >= 80) return '#F59E0B'
            return '#EF4444'
          }),
          borderWidth: 0,
          borderRadius: 4,
        },
      ],
    }
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    indexAxis: undefined,
    plugins: {
      legend: {
        labels: {
          color: '#E5E7EB',
          font: { size: 12 },
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#3B82F6',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#9CA3AF',
          callback: (value) => value + '%',
        },
      },
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#9CA3AF',
        },
      },
    },
  }

  const uptimeChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    indexAxis: 'y',
    plugins: {
      legend: {
        labels: {
          color: '#E5E7EB',
          font: { size: 12 },
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#3B82F6',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          label: (context) => `${context.parsed.x}%`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#9CA3AF',
          callback: (value) => value + '%',
        },
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#9CA3AF',
        },
      },
    },
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading performance data...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const accuracyChartData = getAccuracyChartData()
  const uptimeChartData = getUptimeChartData()

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
            <FaTachometerAlt className="text-green-400" />
            Performance Dashboard
          </h1>
          <p className="text-gray-400">Detection accuracy and camera uptime metrics</p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate.toISOString().split('T')[0]}
              onChange={(e) => setStartDate(new Date(e.target.value))}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
            <input
              type="date"
              value={endDate.toISOString().split('T')[0]}
              onChange={(e) => setEndDate(new Date(e.target.value))}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Group By</label>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500"
            >
              <option value="DAY">Day</option>
              <option value="WEEK">Week</option>
              <option value="MONTH">Month</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                const date = new Date()
                date.setDate(date.getDate() - 30)
                setStartDate(date)
                setEndDate(new Date())
              }}
              className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
            >
              Last 30 Days
            </button>
          </div>
        </div>

        {/* Performance Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">Manual Accuracy</p>
                <p className="text-3xl font-bold text-blue-400">
                  {performanceMetrics?.manualAccuracy || 0}%
                </p>
              </div>
              <FaCheckCircle className="text-4xl text-blue-400 opacity-20" />
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">Crowd Accuracy</p>
                <p className="text-3xl font-bold text-green-400">
                  {performanceMetrics?.crowdAccuracy || 0}%
                </p>
              </div>
              <FaCheckCircle className="text-4xl text-green-400 opacity-20" />
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">Avg Response Time</p>
                <p className="text-3xl font-bold text-yellow-400">
                  {performanceMetrics?.responseTimeMs || 0}ms
                </p>
              </div>
              <FaClock className="text-4xl text-yellow-400 opacity-20" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Detection Accuracy Chart */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Detection Accuracy Over Time</h2>
            {accuracyChartData ? (
              <div className="h-80">
                <Bar data={accuracyChartData} options={chartOptions} />
              </div>
            ) : (
              <p className="text-gray-400">No accuracy data available</p>
            )}
          </div>

          {/* Camera Uptime Chart */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Camera Uptime Status</h2>
            {uptimeChartData ? (
              <div className="h-80">
                <Bar data={uptimeChartData} options={uptimeChartOptions} />
              </div>
            ) : (
              <p className="text-gray-400">No uptime data available</p>
            )}
          </div>
        </div>

        {/* Detailed Stats Table */}
        {uptimeData && Array.isArray(uptimeData) && (
          <div className="mt-8 bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden">
            <div className="px-6 py-4 bg-slate-700/50 border-b border-slate-700">
              <h2 className="text-lg font-semibold text-white">Camera Performance Details</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Camera</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Uptime</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Last Check</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {uptimeData.map((camera) => {
                    const uptime = camera.uptime || 0
                    return (
                      <tr key={camera.id} className="hover:bg-slate-700/30 transition">
                        <td className="px-6 py-4 text-sm text-white">
                          {camera.cameraName || `Camera ${camera.id}`}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300">{uptime}%</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              uptime >= 95
                                ? 'bg-green-900/30 text-green-400'
                                : uptime >= 80
                                ? 'bg-yellow-900/30 text-yellow-400'
                                : 'bg-red-900/30 text-red-400'
                            }`}
                          >
                            {uptime >= 95 ? 'Excellent' : uptime >= 80 ? 'Good' : 'Poor'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">
                          {camera.lastCheckTime ? new Date(camera.lastCheckTime).toLocaleString() : 'N/A'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default PerformanceDashboard
