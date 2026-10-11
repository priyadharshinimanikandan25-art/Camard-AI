import { useState, useEffect, useRef, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import DashboardLayout from '../components/layout/DashboardLayout'
import {
  FaVideo,
  FaPlay,
  FaStop,
  FaCamera,
  FaExclamationTriangle,
  FaFire,
  FaUserShield,
  FaCheckCircle,
  FaTimesCircle,
  FaCog,
  FaList,
} from 'react-icons/fa'
import toast from 'react-hot-toast'
import { detectViolence, detectFire, detectIntrusion, captureVideoFrame } from '../services/aiDetectionService'
import { getAllCameras } from '../services/cameraService'

const LiveMonitoring = () => {
  const { user } = useContext(AuthContext)
  const videoRef = useRef(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [detectionEnabled, setDetectionEnabled] = useState(false)
  const [detectionType, setDetectionType] = useState('violence') // violence, fire, intrusion
  const [detectionInterval, setDetectionInterval] = useState(3000) // milliseconds
  const [threshold, setThreshold] = useState(0.7)
  const [detectionResults, setDetectionResults] = useState([])
  const [currentDetection, setCurrentDetection] = useState(null)
  const [stats, setStats] = useState({
    totalDetections: 0,
    violenceDetected: 0,
    fireDetected: 0,
    intrusionDetected: 0,
  })

  // Camera selection state
  const [cameras, setCameras] = useState([])
  const [selectedCamera, setSelectedCamera] = useState(null)
  const [cameraMode, setCameraMode] = useState('webcam') // 'webcam' or 'database'
  const [loadingCameras, setLoadingCameras] = useState(false)

  const detectionIntervalRef = useRef(null)
  const streamRef = useRef(null)

  // Start webcam stream
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: false,
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setIsStreaming(true)
        setCameraMode('webcam')
        toast.success('Webcam stream started')
      }
    } catch (error) {
      console.error('Error accessing webcam:', error)
      toast.error('Failed to access webcam. Please check permissions.')
    }
  }

  // Load cameras from database
  const loadCameras = async () => {
    try {
      setLoadingCameras(true)
      const response = await getAllCameras()
      if (response.success) {
        setCameras(response.data || [])
        if (response.data && response.data.length > 0) {
          toast.success(`Loaded ${response.data.length} cameras from database`)
        } else {
          toast.info('No cameras found in database. Add cameras first.')
        }
      }
    } catch (error) {
      console.error('Failed to load cameras:', error)
      toast.error('Failed to load cameras from database')
    } finally {
      setLoadingCameras(false)
    }
  }

  // Start database camera stream
  const startDatabaseCamera = async (camera) => {
    try {
      setSelectedCamera(camera)
      
      // For webcam device index (like "0"), use getUserMedia
      if (camera.deviceIndex === '0' || camera.cameraUrl === '0') {
        await startWebcam()
        toast.success(`Started camera: ${camera.cameraName}`)
        return
      }

      // For RTSP/IP cameras, we need backend streaming support
      // For now, show message
      toast.info(`RTSP camera support coming soon. Camera: ${camera.cameraName}`)
      toast.info('Using webcam mode for now. Click "Start Webcam" instead.')
      
    } catch (error) {
      console.error('Error starting camera:', error)
      toast.error('Failed to start camera stream')
    }
  }

  // Load cameras on mount
  useEffect(() => {
    loadCameras()
  }, [])

  // Stop webcam stream
  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
      setIsStreaming(false)
      stopDetection()
      toast.success('Camera stream stopped')
    }
  }

  // Perform AI detection
  const performDetection = async () => {
    if (!videoRef.current || !isStreaming) {
      console.warn('Detection skipped: video or streaming not ready', { 
        hasVideoRef: !!videoRef.current, 
        isStreaming 
      })
      return
    }

    try {
      const imageBase64 = captureVideoFrame(videoRef.current)
      console.log('Captured frame, base64 length:', imageBase64?.length)
      
      if (!imageBase64 || imageBase64.length === 0) {
        console.error('Failed to capture frame or frame is empty')
        toast.error('Frame capture failed - check console (F12)')
        return
      }
      
      let result
      const requestData = {
        image: imageBase64,
        threshold: threshold,
        cameraId: selectedCamera?.id || null,
      }

      console.log(`Starting ${detectionType} detection...`, { frameSize: imageBase64.length, threshold })

      switch (detectionType) {
        case 'violence':
          result = await detectViolence(requestData.image, requestData.threshold, requestData.cameraId)
          break
        case 'fire':
          result = await detectFire(requestData.image, requestData.threshold, requestData.cameraId)
          break
        case 'intrusion':
          result = await detectIntrusion(requestData.image, requestData.threshold, requestData.cameraId)
          break
        default:
          console.error('Unknown detection type:', detectionType)
          return
      }

      console.log(`✓ Detection result for ${detectionType}:`, result)
      
      if (!result) {
        console.error('No result returned from detection service')
        toast.error('Detection service returned empty result')
        return
      }

      const detectionResult = {
        id: Date.now(),
        type: detectionType,
        timestamp: new Date().toLocaleString(),
        detected: result.detected,
        confidence: result.confidence,
        details: result.details,
        cameraId: selectedCamera?.id,
        cameraName: selectedCamera?.cameraName || 'Webcam',
      }

      setCurrentDetection(detectionResult)
      console.log('Detection result added to state:', detectionResult)
      
      if (result.detected) {
        console.log('✓ Threat detected! Adding to results.')
        setDetectionResults((prev) => [detectionResult, ...prev].slice(0, 10))
        
        // Update stats
        setStats((prev) => ({
          ...prev,
          totalDetections: prev.totalDetections + 1,
          [`${detectionType}Detected`]: prev[`${detectionType}Detected`] + 1,
        }))

        // Show alert
        const alertMessage = result.details?.message || `${detectionType} detected!`
        toast.error(alertMessage, {
          icon: detectionType === 'fire' ? '🔥' : detectionType === 'intrusion' ? '🚨' : '⚠️',
          duration: 5000,
        })
      } else {
        console.log('✓ No threat detected (normal frame)')
      }
    } catch (error) {
      console.error('❌ Detection error:', error)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
      toast.error(`❌ Detection failed: ${error.message}`)
    }
  }

  // Start detection loop
  const startDetection = () => {
    if (!isStreaming) {
      toast.error('Please start camera stream first')
      return
    }

    setDetectionEnabled(true)
    toast.success(`${detectionType} detection enabled`)
    
    // Run detection immediately
    performDetection()
    
    // Set up interval for continuous detection
    detectionIntervalRef.current = setInterval(() => {
      performDetection()
    }, detectionInterval)
  }

  // Stop detection loop
  const stopDetection = () => {
    setDetectionEnabled(false)
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current)
      detectionIntervalRef.current = null
    }
    toast.success('Detection stopped')
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopWebcam()
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
      }
    }
  }, [])

  // Update detection interval when changed
  useEffect(() => {
    if (detectionEnabled) {
      stopDetection()
      startDetection()
    }
  }, [detectionInterval, detectionType, threshold])

  const getDetectionIcon = (type) => {
    switch (type) {
      case 'violence':
        return <FaExclamationTriangle className="text-red-400" />
      case 'fire':
        return <FaFire className="text-orange-400" />
      case 'intrusion':
        return <FaUserShield className="text-yellow-400" />
      default:
        return <FaCamera className="text-blue-400" />
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Live AI Monitoring</h1>
            <p className="text-gray-400">Real-time YOLO detection with OpenCV</p>
          </div>
          <div className="flex gap-3">
            {!isStreaming ? (
              <>
                <button onClick={startWebcam} className="btn-primary flex items-center gap-2">
                  <FaPlay />
                  Start Webcam
                </button>
                <button 
                  onClick={() => document.getElementById('camera-select-modal').classList.remove('hidden')} 
                  className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-semibold flex items-center gap-2 transition-colors"
                >
                  <FaList />
                  Select Camera
                </button>
              </>
            ) : (
              <button
                onClick={stopWebcam}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold flex items-center gap-2 transition-colors"
              >
                <FaStop />
                Stop Camera
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Detections</span>
              <FaCamera className="text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.totalDetections}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Violence</span>
              <FaExclamationTriangle className="text-red-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.violenceDetected}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Fire</span>
              <FaFire className="text-orange-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.fireDetected}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Intrusion</span>
              <FaUserShield className="text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats.intrusionDetected}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Feed */}
          <div className="lg:col-span-2 space-y-4">
            <div className="glassmorphism p-6 rounded-xl border border-white/10">
              <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!isStreaming && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <FaVideo className="text-6xl text-gray-600 mb-4" />
                    <p className="text-gray-500 text-lg">Camera feed will appear here</p>
                  </div>
                )}
                {isStreaming && (
                  <div className="absolute top-4 left-4 flex gap-2">
                    <div className="px-3 py-1 bg-green-600 text-white text-sm font-semibold rounded-full flex items-center gap-2">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                      LIVE
                    </div>
                    {detectionEnabled && (
                      <div className="px-3 py-1 bg-red-600 text-white text-sm font-semibold rounded-full flex items-center gap-2">
                        <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                        AI DETECTING
                      </div>
                    )}
                    {selectedCamera && (
                      <div className="px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-full flex items-center gap-2">
                        <FaCamera />
                        {selectedCamera.cameraName}
                      </div>
                    )}
                    {cameraMode === 'webcam' && !selectedCamera && (
                      <div className="px-3 py-1 bg-purple-600 text-white text-sm font-semibold rounded-full flex items-center gap-2">
                        <FaCamera />
                        Webcam
                      </div>
                    )}
                  </div>
                )}
                {currentDetection && currentDetection.detected && (
                  <div className="absolute bottom-4 left-4 right-4 bg-red-600/90 backdrop-blur-sm p-4 rounded-lg border border-red-400">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{getDetectionIcon(currentDetection.type)}</div>
                      <div className="flex-1">
                        <p className="text-white font-bold mb-1">
                          {currentDetection.type.toUpperCase()} DETECTED!
                        </p>
                        <p className="text-white/90 text-sm">
                          {currentDetection.details?.message || 'Threat detected in camera feed'}
                        </p>
                        <p className="text-white/70 text-xs mt-1">
                          Confidence: {(currentDetection.confidence * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Detection Controls */}
            <div className="glassmorphism p-6 rounded-xl border border-white/10">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <FaCog />
                Detection Controls
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2 text-sm">Detection Type</label>
                  <select
                    value={detectionType}
                    onChange={(e) => setDetectionType(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50"
                    disabled={detectionEnabled}
                  >
                    <option value="violence">Violence / Crowd Detection</option>
                    <option value="fire">Fire Detection</option>
                    <option value="intrusion">Intrusion Detection</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-2 text-sm">
                    Detection Interval (seconds)
                  </label>
                  <select
                    value={detectionInterval}
                    onChange={(e) => setDetectionInterval(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50"
                  >
                    <option value={1000}>1 second (Fast)</option>
                    <option value={3000}>3 seconds (Normal)</option>
                    <option value={5000}>5 seconds (Slow)</option>
                    <option value={10000}>10 seconds (Very Slow)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 mb-2 text-sm">
                    Confidence Threshold: {(threshold * 100).toFixed(0)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="flex items-end">
                  {!detectionEnabled ? (
                    <button
                      onClick={startDetection}
                      disabled={!isStreaming}
                      className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FaPlay />
                      Start Detection
                    </button>
                  ) : (
                    <button
                      onClick={stopDetection}
                      className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <FaStop />
                      Stop Detection
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Detection History */}
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <h3 className="text-white font-bold mb-4">Detection History</h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {detectionResults.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-8">
                  No detections yet. Start detection to see results.
                </p>
              ) : (
                detectionResults.map((result) => (
                  <div
                    key={result.id}
                    className={`p-4 rounded-lg border ${
                      result.detected
                        ? 'bg-red-500/10 border-red-500/30'
                        : 'bg-green-500/10 border-green-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-xl">{getDetectionIcon(result.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-white font-semibold text-sm capitalize">
                            {result.type}
                          </p>
                          {result.detected ? (
                            <FaTimesCircle className="text-red-400 text-xs" />
                          ) : (
                            <FaCheckCircle className="text-green-400 text-xs" />
                          )}
                        </div>
                        <p className="text-gray-400 text-xs mb-1">{result.timestamp}</p>
                        <p className="text-gray-300 text-xs">
                          Confidence: {(result.confidence * 100).toFixed(1)}%
                        </p>
                        {result.details?.message && (
                          <p className="text-gray-400 text-xs mt-1">{result.details.message}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Camera Selection Modal */}
        <div id="camera-select-modal" className="hidden fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="glassmorphism rounded-xl border border-white/10 max-w-3xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <FaCamera className="text-primary" />
                Select Camera from Database
              </h2>
              <button
                onClick={() => document.getElementById('camera-select-modal').classList.add('hidden')}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              {loadingCameras ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-gray-400">Loading cameras...</p>
                </div>
              ) : cameras.length === 0 ? (
                <div className="text-center py-8">
                  <FaCamera className="text-6xl text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg mb-2">No cameras found</p>
                  <p className="text-gray-500 text-sm mb-4">Add cameras in Camera Management first</p>
                  <a href="/cameras" className="btn-primary inline-block">
                    Go to Camera Management
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cameras.map((camera) => (
                    <div
                      key={camera.id}
                      onClick={() => {
                        startDatabaseCamera(camera)
                        document.getElementById('camera-select-modal').classList.add('hidden')
                      }}
                      className="glassmorphism p-4 rounded-lg border border-white/10 hover:border-primary/50 cursor-pointer transition-all duration-300 group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-3 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                          <FaVideo className="text-blue-400 text-xl" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-semibold mb-1 group-hover:text-primary transition-colors">
                            {camera.cameraName}
                          </h3>
                          <p className="text-xs text-gray-500 truncate">{camera.cameraUrl || camera.deviceIndex}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs">
                            <span className="text-gray-400">
                              {camera.building} - {camera.floor} - {camera.room}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full ${
                                camera.status === 'ACTIVE'
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-gray-500/20 text-gray-400'
                              }`}
                            >
                              {camera.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default LiveMonitoring
