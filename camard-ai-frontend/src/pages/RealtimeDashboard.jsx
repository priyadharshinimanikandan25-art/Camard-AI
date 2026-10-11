import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, Camera, Activity, Radio, Bell } from 'lucide-react';

/**
 * Real-Time CAMARD AI Dashboard
 * Features:
 * - Live camera feeds (4x grid)
 * - Real-time incident detection
 * - WebSocket-based alerts
 * - Threat severity indicators
 * - Live statistics
 */

const RealtimeDashboard = () => {
  const wsRef = useRef(null);
  const [cameras, setCameras] = useState([
    {
      id: 'cam-001',
      name: 'Main Entrance',
      location: 'Gate 1',
      status: 'ONLINE',
      fps: 28.5,
      latency: '47ms',
      detections: 0,
    },
    {
      id: 'cam-002',
      name: 'Parking Lot',
      location: 'Zone A',
      status: 'ONLINE',
      fps: 26.8,
      latency: '49ms',
      detections: 0,
    },
    {
      id: 'cam-003',
      name: 'Conference Room',
      location: 'Floor 2',
      status: 'ONLINE',
      fps: 24.1,
      latency: '51ms',
      detections: 0,
    },
    {
      id: 'cam-004',
      name: 'Server Room',
      location: 'Basement',
      status: 'OFFLINE',
      fps: 0,
      latency: 'N/A',
      detections: 0,
    },
  ]);

  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    totalIncidents: 0,
    activeAlerts: 0,
    violenceDetected: 0,
    fireDetected: 0,
    intrusionDetected: 0,
  });

  const [alerts, setAlerts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  // Connect to WebSocket
  useEffect(() => {
    const connectWebSocket = () => {
      try {
        wsRef.current = new WebSocket('ws://localhost:8080/ws');

        wsRef.current.onopen = () => {
          console.log('WebSocket connected');
          setIsConnected(true);
        };

        wsRef.current.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            handleWebSocketMessage(message);
          } catch (e) {
            console.error('Error parsing WebSocket message:', e);
          }
        };

        wsRef.current.onerror = (error) => {
          console.error('WebSocket error:', error);
          setIsConnected(false);
        };

        wsRef.current.onclose = () => {
          console.log('WebSocket disconnected');
          setIsConnected(false);
          // Reconnect after 3 seconds
          setTimeout(connectWebSocket, 3000);
        };
      } catch (error) {
        console.error('WebSocket connection error:', error);
      }
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Simulate real-time incidents (for demo)
  useEffect(() => {
    const simulateIncidents = setInterval(() => {
      const threatTypes = ['VIOLENCE', 'FIRE', 'INTRUSION'];
      const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
      const randomCamera = cameras[Math.floor(Math.random() * cameras.length)];

      if (randomCamera.status === 'ONLINE' && Math.random() > 0.7) {
        const newIncident = {
          id: `inc-${Date.now()}`,
          camera_id: randomCamera.id,
          cameraName: randomCamera.name,
          threatType: threatTypes[Math.floor(Math.random() * threatTypes.length)],
          confidence: (Math.random() * 0.4 + 0.6).toFixed(2),
          severity: severities[Math.floor(Math.random() * severities.length)],
          timestamp: new Date().toLocaleTimeString(),
          status: 'DETECTED',
        };

        setIncidents((prev) => [newIncident, ...prev.slice(0, 19)]);
        setStats((prev) => ({
          ...prev,
          totalIncidents: prev.totalIncidents + 1,
          activeAlerts: prev.activeAlerts + 1,
          [newIncident.threatType.toLowerCase() + 'Detected']:
            prev[newIncident.threatType.toLowerCase() + 'Detected'] + 1,
        }));

        // Create alert
        const alert = {
          id: `alert-${Date.now()}`,
          message: `${newIncident.threatType} detected at ${randomCamera.name}`,
          severity: newIncident.severity,
          timestamp: new Date(),
        };
        setAlerts((prev) => [alert, ...prev.slice(0, 9)]);

        // Auto-remove alert after 5 seconds
        setTimeout(() => {
          setAlerts((prev) => prev.filter((a) => a.id !== alert.id));
        }, 5000);
      }

      // Update detection counts
      setCameras((prev) =>
        prev.map((cam) => ({
          ...cam,
          detections: cam.status === 'ONLINE' ? cam.detections + Math.floor(Math.random() * 2) : 0,
        }))
      );
    }, 3000);

    return () => clearInterval(simulateIncidents);
  }, [cameras]);

  const handleWebSocketMessage = (message) => {
    switch (message.type) {
      case 'incident_detected':
        setIncidents((prev) => [message.data, ...prev.slice(0, 19)]);
        setStats((prev) => ({
          ...prev,
          totalIncidents: prev.totalIncidents + 1,
          activeAlerts: prev.activeAlerts + 1,
        }));
        break;
      case 'alert':
        setAlerts((prev) => [message.data, ...prev.slice(0, 9)]);
        break;
      case 'camera_status':
        setCameras((prev) =>
          prev.map((cam) =>
            cam.id === message.data.camera_id ? { ...cam, status: message.data.status } : cam
          )
        );
        break;
      default:
        break;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-900 border-red-500';
      case 'HIGH':
        return 'bg-orange-900 border-orange-500';
      case 'MEDIUM':
        return 'bg-yellow-900 border-yellow-500';
      case 'LOW':
        return 'bg-blue-900 border-blue-500';
      default:
        return 'bg-gray-900 border-gray-500';
    }
  };

  const getThreatColor = (threatType) => {
    switch (threatType) {
      case 'VIOLENCE':
        return 'text-red-400';
      case 'FIRE':
        return 'text-orange-400';
      case 'INTRUSION':
        return 'text-yellow-400';
      default:
        return 'text-blue-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Radio className={`w-8 h-8 ${isConnected ? 'text-green-500 animate-pulse' : 'text-red-500'}`} />
            <h1 className="text-4xl font-bold text-white">CAMARD AI</h1>
            <span className="px-3 py-1 bg-green-900 text-green-300 rounded-full text-sm font-semibold">
              LIVE
            </span>
          </div>
          <div className="text-right">
            <p className="text-gray-300">Real-Time Surveillance System</p>
            <p className="text-xs text-gray-500 mt-1">
              Connected: {isConnected ? 'Yes ✓' : 'Reconnecting...'}
            </p>
          </div>
        </div>
      </div>

      {/* Real-Time Alerts */}
      {alerts.length > 0 && (
        <div className="fixed top-6 right-6 space-y-2 z-50">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`animate-bounce p-4 rounded-lg border-l-4 ${getSeverityColor(alert.severity)} shadow-2xl`}
            >
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-white animate-pulse" />
                <div>
                  <p className="text-white font-semibold text-sm">{alert.message}</p>
                  <p className="text-gray-400 text-xs">{alert.timestamp.toLocaleTimeString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Incidents" value={stats.totalIncidents} color="blue" />
        <StatCard label="Active Alerts" value={stats.activeAlerts} color="red" />
        <StatCard label="Violence" value={stats.violenceDetected} color="red" />
        <StatCard label="Fire" value={stats.fireDetected} color="orange" />
        <StatCard label="Intrusion" value={stats.intrusionDetected} color="yellow" />
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Camera Feeds */}
        <div className="lg:col-span-2">
          <div className="bg-gray-900 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center gap-2 mb-4">
              <Camera className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-bold text-white">Live Camera Feeds</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {cameras.map((camera) => (
                <CameraFeed key={camera.id} camera={camera} />
              ))}
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="space-y-4">
          <div className="bg-gray-900 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-green-400" />
              <h2 className="text-xl font-bold text-white">System Status</h2>
            </div>
            <div className="space-y-3">
              <StatusItem label="Backend" status="online" />
              <StatusItem label="Database" status="online" />
              <StatusItem label="WebSocket" status={isConnected ? 'online' : 'offline'} />
              <StatusItem label="Processing" status="active" />
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg border border-gray-700 p-4">
            <h3 className="text-lg font-bold text-white mb-3">Camera Status</h3>
            <div className="space-y-2">
              {cameras.map((camera) => (
                <div key={camera.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        camera.status === 'ONLINE' ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    />
                    <span className="text-gray-300">{camera.name}</span>
                  </div>
                  <span className={camera.status === 'ONLINE' ? 'text-green-400' : 'text-red-400'}>
                    {camera.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="bg-gray-900 rounded-lg border border-gray-700 p-4">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <h2 className="text-xl font-bold text-white">Recent Incidents</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-gray-300">
            <thead className="text-gray-400 border-b border-gray-700">
              <tr>
                <th className="text-left p-3">Timestamp</th>
                <th className="text-left p-3">Camera</th>
                <th className="text-left p-3">Threat Type</th>
                <th className="text-left p-3">Confidence</th>
                <th className="text-left p-3">Severity</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {incidents.slice(0, 10).map((incident) => (
                <tr key={incident.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="p-3">{incident.timestamp}</td>
                  <td className="p-3">{incident.cameraName}</td>
                  <td className={`p-3 font-semibold ${getThreatColor(incident.threatType)}`}>
                    {incident.threatType}
                  </td>
                  <td className="p-3">{(incident.confidence * 100).toFixed(0)}%</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${getSeverityColor(
                        incident.severity
                      )}`}
                    >
                      {incident.severity}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-1 rounded text-xs bg-green-900 text-green-300">
                      {incident.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * Camera Feed Component
 */
const CameraFeed = ({ camera }) => {
  return (
    <div
      className={`relative rounded-lg overflow-hidden border-2 ${
        camera.status === 'ONLINE' ? 'border-green-500' : 'border-red-500'
      } bg-black aspect-video flex items-center justify-center`}
    >
      {/* Camera simulation */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-900 via-slate-900 to-black opacity-70" />

      {/* Grid overlay */}
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-10">
        {Array(9)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="border border-white" />
          ))}
      </div>

      {/* Center indicator */}
      <div className="absolute inset-0 flex items-center justify-center">
        {camera.status === 'ONLINE' ? (
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-2 rounded-full border-4 border-green-500 animate-pulse flex items-center justify-center">
              <Camera className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-green-400 font-semibold text-sm">RECORDING</p>
            <p className="text-gray-400 text-xs">{camera.fps} FPS</p>
          </div>
        ) : (
          <div className="text-center">
            <Camera className="w-12 h-12 mx-auto text-red-500 opacity-50" />
            <p className="text-red-400 font-semibold text-sm mt-2">OFFLINE</p>
          </div>
        )}
      </div>

      {/* Camera info */}
      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black to-transparent">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-white font-semibold text-sm">{camera.name}</p>
            <p className="text-gray-400 text-xs">{camera.location}</p>
          </div>
          <div className="text-right">
            <p className="text-green-400 text-xs">{camera.latency}</p>
            <p className="text-yellow-400 text-xs">+{camera.detections} detections</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Stat Card Component
 */
const StatCard = ({ label, value, color }) => {
  const colorClass = {
    blue: 'bg-blue-900 border-blue-500 text-blue-400',
    red: 'bg-red-900 border-red-500 text-red-400',
    orange: 'bg-orange-900 border-orange-500 text-orange-400',
    yellow: 'bg-yellow-900 border-yellow-500 text-yellow-400',
  }[color];

  return (
    <div className={`${colorClass} rounded-lg border p-4 text-center`}>
      <p className="text-gray-300 text-sm font-medium mb-1">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
};

/**
 * Status Item Component
 */
const StatusItem = ({ label, status }) => {
  const statusColor = status === 'online' || status === 'active' ? 'bg-green-500' : 'bg-red-500';

  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-300">{label}</span>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${statusColor}`} />
        <span className={statusColor === 'bg-green-500' ? 'text-green-400' : 'text-red-400'}>
          {status.toUpperCase()}
        </span>
      </div>
    </div>
  );
};

export default RealtimeDashboard;
