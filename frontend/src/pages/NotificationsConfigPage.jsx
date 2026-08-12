import { useState } from 'react';
import Navbar from '../components/Navbar';

const INCIDENT_TYPES = ['Fight', 'Fire', 'Smoke', 'Unauthorized Entry', 'Fall', 'Loitering', 'Running'];

const alertSounds = {
  Fight:              'High Alert',
  Fire:               'Emergency Siren',
  Smoke:              'Emergency Siren',
  'Unauthorized Entry': 'Warning Tone',
  Fall:               'High Alert',
  Loitering:          'Warning Tone',
  Running:            'Info Tone',
};

const initChannels = {
  push: true, whatsapp: true, sms: true, voice: true,
};

const initThresholds = Object.fromEntries(
  INCIDENT_TYPES.map((t) => [t, { push: true, whatsapp: true, sms: false, voice: false }])
);

export default function NotificationsConfigPage() {
  const [channels, setChannels]     = useState(initChannels);
  const [thresholds, setThresholds] = useState(initThresholds);
  const [saved, setSaved]           = useState(false);

  const toggleChannel = (ch) =>
    setChannels((p) => ({ ...p, [ch]: !p[ch] }));

  const toggleThreshold = (type, ch) =>
    setThresholds((p) => ({
      ...p,
      [type]: { ...p[type], [ch]: !p[type][ch] },
    }));

  const handleSave = () => {
    // TODO: PUT /api/notifications/config
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Notification Configuration" />
      <main className="flex-1 p-6 space-y-6">

        {/* Week 9 banner */}
        <div className="bg-green-500/10 border border-green-500/40 rounded-xl px-5 py-3 text-sm text-green-300">
          <span className="font-semibold">Week 9 Integration:</span> FCM Push, WhatsApp Business API, SMS Gateway,
          and Voice Announcements will be connected. Configure which channels fire for each incident type.
        </div>

        {saved && (
          <div className="bg-green-500/20 border border-green-500 text-green-400 text-sm px-4 py-2 rounded-lg">
            Notification settings saved successfully.
          </div>
        )}

        {/* Global channel toggles */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-5">Global Channel Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'push',      label: 'Push Notifications', icon: '🔔', desc: 'Firebase Cloud Messaging (FCM)'       },
              { key: 'whatsapp',  label: 'WhatsApp',           icon: '💬', desc: 'WhatsApp Business API'                },
              { key: 'sms',       label: 'SMS',                icon: '📱', desc: 'SMS Gateway (Twilio / local)'         },
              { key: 'voice',     label: 'Voice Alerts',       icon: '📢', desc: 'Audio announcements on detection'     },
            ].map(({ key, label, icon, desc }) => (
              <div key={key} className="flex items-center justify-between bg-slate-700/50 rounded-lg p-4">
                <div>
                  <p className="text-white font-medium text-sm">{icon} {label}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{desc}</p>
                </div>
                <button
                  onClick={() => toggleChannel(key)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    channels[key] ? 'bg-blue-600' : 'bg-slate-600'
                  }`}
                  aria-pressed={channels[key]}
                  aria-label={label}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    channels[key] ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Per-incident-type config */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-2">Per-Incident Notification Rules</h3>
          <p className="text-slate-400 text-sm mb-5">Choose which channels fire for each incident type.</p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700">
                  <th className="pb-3 pr-6 text-left">Incident Type</th>
                  <th className="pb-3 px-4 text-center">🔔 Push</th>
                  <th className="pb-3 px-4 text-center">💬 WhatsApp</th>
                  <th className="pb-3 px-4 text-center">📱 SMS</th>
                  <th className="pb-3 px-4 text-center">📢 Voice</th>
                  <th className="pb-3 pl-6 text-left">Alert Sound</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {INCIDENT_TYPES.map((type) => (
                  <tr key={type} className="text-slate-300">
                    <td className="py-3 pr-6 font-medium text-white">{type}</td>
                    {['push', 'whatsapp', 'sms', 'voice'].map((ch) => (
                      <td key={ch} className="py-3 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={thresholds[type][ch]}
                          onChange={() => toggleThreshold(type, ch)}
                          className="accent-blue-500 w-4 h-4 cursor-pointer"
                          aria-label={`${type} ${ch}`}
                        />
                      </td>
                    ))}
                    <td className="py-3 pl-6 text-slate-400 text-xs">{alertSounds[type]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alert sound mapping */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-4">Alert Sound Mapping</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { sound: 'Emergency Siren', incidents: ['Fire', 'Smoke'],           color: 'bg-red-500/20 text-red-400'     },
              { sound: 'High Alert',      incidents: ['Fight', 'Fall'],            color: 'bg-orange-500/20 text-orange-400' },
              { sound: 'Warning Tone',    incidents: ['Unauthorized Entry', 'Loitering'], color: 'bg-yellow-500/20 text-yellow-400' },
              { sound: 'Info Tone',       incidents: ['Running'],                  color: 'bg-blue-500/20 text-blue-400'   },
            ].map(({ sound, incidents, color }) => (
              <div key={sound} className={`rounded-lg p-4 border border-slate-600 ${color.split(' ')[0]}`}>
                <p className={`font-semibold text-sm ${color.split(' ')[1]}`}>🔊 {sound}</p>
                <p className="text-slate-400 text-xs mt-1">{incidents.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
        >
          Save Notification Settings
        </button>

      </main>
    </div>
  );
}
