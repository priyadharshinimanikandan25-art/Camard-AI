import React, { useState, useEffect } from 'react';
import { cameraApi } from '../services/api';
import './Cameras.css';

function Cameras() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    cameraType: 'IP_CAMERA',
    connectionUrl: '',
    status: 'ONLINE',
    description: '',
  });

  useEffect(() => {
    fetchCameras();
  }, []);

  const fetchCameras = async () => {
    try {
      setLoading(true);
      const response = await cameraApi.getAll();
      setCameras(response.data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCamera = async (e) => {
    e.preventDefault();
    try {
      await cameraApi.create(formData);
      setFormData({
        name: '',
        cameraType: 'IP_CAMERA',
        connectionUrl: '',
        status: 'ONLINE',
        description: '',
      });
      setShowForm(false);
      fetchCameras();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create camera');
    }
  };

  const handleDeleteCamera = async (id) => {
    if (window.confirm('Are you sure you want to delete this camera?')) {
      try {
        await cameraApi.delete(id);
        fetchCameras();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div className="cameras-page">
      <div className="page-header">
        <h2>📹 Cameras Management</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '➕ Add Camera'}
        </button>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {showForm && (
        <form className="camera-form" onSubmit={handleCreateCamera}>
          <div className="form-row">
            <div className="form-group">
              <label>Camera Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select
                value={formData.cameraType}
                onChange={(e) => setFormData({ ...formData, cameraType: e.target.value })}
              >
                <option>IP_CAMERA</option>
                <option>RTSP</option>
                <option>WEBCAM</option>
                <option>MOBILE_CAMERA</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Connection URL</label>
            <input
              type="text"
              value={formData.connectionUrl}
              onChange={(e) => setFormData({ ...formData, connectionUrl: e.target.value })}
              placeholder="rtsp://192.168.1.100:554/stream"
              required
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary">Save Camera</button>
        </form>
      )}

      {loading ? (
        <div className="loading">Loading cameras...</div>
      ) : cameras.length === 0 ? (
        <div className="no-data">No cameras found. Click "Add Camera" to create one.</div>
      ) : (
        <div className="cameras-grid">
          {cameras.map((camera) => (
            <div key={camera.id} className="camera-card">
              <div className="card-header">
                <h3>{camera.name}</h3>
                <span className={`status-badge status-${camera.status.toLowerCase()}`}>
                  {camera.status}
                </span>
              </div>
              <div className="card-body">
                <p><strong>Type:</strong> {camera.cameraType}</p>
                <p><strong>URL:</strong> {camera.connectionUrl}</p>
                <p><strong>Location:</strong> {camera.locationId || 'N/A'}</p>
                <p><strong>Description:</strong> {camera.description || 'N/A'}</p>
              </div>
              <div className="card-actions">
                <button className="btn-small">Edit</button>
                <button
                  className="btn-small btn-danger"
                  onClick={() => handleDeleteCamera(camera.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Cameras;
