import { useState } from 'react';
import Navbar from '../components/Navbar';

const mockAlerts = [
  { id: 1, time: '14:30', type: 'Smoke Detected',     camera: 'Main Entrance', risk: 'High',   channel: ['Push', 'WhatsApp', 'SMS'], read: false },
  { id: 2, time: '13:00', type: 'Fall Detected',      camera: 'Staff Room',    risk: 'Medium', channel: ['Push'],                    read: false },
  { id: 3, time: '09:15', type: 'Unauthorized Entry', camera: 'Parking Lot',   risk: 'High',   channel: ['Push', 'WhatsApp', 'SMS'], read: false },
  { id: 4, time: '08:30', type: 'Fight',              camera: 'Main Entrance', risk: 'High',   channel: ['Push', 'WhatsApp', 'SMS'], read: true  },
  { id: 5, time: '08:00', type: 'Loitering',          camera: 'Canteen',       risk: 'Low',    channel: ['Push'],                    read: true  },
];

const alertSound = { High: '🚨', Medium: '⚠️', Low: '🔔' };
const riskBg     = { High: 'border-red-500/40 bg-red-500/5', Medium: 'border-yellow-500/40 bg-yellow-500/5', Low: 'border-slate-600' };
const riskText   = { High: 'text-red-400', Medium: 'text-yellow-400', Low: 'text-green-400' };

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(mockAlerts);

  const markAllRead = () => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  const markRead    = (id) => setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, read: true } : a));

  const unread = alerts.filter((a) => !a.read).length;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Alerts" />

      <main className="flex-1 p-6 space-y-5">

        {/* Header row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-white text-lg font-semibold">Notifications</h2>
            {unread > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {unread} New
              </span>
            )}
          </div>
          <button
            onClick={markAllRead}
            className="text-sm text-blue-400 hover:underline"
          >
            Mark all as read
          </button>
        </div>

        {/* Channel legend */}
        <div className="flex gap-4 text-xs text-slate-400">
          <span>🔔 Push Notification</span>
          <span>💬 WhatsApp</span>
          <span>📱 SMS</span>
          <span className="ml-auto text-slate-500">FCM + WhatsApp Business API — Week 9</span>
        </div>

        {/* Alert list */}
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`border rounded-xl p-4 flex items-start justify-between gap-4 transition-opacity ${
                riskBg[alert.risk]
              } ${alert.read ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{alertSound[alert.risk]}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <p className={`font-semibold text-sm ${alert.read ? 'text-slate-400' : 'text-white'}`}>
                      {alert.type}
                    </p>
                    <span className={`text-xs font-medium ${riskText[alert.risk]}`}>
                      {alert.risk}
                    </span>
                    {!alert.read && (
                      <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5">
                    {alert.camera} &bull; Today {alert.time}
                  </p>
                  <div className="flex gap-1 mt-2">
                    {alert.channel.map((ch) => (
                      <span
                        key={ch}
                        className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-full"
                      >
                        {ch === 'Push' ? '🔔' : ch === 'WhatsApp' ? '💬' : '📱'} {ch}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {!alert.read && (
                <button
                  onClick={() => markRead(alert.id)}
                  className="text-xs text-slate-400 hover:text-white flex-shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}
