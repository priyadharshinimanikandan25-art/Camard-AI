import Navbar from '../components/Navbar';

// Mock data for charts (will be replaced by real API data in Week 10)
const incidentsByType = [
  { type: 'Fight',              count: 12, color: 'bg-red-500'    },
  { type: 'Unauthorized Entry', count: 8,  color: 'bg-orange-500' },
  { type: 'Smoke / Fire',       count: 5,  color: 'bg-yellow-500' },
  { type: 'Loitering',          count: 18, color: 'bg-blue-500'   },
  { type: 'Fall Detected',      count: 3,  color: 'bg-purple-500' },
  { type: 'Running',            count: 9,  color: 'bg-cyan-500'   },
];

const maxCount = Math.max(...incidentsByType.map((i) => i.count));

const dailyStats = [
  { day: 'Mon', incidents: 4  },
  { day: 'Tue', incidents: 7  },
  { day: 'Wed', incidents: 3  },
  { day: 'Thu', incidents: 9  },
  { day: 'Fri', incidents: 6  },
  { day: 'Sat', incidents: 2  },
  { day: 'Sun', incidents: 1  },
];

const maxDaily = Math.max(...dailyStats.map((d) => d.incidents));

const cameraHealth = [
  { name: 'Main Entrance', uptime: 99 },
  { name: 'Parking Lot',   uptime: 97 },
  { name: 'Lab 1',         uptime: 62 },
  { name: 'Staff Room',    uptime: 95 },
  { name: 'Library',       uptime: 100 },
  { name: 'Canteen',       uptime: 88 },
];

export default function AnalyticsPage() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Analytics" />

      <main className="flex-1 p-6 space-y-6">

        {/* Summary stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Incidents',   value: 55,    color: 'text-red-400'    },
            { label: 'Resolved',          value: 43,    color: 'text-green-400'  },
            { label: 'Unresolved',        value: 12,    color: 'text-yellow-400' },
            { label: 'Avg Response Time', value: '4m',  color: 'text-blue-400'   },
          ].map((s) => (
            <div key={s.label} className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <p className="text-slate-400 text-sm">{s.label}</p>
              <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Incidents by type — horizontal bar chart */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-5">Incidents by Type</h3>
            <div className="space-y-3">
              {incidentsByType.map((item) => (
                <div key={item.type}>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>{item.type}</span>
                    <span>{item.count}</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2.5">
                    <div
                      className={`${item.color} h-2.5 rounded-full transition-all duration-500`}
                      style={{ width: `${(item.count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily incidents — vertical bar chart */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-5">Daily Incidents (This Week)</h3>
            <div className="flex items-end gap-3 h-40">
              {dailyStats.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-slate-400 text-xs">{d.incidents}</span>
                  <div
                    className="w-full bg-blue-600 rounded-t-md transition-all duration-500"
                    style={{ height: `${(d.incidents / maxDaily) * 100}%` }}
                  />
                  <span className="text-slate-400 text-xs">{d.day}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Camera Health */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-5">Camera Health & Uptime</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cameraHealth.map((cam) => (
              <div key={cam.name} className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-300 text-sm">{cam.name}</span>
                  <span className={`text-sm font-bold ${
                    cam.uptime >= 90 ? 'text-green-400' : cam.uptime >= 70 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {cam.uptime}%
                  </span>
                </div>
                <div className="w-full bg-slate-600 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      cam.uptime >= 90 ? 'bg-green-500' : cam.uptime >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${cam.uptime}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Heatmap placeholder */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-2">Incident Heatmap</h3>
          <p className="text-slate-500 text-sm mb-4">Location-based incident density map — Week 10 integration</p>
          <div className="bg-slate-950 rounded-lg h-48 flex items-center justify-center">
            <span className="text-slate-600 text-sm">Heatmap will render here once camera location data is linked (Week 10)</span>
          </div>
        </div>

      </main>
    </div>
  );
}
