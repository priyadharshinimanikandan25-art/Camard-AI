import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import {
  FaUser,
  FaLock,
  FaMoon,
  FaSignOutAlt,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaUserCircle,
  FaEye,
  FaEyeSlash,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const Settings = () => {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('profile')
  const [darkMode, setDarkMode] = useState(true)

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || '',
    organizationName: user?.organizationName || '',
    role: user?.role || '',
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleProfileChange = (e) => {
    const { name, value } = e.target
    setProfileData((prev) => ({ ...prev, [name]: value }))
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData((prev) => ({ ...prev, [name]: value }))
  }

  const handleProfileSubmit = (e) => {
    e.preventDefault()
    toast.success('Profile updated successfully!')
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match!')
      return
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long!')
      return
    }
    toast.success('Password changed successfully!')
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  }

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: FaUser },
    { id: 'password', label: 'Change Password', icon: FaLock },
    { id: 'preferences', label: 'Preferences', icon: FaMoon },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
          <p className="text-gray-400">Manage your account settings and preferences</p>
        </div>

        {/* User Info Card */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-cyan-500 rounded-full flex items-center justify-center">
              <FaUserCircle className="text-4xl text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{user?.fullName}</h2>
              <p className="text-gray-400">{user?.email}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-semibold">
                {user?.role}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="glassmorphism rounded-xl border border-white/10 overflow-hidden">
          <div className="flex border-b border-white/10">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary/20 text-primary border-b-2 border-primary'
                      : 'text-gray-400 hover:bg-white/5'
                  }`}
                >
                  <Icon />
                  <span className="hidden md:inline">{tab.label}</span>
                </button>
              )
            })}
          </div>

          <div className="p-6">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Profile Information</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-primary" />
                        Full Name
                      </div>
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={profileData.fullName}
                      onChange={handleProfileChange}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">
                      <div className="flex items-center gap-2">
                        <FaEnvelope className="text-primary" />
                        Email Address
                      </div>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      className="input-field"
                      required
                      disabled
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">
                      <div className="flex items-center gap-2">
                        <FaPhone className="text-primary" />
                        Phone Number
                      </div>
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={profileData.phoneNumber}
                      onChange={handleProfileChange}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">
                      <div className="flex items-center gap-2">
                        <FaBuilding className="text-primary" />
                        Organization
                      </div>
                    </label>
                    <input
                      type="text"
                      name="organizationName"
                      value={profileData.organizationName}
                      onChange={handleProfileChange}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">
                      <div className="flex items-center gap-2">
                        <FaUserCircle className="text-primary" />
                        Role
                      </div>
                    </label>
                    <input
                      type="text"
                      name="role"
                      value={profileData.role}
                      className="input-field"
                      disabled
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </form>
            )}

            {/* Password Tab */}
            {activeTab === 'password' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Change Password</h3>

                <div className="space-y-6 max-w-md">
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        className="input-field pr-12"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition"
                      >
                        {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="input-field pr-12"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition"
                      >
                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Password must be at least 8 characters long
                    </p>
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="input-field pr-12"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition"
                      >
                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn-primary">
                  Change Password
                </button>
              </form>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Preferences</h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-primary/20 rounded-lg">
                        <FaMoon className="text-primary" />
                      </div>
                      <div>
                        <h4 className="text-white font-semibold">Dark Theme</h4>
                        <p className="text-gray-400 text-sm">Use dark theme for the interface</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={darkMode}
                        onChange={() => {
                          setDarkMode(!darkMode)
                          toast.success(`Dark theme ${!darkMode ? 'enabled' : 'disabled'}`)
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                      <FaSignOutAlt className="text-red-400" />
                      Danger Zone
                    </h4>
                    <p className="text-gray-400 text-sm mb-4">
                      Once you logout, you'll need to login again to access your account.
                    </p>
                    <button
                      onClick={handleLogout}
                      className="px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-semibold transition-colors flex items-center gap-2"
                    >
                      <FaSignOutAlt />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Settings
