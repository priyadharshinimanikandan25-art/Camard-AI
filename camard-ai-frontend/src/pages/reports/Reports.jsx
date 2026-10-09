import { useState } from 'react'
import {
  FaFileAlt,
  FaDownload,
  FaFilePdf,
  FaFileExcel,
  FaCalendarAlt,
  FaFilter,
  FaEye,
  FaChartBar,
  FaCamera,
  FaExclamationTriangle,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const Reports = () => {
  const [filterType, setFilterType] = useState('ALL')
  const [selectedReport, setSelectedReport] = useState(null)

  const [reports] = useState([
    {
      id: 1,
      name: 'Daily Security Report',
      type: 'Daily',
      date: '2026-08-04',
      incidents: 23,
      cameras: 128,
      highRiskAlerts: 5,
      status: 'Completed',
      generatedBy: 'System',
      fileSize: '2.4 MB',
    },
    {
      id: 2,
      name: 'Weekly Incident Summary',
      type: 'Weekly',
      date: '2026-08-03',
      incidents: 145,
      cameras: 128,
      highRiskAlerts: 28,
      status: 'Completed',
      generatedBy: 'Admin User',
      fileSize: '8.7 MB',
    },
    {
      id: 3,
      name: 'Monthly Analytics Report',
      type: 'Monthly',
      date: '2026-07-31',
      incidents: 589,
      cameras: 128,
      highRiskAlerts: 102,
      status: 'Completed',
      generatedBy: 'Manager',
      fileSize: '15.3 MB',
    },
    {
      id: 4,
      name: 'Camera Performance Report',
      type: 'Custom',
      date: '2026-08-01',
      incidents: 0,
      cameras: 128,
      highRiskAlerts: 0,
      status: 'Completed',
      generatedBy: 'System',
      fileSize: '5.1 MB',
    },
    {
      id: 5,
      name: 'Daily Security Report',
      type: 'Daily',
      date: '2026-08-03',
      incidents: 18,
      cameras: 128,
      highRiskAlerts: 3,
      status: 'Completed',
      generatedBy: 'System',
      fileSize: '2.1 MB',
    },
    {
      id: 6,
      name: 'Incident Analysis Report',
      type: 'Custom',
      date: '2026-07-28',
      incidents: 234,
      cameras: 128,
      highRiskAlerts: 45,
      status: 'Completed',
      generatedBy: 'Security Officer',
      fileSize: '12.8 MB',
    },
  ])

  const filteredReports = reports.filter((report) => {
    return filterType === 'ALL' || report.type === filterType
  })

  const handleDownloadPDF = (report) => {
    toast.success(`Downloading ${report.name} as PDF...`)
  }

  const handleDownloadExcel = (report) => {
    toast.success(`Downloading ${report.name} as Excel...`)
  }

  const handleGenerateReport = (type) => {
    toast.success(`Generating ${type} report...`)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Reports</h1>
            <p className="text-gray-400">Generate and download security reports</p>
          </div>
        </div>

        {/* Quick Report Generation */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4">Generate New Report</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => handleGenerateReport('Daily')}
              className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30 rounded-lg border border-blue-500/30 transition-all duration-300 group"
            >
              <div className="text-left">
                <h3 className="text-white font-semibold mb-1">Daily Report</h3>
                <p className="text-xs text-gray-400">Generate today's report</p>
              </div>
              <FaFileAlt className="text-2xl text-blue-400 group-hover:scale-110 transition-transform" />
            </button>

            <button
              onClick={() => handleGenerateReport('Weekly')}
              className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 rounded-lg border border-purple-500/30 transition-all duration-300 group"
            >
              <div className="text-left">
                <h3 className="text-white font-semibold mb-1">Weekly Report</h3>
                <p className="text-xs text-gray-400">Last 7 days summary</p>
              </div>
              <FaFileAlt className="text-2xl text-purple-400 group-hover:scale-110 transition-transform" />
            </button>

            <button
              onClick={() => handleGenerateReport('Monthly')}
              className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 rounded-lg border border-green-500/30 transition-all duration-300 group"
            >
              <div className="text-left">
                <h3 className="text-white font-semibold mb-1">Monthly Report</h3>
                <p className="text-xs text-gray-400">This month's analytics</p>
              </div>
              <FaFileAlt className="text-2xl text-green-400 group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>

        {/* Filter */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center gap-4">
            <FaFilter className="text-gray-500" />
            <span className="text-gray-400 text-sm font-medium">Filter by type:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
            >
              <option value="ALL">All Reports</option>
              <option value="Daily">Daily Reports</option>
              <option value="Weekly">Weekly Reports</option>
              <option value="Monthly">Monthly Reports</option>
              <option value="Custom">Custom Reports</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Reports</span>
              <FaFileAlt className="text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">{reports.length}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">This Month</span>
              <FaCalendarAlt className="text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {reports.filter((r) => r.date.includes('2026-08')).length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Daily Reports</span>
              <FaChartBar className="text-cyan-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {reports.filter((r) => r.type === 'Daily').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Custom Reports</span>
              <FaFileAlt className="text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {reports.filter((r) => r.type === 'Custom').length}
            </p>
          </div>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-primary/50 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-blue-500/20 rounded-lg">
                  <FaFileAlt className="text-2xl text-blue-400" />
                </div>
                <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">
                  {report.status}
                </span>
              </div>

              <h3 className="text-white font-semibold mb-2">{report.name}</h3>

              <div className="space-y-2 text-xs mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Type:</span>
                  <span className="text-cyan-400 font-semibold">{report.type}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Date:</span>
                  <div className="flex items-center gap-1 text-white">
                    <FaCalendarAlt className="text-primary" />
                    <span>{report.date}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Incidents:</span>
                  <div className="flex items-center gap-1">
                    <FaExclamationTriangle className="text-orange-400" />
                    <span className="text-white font-semibold">{report.incidents}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Cameras:</span>
                  <div className="flex items-center gap-1">
                    <FaCamera className="text-blue-400" />
                    <span className="text-white font-semibold">{report.cameras}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">High Risk:</span>
                  <span className="text-red-400 font-semibold">{report.highRiskAlerts}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">File Size:</span>
                  <span className="text-gray-300">{report.fileSize}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Generated By:</span>
                  <span className="text-gray-300">{report.generatedBy}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedReport(report)}
                  className="flex-1 px-3 py-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <FaEye />
                  View
                </button>
                <button
                  onClick={() => handleDownloadPDF(report)}
                  className="px-3 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-semibold transition-colors"
                  title="Download PDF"
                >
                  <FaFilePdf />
                </button>
                <button
                  onClick={() => handleDownloadExcel(report)}
                  className="px-3 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-semibold transition-colors"
                  title="Download Excel"
                >
                  <FaFileExcel />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Report Detail Modal */}
        {selectedReport && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism rounded-xl border border-white/10 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedReport.name}</h2>
                  <p className="text-gray-400 text-sm">{selectedReport.date}</p>
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>

              <div className="p-6">
                {/* Report Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="glassmorphism p-4 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">Total Incidents</span>
                      <FaExclamationTriangle className="text-orange-400" />
                    </div>
                    <p className="text-3xl font-bold text-white">{selectedReport.incidents}</p>
                  </div>
                  <div className="glassmorphism p-4 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">Cameras</span>
                      <FaCamera className="text-blue-400" />
                    </div>
                    <p className="text-3xl font-bold text-white">{selectedReport.cameras}</p>
                  </div>
                  <div className="glassmorphism p-4 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">High Risk Alerts</span>
                      <FaExclamationTriangle className="text-red-400" />
                    </div>
                    <p className="text-3xl font-bold text-white">{selectedReport.highRiskAlerts}</p>
                  </div>
                </div>

                {/* Report Details */}
                <div className="glassmorphism p-6 rounded-xl border border-white/10 mb-6">
                  <h3 className="text-xl font-bold text-white mb-4">Report Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">Report Type:</span>
                      <p className="text-white font-semibold">{selectedReport.type}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Status:</span>
                      <p className="text-green-400 font-semibold">{selectedReport.status}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Generated By:</span>
                      <p className="text-white font-semibold">{selectedReport.generatedBy}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">File Size:</span>
                      <p className="text-white font-semibold">{selectedReport.fileSize}</p>
                    </div>
                  </div>
                </div>

                {/* Download Options */}
                <div className="flex gap-4">
                  <button
                    onClick={() => handleDownloadPDF(selectedReport)}
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    <FaFilePdf />
                    Download as PDF
                  </button>
                  <button
                    onClick={() => handleDownloadExcel(selectedReport)}
                    className="flex-1 px-6 py-3 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <FaFileExcel />
                    Download as Excel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Reports
