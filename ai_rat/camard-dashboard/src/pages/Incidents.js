import React, { useState, useEffect } from 'react';
import { incidentApi } from '../services/api';
import './Incidents.css';

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const response = await incidentApi.getAll();
      setIncidents(response.data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await incidentApi.updateStatus(id, { status: newStatus, notes: 'Status updated' });
      fetchIncidents();
    } catch (err) {
      setError(err.message);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'CRITICAL': return '#e74c3c';
      case 'HIGH': return '#f39c12';
      case 'MEDIUM': return '#f1c40f';
      case 'LOW': return '#2ecc71';
      default: return '#95a5a6';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'NEW': return '#3498db';
      case 'ACKNOWLEDGED': return '#9b59b6';
      case 'INVESTIGATING': return '#f39c12';
      case 'RESOLVED': return '#2ecc71';
      default: return '#95a5a6';
    }
  };

  return (
    <div className="incidents-page">
      <div className="page-header">
        <h2>🚨 Incidents Management</h2>
        <button className="btn-refresh" onClick={fetchIncidents}>🔄 Refresh</button>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {loading ? (
        <div className="loading">Loading incidents...</div>
      ) : incidents.length === 0 ? (
        <div className="no-data">No incidents found.</div>
      ) : (
        <div className="incidents-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Camera</th>
                <th>Risk Level</th>
                <th>Status</th>
                <th>Confidence</th>
                <th>Detected</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr key={incident.id}>
                  <td>#{incident.id}</td>
                  <td>{incident.incidentType}</td>
                  <td>Camera {incident.cameraId}</td>
                  <td>
                    <span
                      className="risk-badge"
                      style={{ backgroundColor: getRiskColor(incident.riskLevel) }}
                    >
                      {incident.riskLevel}
                    </span>
                  </td>
                  <td>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(incident.status) }}
                    >
                      {incident.status}
                    </span>
                  </td>
                  <td>{(incident.confidenceScore * 100).toFixed(0)}%</td>
                  <td>{new Date(incident.detectedAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      {incident.status === 'NEW' && (
                        <button
                          className="btn-action"
                          onClick={() => handleStatusUpdate(incident.id, 'ACKNOWLEDGED')}
                        >
                          Acknowledge
                        </button>
                      )}
                      {incident.status === 'ACKNOWLEDGED' && (
                        <button
                          className="btn-action"
                          onClick={() => handleStatusUpdate(incident.id, 'INVESTIGATING')}
                        >
                          Investigate
                        </button>
                      )}
                      {incident.status === 'INVESTIGATING' && (
                        <button
                          className="btn-action"
                          onClick={() => handleStatusUpdate(incident.id, 'RESOLVED')}
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Incidents;
