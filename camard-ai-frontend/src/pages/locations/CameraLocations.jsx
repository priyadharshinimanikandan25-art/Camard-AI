import { useState } from 'react'
import {
  FaMapMarkerAlt,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaBuilding,
  FaLayerGroup,
  FaDoorOpen,
  FaBriefcase,
} from 'react-icons/fa'
import DashboardLayout from '../../components/layout/DashboardLayout'
import toast from 'react-hot-toast'

const CameraLocations = () => {
  const [showModal, setShowModal] = useState(false)
  const [editingLocation, setEditingLocation] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState({
    building: '',
    floor: '',
    room: '',
    department: '',
    latitude: '',
    longitude: '',
  })

  const [locations, setLocations] = useState([
    {
      id: 1,
      building: 'Building A',
      floor: '3',
      room: '305',
      department: 'Security',
      latitude: '37.7749',
      longitude: '-122.4194',
      cameras: 8,
    },
    {
      id: 2,
      building: 'Building B',
      floor: '2',
      room: '203',
      department: 'Operations',
      latitude: '37.7750',
      longitude: '-122.4195',
      cameras: 6,
    },
    {
      id: 3,
      building: 'Building C',
      floor: '3',
      room: '301',
      department: 'IT',
      latitude: '37.7751',
      longitude: '-122.4196',
      cameras: 5,
    },
  ])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setFormData({
      building: '',
      floor: '',
      room: '',
      department: '',
      latitude: '',
      longitude: '',
    })
    setEditingLocation(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingLocation) {
      setLocations(
        locations.map((loc) =>
          loc.id === editingLocation.id ? { ...formData, id: loc.id, cameras: loc.cameras } : loc
        )
      )
      toast.success('Location updated successfully!')
    } else {
      const newLocation = {
        id: locations.length + 1,
        ...formData,
        cameras: 0,
      }
      setLocations([...locations, newLocation])
      toast.success('Location created successfully!')
    }
    setShowModal(false)
    resetForm()
  }

  const handleEdit = (location) => {
    setEditingLocation(location)
    setFormData({
      building: location.building,
      floor: location.floor,
      room: location.room,
      department: location.department,
      latitude: location.latitude,
      longitude: location.longitude,
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      setLocations(locations.filter((loc) => loc.id !== id))
      toast.success('Location deleted successfully!')
    }
  }

  const filteredLocations = locations.filter(
    (location) =>
      location.building.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.room.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Camera Locations</h1>
            <p className="text-gray-400">Manage camera location mappings</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <FaPlus />
            Add Location
          </button>
        </div>

        {/* Search */}
        <div className="glassmorphism p-6 rounded-xl border border-white/10">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search by building, department, or room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-gray-300 placeholder-gray-500 focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Locations</span>
              <FaMapMarkerAlt className="text-primary" />
            </div>
            <p className="text-3xl font-bold text-white">{locations.length}</p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Buildings</span>
              <FaBuilding className="text-cyan-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {new Set(locations.map((l) => l.building)).size}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Floors</span>
              <FaLayerGroup className="text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {new Set(locations.map((l) => l.floor)).size}
            </p>
          </div>
          <div className="glassmorphism p-6 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Departments</span>
              <FaBriefcase className="text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {new Set(locations.map((l) => l.department)).size}
            </p>
          </div>
        </div>

        {/* Locations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLocations.map((location) => (
            <div
              key={location.id}
              className="glassmorphism p-6 rounded-xl border border-white/10 hover:border-primary/50 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-primary/20 rounded-lg">
                  <FaMapMarkerAlt className="text-2xl text-primary" />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(location)}
                    className="p-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg transition-colors"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(location.id)}
                    className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-bold text-white mb-4">{location.building}</h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <FaLayerGroup />
                    <span>Floor</span>
                  </div>
                  <span className="text-white font-semibold">{location.floor}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <FaDoorOpen />
                    <span>Room</span>
                  </div>
                  <span className="text-white font-semibold">{location.room}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <FaBriefcase />
                    <span>Department</span>
                  </div>
                  <span className="text-white font-semibold">{location.department}</span>
                </div>

                <div className="pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Coordinates</span>
                    <span className="text-cyan-400 text-xs font-mono">
                      {location.latitude}, {location.longitude}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">Cameras</span>
                    <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-semibold">
                      {location.cameras}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="glassmorphism rounded-xl border border-white/10 max-w-2xl w-full">
              <div className="p-6 border-b border-white/10">
                <h2 className="text-2xl font-bold text-white">
                  {editingLocation ? 'Edit Location' : 'Add New Location'}
                </h2>
              </div>
              <form onSubmit={handleSubmit} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Building *</label>
                    <input
                      type="text"
                      name="building"
                      value={formData.building}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="Building A"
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
                      placeholder="3"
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
                      placeholder="305"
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
                      placeholder="Security"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Latitude *</label>
                    <input
                      type="text"
                      name="latitude"
                      value={formData.latitude}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="37.7749"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Longitude *</label>
                    <input
                      type="text"
                      name="longitude"
                      value={formData.longitude}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="-122.4194"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="btn-primary flex-1">
                    {editingLocation ? 'Update Location' : 'Create Location'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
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
      </div>
    </DashboardLayout>
  )
}

export default CameraLocations
