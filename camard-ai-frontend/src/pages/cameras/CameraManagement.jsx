import { useState, useContext, useEffect } from 'react'
import { AuthContext } from '../../context/AuthContext'
import {
  FaCamera,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaTimesCircle,
  FaMapMarkerAlt,
  FaBuilding,
  FaVideo,
  FaSpinner,
  FaChevronDown,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'
import { getAllCameras, createCamera, updateCamera, deleteCamera, updateCameraStatus } from '../../services/cameraService'

const CameraManagement = () => {
  const { user } = useContext(AuthContext)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedCamera, setSelectedCamera] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [cameras, setCameras] = useState([])
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  const [formData, setFormData] = useState({
    cameraName: '',
    cameraType: '',
    cameraUrl: '',
    deviceIndex: '',
    organizationName: '',
    building: '',
    floor: '',
    room: '',
    department: '',
    status: 'ACTIVE',
  })

  const cameraTypes = [
    { value: 'WEBCAM', label: 'Webcam' },
    { value: 'IP_CAMERA', label: 'IP Camera' },
    { value: 'CCTV', label: 'CCTV' },
    { value: 'MOBILE_CAMERA', label: 'Mobile Camera' },
  ]
  const statusOptions = ['ACTIVE', 'INACTIVE', 'MAINTENANCE']
  
  // Helper to format camera type for display
  const formatCameraType = (type) => {
    const typeObj = cameraTypes.find(t => t.value === type)
    return typeObj ? typeObj.label : type
  }

  // Load cameras on component mount
  useEffect(() => {
    loadCameras()
  }, [])

  const loadCameras = async () => {
    try {
      setLoading(true)
      const response = await getAllCameras()
      if (response.success) {
        setCameras(response.data || [])
      }
    } catch (error) {
      console.error('Failed to load cameras:', error)
      toast.error('Failed to load cameras')
      // Keep empty array on error
      setCameras([])
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setFormData({
      cameraName: '',
      cameraType: '',
      cameraUrl: '',
      deviceIndex: '',
      organizationName: '',
      building: '',
      floor: '',
      room: '',
      department: '',
      status: 'ACTIVE',
    })
  }

  const handleAddCamera = async (e) => {
    e.preventDefault()
    try {
      const response = await createCamera(formData)
      if (response.success) {
        toast.success('Camera added successfully!')
        setShowAddModal(false)
        resetForm()
        loadCameras() // Reload cameras from database
      } else {
        toast.error(response.message || 'Failed to add camera')
      }
    } catch (error) {
      console.error('Add camera error:', error)
      toast.error(error.response?.data?.message || 'Failed to add camera')
    }
  }

  const handleEditCamera = (camera) => {
    setSelectedCamera(camera)
    setFormData(camera)
    setShowEditModal(true)
  }

  const handleUpdateCamera = async (e) => {
    e.preventDefault()
    try {
      const response = await updateCamera(selectedCamera.id, formData)
      if (response.success) {
        toast.success('Camera updated successfully!')
        setShowEditModal(false)
        resetForm()
        setSelectedCamera(null)
        loadCameras() // Reload cameras from database
      } else {
        toast.error(response.message || 'Failed to update camera')
      }
    } catch (error) {
      console.error('Update camera error:', error)
      toast.error(error.response?.data?.message || 'Failed to update camera')
    }
  }

  const handleDeleteCamera = async (id) => {
    if (window.confirm('Are you sure you want to delete this camera?')) {
      try {
        const response = await deleteCamera(id)
        if (response.success) {
          toast.success('Camera deleted successfully!')
          loadCameras() // Reload cameras from database
        } else {
          toast.error(response.message || 'Failed to delete camera')
        }
      } catch (error) {
        console.error('Delete camera error:', error)
        toast.error(error.response?.data?.message || 'Failed to delete camera')
      }
    }
  }

  const handleStatusChange = async (cameraId, newStatus) => {
    try {
      setUpdatingStatusId(cameraId)
      const response = await updateCameraStatus(cameraId, newStatus)
      if (response.success) {
        toast.success('Camera status updated successfully!')
        loadCameras()
      } else {
        toast.error(response.message || 'Failed to update camera status')
      }
    } catch (error) {
      console.error('Update camera status error:', error)
      toast.error(error.response?.data?.message || 'Failed to update camera status')
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const filteredCameras = cameras.filter((camera) => {
    const matchesSearch =
      camera.cameraName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      camera.building.toLowerCase().includes(searchTerm.toLowerCase()) ||
      camera.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'ALL' || camera.status === filterStatus
    return matchesSearch && matchesFilter
  })

  // Roles that can add/edit cameras
  const isAdmin = user?.role === 'ADMIN'
  const canManageCameras = ['ADMIN', 'MANAGER', 'OPERATOR'].includes(user?.role)
  const canDeleteCameras = ['ADMIN'].includes(user?.role)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Camera Management</h1>
            <p className="text-gray-400">Manage and configure surveillance cameras</p>
          </div>
          {canManageCameras && (
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <FaPlus />
              Add Camera
            </button>
          )}
        </div>

        {/* Search and Filter */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search by name, building, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            <div className="flex items-center gap-2">
              <FaFilter className="text-gray-500" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="MAINTENANCE">Maintenance</option>
              </select>
            </div>
          </div>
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
              <span className="text-gray-400 text-sm">Active</span>
              <FaCheckCircle className="text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter((c) => c.status === 'ACTIVE').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Inactive</span>
              <FaTimesCircle className="text-red-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter((c) => c.status === 'INACTIVE').length}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Maintenance</span>
              <FaVideo className="text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {cameras.filter((c) => c.status === 'MAINTENANCE').length}
            </p>
          </div>
        </div>

        {/* Cameras Table */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <FaSpinner className="text-4xl text-primary animate-spin mb-4" />
              <p className="text-gray-400">Loading cameras...</p>
            </div>
          ) : filteredCameras.length === 0 ? (
            <div className="text-center py-12">
              <FaCamera className="text-6xl text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-2">No cameras found</p>
              <p className="text-gray-500 text-sm">
                {cameras.length === 0
                  ? 'Add your first camera to get started'
                  : 'Try adjusting your search or filter'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Camera Name</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Type</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Location</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Department</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Status</th>
                  {canManageCameras && (
                    <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredCameras.map((camera) => (
                  <tr
                    key={camera.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg">
                          <FaCamera className="text-blue-400" />
                        </div>
                        <div>
                          <p className="text-white font-semibold">{camera.cameraName}</p>
                          <p className="text-xs text-gray-500">{camera.cameraUrl}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-gray-300">{formatCameraType(camera.cameraType)}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-300 text-sm">
                        <FaMapMarkerAlt className="text-primary" />
                        <span>
                          {camera.building}, Floor {camera.floor}, Room {camera.room}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-300 text-sm">
                        <FaBuilding className="text-cyan-400" />
                        <span>{camera.department}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {canManageCameras ? (
                        <select
                          value={camera.status}
                          onChange={(e) => handleStatusChange(camera.id, e.target.value)}
                          disabled={updatingStatusId === camera.id}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                            updatingStatusId === camera.id
                              ? 'opacity-50 cursor-wait'
                              : camera.status === 'ACTIVE'
                              ? 'bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30'
                              : camera.status === 'MAINTENANCE'
                              ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30'
                              : 'bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30'
                          }`}
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            camera.status === 'ACTIVE'
                              ? 'bg-green-500/20 text-green-400'
                              : camera.status === 'MAINTENANCE'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {camera.status}
                        </span>
                      )}
                    </td>
                    {canManageCameras && (
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditCamera(camera)}
                            className="p-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg transition-colors"
                            title="Edit Camera"
                          >
                            <FaEdit />
                          </button>
                          {canDeleteCameras && (
                            <button
                              onClick={() => handleDeleteCamera(camera.id)}
                              className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors"
                              title="Delete Camera"
                            >
                              <FaTrash />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>

        {/* Add Camera Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism rounded-xl border border-white/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10">
                <h2 className="text-2xl font-bold text-white">Add New Camera</h2>
              </div>
              <form onSubmit={handleAddCamera} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Camera Name *</label>
                    <input
                      type="text"
                      name="cameraName"
                      value={formData.cameraName}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Camera Type *</label>
                    <select
                      name="cameraType"
                      value={formData.cameraType}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      <option value="">Select Type</option>
                      {cameraTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-300 mb-2 font-medium">Camera URL *</label>
                    <input
                      type="text"
                      name="cameraUrl"
                      value={formData.cameraUrl}
                      onChange={handleInputChange}
                      placeholder="rtsp://192.168.1.1:554/stream"
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Device Index</label>
                    <input
                      type="text"
                      name="deviceIndex"
                      value={formData.deviceIndex}
                      onChange={handleInputChange}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Organization Name *</label>
                    <input
                      type="text"
                      name="organizationName"
                      value={formData.organizationName}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Building *</label>
                    <input
                      type="text"
                      name="building"
                      value={formData.building}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Floor *</label>
                    <input
                      type="text"
                      name="floor"
                      value={formData.floor}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Room *</label>
                    <input
                      type="text"
                      name="room"
                      value={formData.room}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Department *</label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Status *</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="btn-primary flex-1">
                    Add Camera
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false)
                      resetForm()
                    }}
                    className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Camera Modal */}
        {showEditModal && selectedCamera && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism rounded-xl border border-white/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10">
                <h2 className="text-2xl font-bold text-white">Edit Camera</h2>
              </div>
              <form onSubmit={handleUpdateCamera} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Camera Name *</label>
                    <input
                      type="text"
                      name="cameraName"
                      value={formData.cameraName}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Camera Type *</label>
                    <select
                      name="cameraType"
                      value={formData.cameraType}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      <option value="">Select Type</option>
                      {cameraTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-300 mb-2 font-medium">Camera URL *</label>
                    <input
                      type="text"
                      name="cameraUrl"
                      value={formData.cameraUrl}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Device Index</label>
                    <input
                      type="text"
                      name="deviceIndex"
                      value={formData.deviceIndex}
                      onChange={handleInputChange}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Organization Name *</label>
                    <input
                      type="text"
                      name="organizationName"
                      value={formData.organizationName}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Building *</label>
                    <input
                      type="text"
                      name="building"
                      value={formData.building}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Floor *</label>
                    <input
                      type="text"
                      name="floor"
                      value={formData.floor}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Room *</label>
                    <input
                      type="text"
                      name="room"
                      value={formData.room}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Department *</label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Status *</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="btn-primary flex-1">
                    Update Camera
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false)
                      resetForm()
                      setSelectedCamera(null)
                    }}
                    className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default CameraManagement
