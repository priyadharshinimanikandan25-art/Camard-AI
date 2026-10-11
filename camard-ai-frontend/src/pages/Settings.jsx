import { useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import DashboardLayout from '../components/layout/DashboardLayout'
import {
  FaCog,
  FaBell,
  FaLock,
  FaUser,
  FaSave,
  FaToggleOn,
  FaToggleOff,
  FaCamera,
  FaDatabase,
  FaServer,
} from 'react-icons/fa'
import toast from 'react-hot-toast'

const Settings = () => {
  const { user } = useContext(AuthContext)
  
  const [settings, setSettings] = useState({
    // Notification Settings
    emailNotifications: true,
    pushNotifications: true,
    incidentAlerts: true,
    maintenanceAlerts: false,
    
    // Detection Settings
    violenceDetectionThreshold: 0.7,
    fireDetectionThreshold: 0.7,
    intrusionDetectionThreshold: 0.5,
    crowdThreshold: 5,
    detectionInterval: 3,
    
    // Camera Settings
    autoRecording: true,
    recordingResolution: '1080p',
    compressionLevel: 'medium',
    
    // System Settings
    autoBackup: true,
    backupFrequency: 'daily',
    dataRetention: '30',
  })

  const handleToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const handleChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSave = () => {
    localStorage.setItem('camardSettings', JSON.stringify(settings))
    toast.success('Settings saved successfully!')
  }

  const handleReset = () => {
    toast.success('Settings reset to defaults')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <FaCog className="text-primary" />
            System Settings
          </h1>
          <p className="text-gray-400">Manage detection, camera, and system configurations</p>
        </div>

        {/* Notification Settings */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FaBell className="text-yellow-400" />
            Notification Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-semibold">Email Notifications</p>
                <p className="text-gray-400 text-sm">Receive email alerts for incidents</p>
              </div>
              <button
                onClick={() => handleToggle('emailNotifications')}
                className="text-2xl"
              >
                {settings.emailNotifications ? (
                  <FaToggleOn className="text-green-400" />
                ) : (
                  <FaToggleOff className="text-gray-600" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-semibold">Push Notifications</p>
                <p className="text-gray-400 text-sm">Receive browser push notifications</p>
              </div>
              <button
                onClick={() => handleToggle('pushNotifications')}
                className="text-2xl"
              >
                {settings.pushNotifications ? (
                  <FaToggleOn className="text-green-400" />
                ) : (
                  <FaToggleOff className="text-gray-600" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-semibold">Incident Alerts</p>
                <p className="text-gray-400 text-sm">Alert on detected incidents (violence, fire, intrusion)</p>
              </div>
              <button
                onClick={() => handleToggle('incidentAlerts')}
                className="text-2xl"
              >
                {settings.incidentAlerts ? (
                  <FaToggleOn className="text-green-400" />
                ) : (
                  <FaToggleOff className="text-gray-600" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-semibold">Maintenance Alerts</p>
                <p className="text-gray-400 text-sm">Alert on system maintenance and updates</p>
              </div>
              <button
                onClick={() => handleToggle('maintenanceAlerts')}
                className="text-2xl"
              >
                {settings.maintenanceAlerts ? (
                  <FaToggleOn className="text-green-400" />
                ) : (
                  <FaToggleOff className="text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Detection Settings */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FaCamera className="text-blue-400" />
            AI Detection Settings
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Violence Detection Threshold
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.violenceDetectionThreshold}
                  onChange={(e) => handleChange('violenceDetectionThreshold', parseFloat(e.target.value))}
                  className="flex-1"
                />
                <span className="text-white font-bold min-w-[50px]">
                  {(settings.violenceDetectionThreshold * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Fire Detection Threshold
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.fireDetectionThreshold}
                  onChange={(e) => handleChange('fireDetectionThreshold', parseFloat(e.target.value))}
                  className="flex-1"
                />
                <span className="text-white font-bold min-w-[50px]">
                  {(settings.fireDetectionThreshold * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Intrusion Detection Threshold
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.intrusionDetectionThreshold}
                  onChange={(e) => handleChange('intrusionDetectionThreshold', parseFloat(e.target.value))}
                  className="flex-1"
                />
                <span className="text-white font-bold min-w-[50px]">
                  {(settings.intrusionDetectionThreshold * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Crowd Threshold (persons)
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={settings.crowdThreshold}
                onChange={(e) => handleChange('crowdThreshold', parseInt(e.target.value))}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Detection Interval (seconds)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.detectionInterval}
                onChange={(e) => handleChange('detectionInterval', parseInt(e.target.value))}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
              />
            </div>
          </div>
        </div>

        {/* Camera Settings */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FaCamera className="text-cyan-400" />
            Camera Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-semibold">Auto Recording</p>
                <p className="text-gray-400 text-sm">Automatically record video on incident detection</p>
              </div>
              <button
                onClick={() => handleToggle('autoRecording')}
                className="text-2xl"
              >
                {settings.autoRecording ? (
                  <FaToggleOn className="text-green-400" />
                ) : (
                  <FaToggleOff className="text-gray-600" />
                )}
              </button>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Recording Resolution
              </label>
              <select
                value={settings.recordingResolution}
                onChange={(e) => handleChange('recordingResolution', e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
              >
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
                <option value="2K">2K</option>
                <option value="4K">4K</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Compression Level
              </label>
              <select
                value={settings.compressionLevel}
                onChange={(e) => handleChange('compressionLevel', e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
              >
                <option value="low">Low (Higher Quality)</option>
                <option value="medium">Medium (Balanced)</option>
                <option value="high">High (Lower Quality)</option>
              </select>
            </div>
          </div>
        </div>

        {/* System Settings */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FaServer className="text-purple-400" />
            System Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-semibold">Auto Backup</p>
                <p className="text-gray-400 text-sm">Automatically backup system data</p>
              </div>
              <button
                onClick={() => handleToggle('autoBackup')}
                className="text-2xl"
              >
                {settings.autoBackup ? (
                  <FaToggleOn className="text-green-400" />
                ) : (
                  <FaToggleOff className="text-gray-600" />
                )}
              </button>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Backup Frequency
              </label>
              <select
                value={settings.backupFrequency}
                onChange={(e) => handleChange('backupFrequency', e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 font-semibold">
                Data Retention (days)
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={settings.dataRetention}
                onChange={(e) => handleChange('dataRetention', e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end">
          <button
            onClick={handleReset}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
          >
            Reset to Defaults
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold flex items-center gap-2 transition-colors"
          >
            <FaSave />
            Save Settings
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Settings
