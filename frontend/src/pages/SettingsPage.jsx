import { useState } from 'react';
import Navbar from '../components/Navbar';

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    push: true, whatsapp: true, sms: false, voice: false,
  });
  const [profile, setProfile] = useState({
    fullName: 'Admin User', email: 'admin@camard.ai', organization: 'ABC Engineering College', role: 'Admin',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    // TODO: PUT /api/users/profile
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Settings" />

      <main className="flex-1 p-6 space-y-6 max-w-3xl">

        {saved && (
          <div className="bg-green-500/20 border border-green-500 text-green-400 text-sm px-4 py-2 rounded-lg">
            Settings saved successfully.
          </div>
        )}

        {/* Profile Settings */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-5">Profile Settings</h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Full Name</label>
                <input
                  value={profile.fullName}
                  onChange={(e) => setProfile(p => ({ ...p, fullName: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">Email</label>
                <input
                  type="email" value={profile.email}
                  onChange={(e) => setProfile(p => ({ ...p, email: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">Organization</label>
                <input
                  value={profile.organization}
                  onChange={(e) => setProfile(p => ({ ...p, organization: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">Role</label>
                <input
                  value={profile.role} disabled
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700/50 border border-slate-600 text-slate-400 cursor-not-allowed"
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              Save Profile
            </button>
          </form>
        </div>

        {/* Notification Settings */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-5">Notification Preferences</h3>
          <div className="space-y-4">
            {[
              { key: 'push',      label: 'Push Notifications',  desc: 'Receive alerts on your device via FCM'          },
              { key: 'whatsapp',  label: 'WhatsApp Alerts',      desc: 'Receive alerts via WhatsApp Business API'       },
              { key: 'sms',       label: 'SMS Alerts',           desc: 'Receive SMS for high-risk incidents'            },
              { key: 'voice',     label: 'Voice Announcements',  desc: 'Play audio alerts for fire/fight detections'    },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{label}</p>
                  <p className="text-slate-400 text-xs">{desc}</p>
                </div>
                <button
                  onClick={() => setNotifications(n => ({ ...n, [key]: !n[key] }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notifications[key] ? 'bg-blue-600' : 'bg-slate-600'
                  }`}
                  aria-pressed={notifications[key]}
                  aria-label={label}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications[key] ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* System Info */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-4">System Information</h3>
          <div className="space-y-2 text-sm">
            {[
              ['Frontend',    'React.js + Tailwind CSS'],
              ['Backend',     'Spring Boot (Java 21)'],
              ['AI Engine',   'Python 3.x, YOLOv11, MediaPipe, DeepSORT'],
              ['Database',    'PostgreSQL'],
              ['Auth',        'Spring Security + JWT'],
              ['Version',     'v1.0.0 — Week 2'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-4">
                <span className="text-slate-400 w-28 flex-shrink-0">{k}</span>
                <span className="text-slate-300">{v}</span>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
