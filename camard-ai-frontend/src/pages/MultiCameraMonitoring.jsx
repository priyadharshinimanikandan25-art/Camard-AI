import { useState, useEffect, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import DashboardLayout from '../components/layout/DashboardLayout'
import { FaCamera, FaPlay, FaStop, FaExpand, FaExclamationTriangle } from 'react-icons/fa'
import toast from 'react-hot-toast'
import { getAllCameras } from '../services/cameraService'

const MultiCameraMonitoring = () => {
  const { user } = useContext(AuthContext)
  const [cameras, setCameras] = useState([])
  const [activeCameras, setActiveCameras] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCameras()
  }, [])

  const loadCameras = async () => {
    try {
      setLoading(true)
      const response = await getAllCameras()
      if (response.success) {
        const activeCams = (response.data || []).filter(cam => cam.status === 'ACTIVE')
        setCameras(activeCams)
        toast.success(`Loaded ${activeCams.length} active cameras`)
      }
    } catch (error) {
      console.error('Failed to load cameras:', error)
      toast.error('Failed to load cameras')
    } finally {
      setLoading(false)
    }
  }

  const getCameraStreamUrl = (camera) => {
    // For IP Webcam mobile apps
    if (camera.cameraUrl && camera.cameraUrl.startsWith('http')) {
      return camera.cameraUrl
    }
    // For device index (built-in webcams) - placeholder
    return null
  }

  const formatCameraType = (type) => {
    const types = {
      'WEBCAM': 'Webcam',
      'IP_CAMERA': 'IP Camera',
      'CCTV': 'CCTV',
      'MOBILE_CAMERA': 'Mobile Camera'
    }
    return types[type] || type
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Multi-Camera Monitoring</h1>
            <p className="text-gray-400">Monitor all cameras simultaneously</p>
          </div>
          <button
            onClick={loadCameras}
            className="btn-primary flex items-center gap-2"
          >
            <FaCamera />
            Refresh Cameras
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Cameras</span>
              <FaCamera className="text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">{cameras.length}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Webcams</span>
              <FaCamera className="text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter(c => c.cameraType === 'WEBCAM').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Mobile Cameras</span>
              <FaCamera className="text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter(c => c.cameraType === 'MOBILE_CAMERA').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">IP Cameras</span>
              <FaCamera className="text-cyan-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter(c => c.cameraType === 'IP_CAMERA').length}
            </p>
          </div>
        </div>

        {/* Camera Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : cameras.length === 0 ? (
          <div className="glassmorphism p-12 rounded-xl border border-white/10 text-center">
            <FaCamera className="text-6xl text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl text-white mb-2">No Active Cameras</h3>
            <p className="text-gray-400 mb-4">Add cameras in Camera Management to start monitoring</p>
            <a href="/cameras" className="btn-primary inline-block">
              Go to Camera Management
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cameras.map((camera) => {
              const streamUrl = getCameraStreamUrl(camera)
              
              return (
                <div
                  key={camera.id}
                  className="glassmorphism rounded-xl border border-white/10 overflow-hidden"
                >
                  {/* Camera Header */}
                  <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500/20 rounded-lg">
                        <FaCamera className="text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{camera.cameraName}</h3>
                        <p className="text-xs text-gray-500">
                          {camera.building} - {camera.floor} - {camera.room}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                        LIVE
                      </span>
                      <button
                        onClick={() => window.open(`/live-monitoring?camera=${camera.id}`, '_blank')}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        title="Open in full view"
                      >
                        <FaExpand className="text-gray-400" />
                      </button>
                    </div>
                  </div>

                  {/* Camera Feed */}
                  <div className="aspect-video bg-gray-900 relative">
                    {streamUrl ? (
                      <img
                        src={streamUrl}
                        alt={camera.cameraName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div 
                      className="absolute inset-0 flex flex-col items-center justify-center"
                      style={{ display: streamUrl ? 'none' : 'flex' }}
                    >
                      <FaCamera className="text-6xl text-gray-600 mb-4" />
                      <p className="text-gray-500 text-sm">
                        {camera.cameraType === 'WEBCAM' 
                          ? 'Webcam feed - Open in Live Monitoring' 
                          : 'Camera stream unavailable'}
                      </p>
                      <a
                        href={`/live-monitoring?camera=${camera.id}`}
                        className="mt-4 px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm transition-colors"
                      >
                        Open Camera
                      </a>
                    </div>
                  </div>

                  {/* Camera Info */}
                  <div className="p-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Type</p>
                      <p className="text-white">{formatCameraType(camera.cameraType)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Department</p>
                      <p className="text-white">{camera.department}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Status</p>
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                        {camera.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Detection</p>
                      <button className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full hover:bg-blue-500/30 transition-colors">
                        Enable AI
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Demo Setup Guide */}
        <div className="glassmorphism p-6 rounded-xl border border-yellow-500/30 bg-yellow-500/5">
          <div className="flex items-start gap-4">
            <FaExclamationTriangle className="text-yellow-400 text-2xl flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-white font-bold mb-2">Demo Setup Guide - Mobile as IP Camera</h3>
              <div className="text-gray-300 text-sm space-y-2">
                <p><strong>For Android:</strong></p>
                <ol className="list-decimal list-inside space-y-1 ml-4">
                  <li>Install "IP Webcam" app from Play Store</li>
                  <li>Open app → Scroll down → Click "Start server"</li>
                  <li>Note the URL shown (e.g., http://192.168.1.10:8080/video)</li>
                  <li>Add this URL in Camera Management</li>
                </ol>
                <p className="mt-3"><strong>For iPhone:</strong></p>
                <ol className="list-decimal list-inside space-y-1 ml-4">
                  <li>Install "EpocCam" or "iVCam" from App Store</li>
                  <li>Follow app instructions to get stream URL</li>
                  <li>Add URL in Camera Management</li>
                </ol>
                <p className="mt-3 text-yellow-400">
                  💡 Keep phones connected to same WiFi network and keep them charging!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default MultiCameraMonitoring
