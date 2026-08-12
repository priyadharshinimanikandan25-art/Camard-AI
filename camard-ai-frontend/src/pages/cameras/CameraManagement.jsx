import { useState, useContext } from 'react'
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
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const CameraManagement = () => {
  const { user } = useContext(AuthContext)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedCamera, setSelectedCamera] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')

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

  const [cameras, setCameras] = useState([
    {
      id: 1,
      cameraName: 'Camera-A-105',
      cameraType: 'IP Camera',
      cameraUrl: 'rtsp://192.168.1.105:554/stream',
      deviceIndex: '0',
      organizationName: 'Camard AI',
      building: 'Building A',
      floor: '3',
      room: '305',
      department: 'Security',
      status: 'ACTIVE',
    },
    {
      id: 2,
      cameraName: 'Camera-B-203',
      cameraType: 'CCTV',
      cameraUrl: 'rtsp://192.168.1.203:554/stream',
      deviceIndex: '1',
      organizationName: 'Camard AI',
      building: 'Building B',
      floor: '2',
      room: '203',
      department: 'Operations',
      status: 'ACTIVE',
    },
    {
      id: 3,
      cameraName: 'Camera-C-301',
      cameraType: 'IP Camera',
      cameraUrl: 'rtsp://192.168.1.301:554/stream',
      deviceIndex: '2',
      organizationName: 'Camard AI',
      building: 'Building C',
      floor: '3',
      room: '301',
      department: 'IT',
      status: 'INACTIVE',
    },
  ])

  const cameraTypes = ['Webcam', 'CCTV', 'IP Camera', 'Mobile Camera']
  const statusOptions = ['ACTIVE', 'INACTIVE', 'MAINTENANCE']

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

  const handleAddCamera = (e) => {
    e.preventDefault()
    const newCamera = {
      id: cameras.length + 1,
      ...formData,
    }
    setCameras([...cameras, newCamera])
    toast.success('Camera added successfully!')
    setShowAddModal(false)
    resetForm()
  }

  const handleEditCamera = (camera) => {
    setSelectedCamera(camera)
    setFormData(camera)
    setShowEditModal(true)
  }

  const handleUpdateCamera = (e) => {
    e.preventDefault()
    setCameras(
      cameras.map((cam) => (cam.id === selectedCamera.id ? { ...formData, id: cam.id } : cam))
    )
    toast.success('Camera updated successfully!')
    setShowEditModal(false)
    resetForm()
    setSelectedCamera(null)
  }

  const handleDeleteCamera = (id) => {
    if (window.confirm('Are you sure you want to delete this camera?')) {
      setCameras(cameras.filter((cam) => cam.id !== id))
      toast.success('Camera deleted successfully!')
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

  const isAdmin = user?.role === 'ADMIN'

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Camera Management</h1>
            <p className="text-gray-400">Manage and configure surveillance cameras</p>
          </div>
          {isAdmin && (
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
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Camera Name</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Type</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Location</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Department</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold text-sm">Status</th>
                  {isAdmin && (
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
                      <span className="text-gray-300">{camera.cameraType}</span>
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
                    </td>
                    {isAdmin && (
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditCamera(camera)}
                            className="p-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg transition-colors"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDeleteCamera(camera.id)}
                            className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
                        <option key={type} value={type}>
                          {type}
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
                        <option key={type} value={type}>
                          {type}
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
