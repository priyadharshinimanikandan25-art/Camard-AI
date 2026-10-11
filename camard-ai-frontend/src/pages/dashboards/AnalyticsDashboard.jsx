import { useState, useEffect, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import * as analyticsService from '../../services/analyticsService'
import { formatDateForAPI } from '../../utils/exportUtils'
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
} from 'chart.js'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { FaChartLine, FaExclamationTriangle, FaCamera } from 'react-icons/fa'
import toast from 'react-hot-toast'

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
  Legend
)

const AnalyticsDashboard = () => {
  const { user } = useContext(AuthContext)
  const [startDate, setStartDate] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 30)
    return date
  })
  const [endDate, setEndDate] = useState(new Date())
  const [groupBy, setGroupBy] = useState('DAY')
  
  const [metrics, setMetrics] = useState(null)
  const [trends, setTrends] = useState(null)
  const [breakdown, setBreakdown] = useState(null)
  const [cameraStats, setCameraStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch analytics data
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        setError(null)

        const params = {
          organizationId: user?.organizationId,
          startDate: formatDateForAPI(startDate),
          endDate: formatDateForAPI(endDate),
          groupBy,
        }

        // Fetch all analytics data in parallel
        const [
          metricsData,
          trendsData,
          breakdownData,
          cameraData,
        ] = await Promise.all([
          analyticsService.getCrowdMetrics(params),
          analyticsService.getIncidentTrends(params),
          analyticsService.getSeverityBreakdown(params),
          analyticsService.getCameraStatus(params),
        ])

        setMetrics(metricsData?.data || metricsData)
        setTrends(trendsData?.data || trendsData)
        setBreakdown(breakdownData?.data || breakdownData)
        setCameraStats(cameraData?.data || cameraData)
      } catch (err) {
        console.error('Error fetching analytics:', err)
        setError('Failed to load analytics data')
        toast.error('Failed to load analytics data')
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [startDate, endDate, groupBy])

  // Prepare line chart data for trends
  const getTrendChartData = () => {
    if (!trends || !Array.isArray(trends)) {
      return null
    }

    return {
      labels: trends.map((d) => d.date || d.period || ''),
      datasets: [
        {
          label: 'Total Incidents',
          data: trends.map((d) => d.totalIncidents || d.count || 0),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#3B82F6',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
        },
        {
          label: 'High Severity',
          data: trends.map((d) => d.highSeverity || 0),
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#EF4444',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
        },
      ],
    }
  }

  // Prepare pie chart data for severity breakdown
  const getBreakdownChartData = () => {
    if (!breakdown || !Array.isArray(breakdown)) {
      return null
    }

    return {
      labels: breakdown.map((d) => d.severity || d.level || ''),
      datasets: [
        {
          data: breakdown.map((d) => d.count || 0),
          backgroundColor: ['#EF4444', '#F97316', '#22C55E', '#6B7280'],
          borderColor: ['#DC2626', '#EA580C', '#16A34A', '#4B5563'],
          borderWidth: 2,
        },
      ],
    }
  }

  // Prepare bar chart data for camera incidents
  const getCameraChartData = () => {
    if (!cameraStats || !Array.isArray(cameraStats)) {
      return null
    }

    const sortedData = [...cameraStats]
      .sort((a, b) => (b.incidentCount || 0) - (a.incidentCount || 0))
      .slice(0, 8)

    return {
      labels: sortedData.map((d) => d.cameraName || `Camera ${d.id}`),
      datasets: [
        {
          label: 'Incident Count',
          data: sortedData.map((d) => d.incidentCount || 0),
          backgroundColor: '#3B82F6',
          borderColor: '#1E40AF',
          borderWidth: 2,
          borderRadius: 4,
        },
      ],
    }
  }

  const trendChartData = getTrendChartData()
  const breakdownChartData = getBreakdownChartData()
  const cameraChartData = getCameraChartData()

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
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
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#9CA3AF',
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

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
            <FaChartLine className="text-blue-400" />
            Analytics Dashboard
          </h1>
          <p className="text-gray-400">Real-time incident and detection metrics</p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate.toISOString().split('T')[0]}
              onChange={(e) => setStartDate(new Date(e.target.value))}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">End Date</label>
            <input
              type="date"
              value={endDate.toISOString().split('T')[0]}
              onChange={(e) => setEndDate(new Date(e.target.value))}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Group By</label>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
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
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              Last 30 Days
            </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">Total Incidents</p>
                <p className="text-3xl font-bold text-white">
                  {metrics?.totalIncidents || 0}
                </p>
              </div>
              <FaChartLine className="text-4xl text-blue-400 opacity-20" />
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">High Severity</p>
                <p className="text-3xl font-bold text-red-400">
                  {metrics?.highSeverityCount || 0}
                </p>
              </div>
              <FaExclamationTriangle className="text-4xl text-red-400 opacity-20" />
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-2">Online Cameras</p>
                <p className="text-3xl font-bold text-green-400">
                  {metrics?.onlineCameras || 0}
                </p>
              </div>
              <FaCamera className="text-4xl text-green-400 opacity-20" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Trend Line Chart */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Incident Trends</h2>
            {trendChartData ? (
              <div className="h-80">
                <Line data={trendChartData} options={chartOptions} />
              </div>
            ) : (
              <p className="text-gray-400">No trend data available</p>
            )}
          </div>

          {/* Severity Pie Chart */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Severity Breakdown</h2>
            {breakdownChartData ? (
              <div className="h-80 flex items-center justify-center">
                <Pie
                  data={breakdownChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                      legend: {
                        labels: {
                          color: '#E5E7EB',
                          font: { size: 12 },
                          padding: 15,
                        },
                        position: 'bottom',
                      },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#3B82F6',
                        borderWidth: 1,
                        padding: 12,
                      },
                    },
                  }}
                />
              </div>
            ) : (
              <p className="text-gray-400">No severity data available</p>
            )}
          </div>
        </div>

        {/* Camera Incidents Bar Chart */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Incidents by Camera</h2>
          {cameraChartData ? (
            <div className="h-96">
              <Bar data={cameraChartData} options={chartOptions} />
            </div>
          ) : (
            <p className="text-gray-400">No camera data available</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AnalyticsDashboard
