import React, { useState, useEffect } from 'react';
import { cameraApi, incidentApi, notificationApi } from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState({
    totalCameras: 0,
    onlineCameras: 0,
    totalIncidents: 0,
    unresolvedIncidents: 0,
    unreadNotifications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [cameras, incidents, notifications] = await Promise.all([
        cameraApi.getAll(),
        incidentApi.getUnresolved(),
        notificationApi.getUnread(1),
      ]);

      setStats({
        totalCameras: cameras.data.data?.length || 0,
        onlineCameras: cameras.data.data?.filter(c => c.status === 'ONLINE').length || 0,
        totalIncidents: incidents.data.data?.length || 0,
        unresolvedIncidents: incidents.data.data?.filter(i => i.status !== 'RESOLVED').length || 0,
        unreadNotifications: notifications.data.data?.length || 0,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <h2>Dashboard Overview</h2>

      {error && <div className="error-alert">{error}</div>}

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="stats-grid">
          <StatCard
            title="Total Cameras"
            value={stats.totalCameras}
            icon="📹"
            color="#3498db"
          />
          <StatCard
            title="Online Cameras"
            value={stats.onlineCameras}
            icon="✅"
            color="#2ecc71"
          />
          <StatCard
            title="Total Incidents"
            value={stats.totalIncidents}
            icon="🚨"
            color="#e74c3c"
          />
          <StatCard
            title="Unresolved Incidents"
            value={stats.unresolvedIncidents}
            icon="⚠️"
            color="#f39c12"
          />
          <StatCard
            title="Unread Notifications"
            value={stats.unreadNotifications}
            icon="🔔"
            color="#9b59b6"
          />
        </div>
      )}

      <div className="dashboard-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-btn">➕ Add Camera</button>
          <button className="action-btn">🔍 Create Incident</button>
          <button className="action-btn">🔄 Refresh Stats</button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <h3>{title}</h3>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );
}

export default Dashboard;
