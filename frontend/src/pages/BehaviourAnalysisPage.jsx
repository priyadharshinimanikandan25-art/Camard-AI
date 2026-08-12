import { useState } from 'react';
import Navbar from '../components/Navbar';

// Mock behaviour events — Week 6: MediaPipe + DeepSORT will power this
const mockEvents = [
  { id: 1,  time: '14:35:10', camera: 'Main Entrance', behaviour: 'Fight',     trackId: 'T-001', persons: 3, confidence: 93, flagged: true  },
  { id: 2,  time: '14:34:22', camera: 'Parking Lot',   behaviour: 'Running',   trackId: 'T-002', persons: 1, confidence: 87, flagged: false },
  { id: 3,  time: '14:33:50', camera: 'Library',       behaviour: 'Loitering', trackId: 'T-003', persons: 2, confidence: 79, flagged: true  },
  { id: 4,  time: '14:32:30', camera: 'Staff Room',    behaviour: 'Fall',      trackId: 'T-004', persons: 1, confidence: 95, flagged: true  },
  { id: 5,  time: '14:31:10', camera: 'Canteen',       behaviour: 'Running',   trackId: 'T-005', persons: 4, confidence: 82, flagged: false },
  { id: 6,  time: '14:30:00', camera: 'Back Gate',     behaviour: 'Loitering', trackId: 'T-006', persons: 1, confidence: 77, flagged: true  },
  { id: 7,  time: '14:28:45', camera: 'Main Entrance', behaviour: 'Fight',     trackId: 'T-007', persons: 2, confidence: 96, flagged: true  },
  { id: 8,  time: '14:27:20', camera: 'Library',       behaviour: 'Running',   trackId: 'T-008', persons: 1, confidence: 84, flagged: false },
];

const BEHAVIOURS = ['All', 'Fight', 'Fall', 'Running', 'Loitering'];
const bIcon  = { Fight: '🥊', Fall: '⬇️', Running: '🏃', Loitering: '🚶' };
const bColor = { Fight: 'text-red-400', Fall: 'text-orange-400', Running: 'text-yellow-400', Loitering: 'text-blue-400' };
const bBg    = { Fight: 'bg-red-500/20', Fall: 'bg-orange-500/20', Running: 'bg-yellow-500/20', Loitering: 'bg-blue-500/20' };

export default function BehaviourAnalysisPage() {
  const [filter, setFilter] = useState('All');
  const [showFlagged, setShowFlagged] = useState(false);

  const filtered = mockEvents.filter((e) => {
    const matchBehaviour = filter === 'All' || e.behaviour === filter;
    const matchFlagged   = !showFlagged || e.flagged;
    return matchBehaviour && matchFlagged;
  });

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Behaviour Analysis" />

      <main className="flex-1 p-6 space-y-6">

        {/* Integration banner */}
        <div className="bg-purple-500/10 border border-purple-500/40 rounded-xl px-5 py-3 text-sm text-purple-300">
          <span className="font-semibold">Week 6 Integration:</span> MediaPipe detects Fight, Fall, Running, Loitering.
          DeepSORT assigns unique Tracking IDs (T-XXX) and tracks persons across frames.
        </div>

        {/* Behaviour summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {BEHAVIOURS.slice(1).map((b) => {
            const count = mockEvents.filter((e) => e.behaviour === b).length;
            return (
              <div
                key={b}
                onClick={() => setFilter(b === filter ? 'All' : b)}
                className={`bg-slate-800 border rounded-xl p-4 cursor-pointer transition-all ${
                  filter === b ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-700 hover:border-slate-500'
                }`}
              >
                <p className="text-3xl mb-2">{bIcon[b]}</p>
                <p className={`text-2xl font-bold ${bColor[b]}`}>{count}</p>
                <p className="text-slate-400 text-sm mt-0.5">{b} events</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Live skeleton feed placeholder */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold">MediaPipe Skeleton Overlay</h3>
              <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full">Week 6</span>
            </div>
            <div className="bg-slate-950 rounded-lg h-52 flex flex-col items-center justify-center gap-3">
              <span className="text-slate-600 text-5xl">🕴️</span>
              <p className="text-slate-500 text-sm text-center px-4">
                Pose skeleton & behaviour labels will overlay here once MediaPipe is connected (Week 6)
              </p>
            </div>
          </div>

          {/* DeepSORT Tracking panel */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">DeepSORT Active Tracks</h3>
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {mockEvents.map((e) => (
                <div key={e.id} className="flex items-center justify-between bg-slate-700/50 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-blue-400 text-xs bg-blue-500/10 px-2 py-0.5 rounded">
                      {e.trackId}
                    </span>
                    <span className={`text-sm ${bColor[e.behaviour]}`}>
                      {bIcon[e.behaviour]} {e.behaviour}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{e.persons} person{e.persons > 1 ? 's' : ''}</span>
                    <span>{e.camera}</span>
                    {e.flagged && <span className="text-red-400 font-bold">⚠</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Event log */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700 flex-wrap gap-3">
            <h3 className="text-white font-semibold">Behaviour Event Log</h3>
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showFlagged}
                  onChange={() => setShowFlagged(!showFlagged)}
                  className="accent-red-500"
                />
                Flagged only
              </label>
              <div className="flex gap-2">
                {BEHAVIOURS.map((b) => (
                  <button
                    key={b}
                    onClick={() => setFilter(b)}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                      filter === b
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-slate-400 border-b border-slate-700">
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Camera</th>
                <th className="px-5 py-3">Behaviour</th>
                <th className="px-5 py-3">Track ID</th>
                <th className="px-5 py-3">Persons</th>
                <th className="px-5 py-3">Confidence</th>
                <th className="px-5 py-3">Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.map((e) => (
                <tr key={e.id} className={`text-slate-300 hover:bg-slate-700/30 transition-colors ${e.flagged ? 'bg-red-500/5' : ''}`}>
                  <td className="px-5 py-3 font-mono text-xs text-slate-400">{e.time}</td>
                  <td className="px-5 py-3">{e.camera}</td>
                  <td className="px-5 py-3">
                    <span className={`font-medium ${bColor[e.behaviour]}`}>
                      {bIcon[e.behaviour]} {e.behaviour}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-blue-400 text-xs">{e.trackId}</td>
                  <td className="px-5 py-3">{e.persons}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-14 bg-slate-700 rounded-full h-1.5">
                        <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${e.confidence}%` }} />
                      </div>
                      <span className="text-xs">{e.confidence}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {e.flagged
                      ? <span className="text-red-400 text-xs font-semibold">⚠ Flagged</span>
                      : <span className="text-slate-500 text-xs">—</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </main>
    </div>
  );
}
