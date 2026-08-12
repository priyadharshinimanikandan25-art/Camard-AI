import { useState } from 'react';
import Navbar from '../components/Navbar';

// Mock detection log — Week 5: YOLOv11 will populate this via WebSocket/API
const mockDetections = [
  { id: 1,  time: '14:32:10', camera: 'Main Entrance', object: 'Person',  confidence: 97, bbox: '120,80,200,340',  status: 'Normal'    },
  { id: 2,  time: '14:32:12', camera: 'Main Entrance', object: 'Bag',     confidence: 89, bbox: '150,300,90,80',   status: 'Normal'    },
  { id: 3,  time: '14:31:55', camera: 'Parking Lot',   object: 'Vehicle', confidence: 94, bbox: '80,60,320,180',   status: 'Normal'    },
  { id: 4,  time: '14:30:20', camera: 'Canteen',       object: 'Fire',    confidence: 91, bbox: '200,100,60,80',   status: 'Alert'     },
  { id: 5,  time: '14:29:45', camera: 'Lab 1',         object: 'Smoke',   confidence: 86, bbox: '100,50,120,100',  status: 'Alert'     },
  { id: 6,  time: '14:28:30', camera: 'Staff Room',    object: 'Person',  confidence: 98, bbox: '200,90,180,320',  status: 'Normal'    },
  { id: 7,  time: '14:27:10', camera: 'Library',       object: 'Person',  confidence: 95, bbox: '300,120,160,280', status: 'Normal'    },
  { id: 8,  time: '14:26:05', camera: 'Back Gate',     object: 'Vehicle', confidence: 92, bbox: '50,30,400,200',   status: 'Suspicious'},
];

const OBJECTS  = ['All', 'Person', 'Fire', 'Smoke', 'Bag', 'Vehicle'];

const objIcon  = { Person: '🧍', Fire: '🔥', Smoke: '💨', Bag: '👜', Vehicle: '🚗' };
const objColor = { Person: 'text-blue-400', Fire: 'text-red-400', Smoke: 'text-yellow-400', Bag: 'text-purple-400', Vehicle: 'text-cyan-400' };
const statusColor = { Normal: 'bg-green-500/20 text-green-400', Alert: 'bg-red-500/20 text-red-400', Suspicious: 'bg-yellow-500/20 text-yellow-400' };

const counts = OBJECTS.slice(1).map((o) => ({
  label: o,
  count: mockDetections.filter((d) => d.object === o).length,
}));

export default function ObjectDetectionPage() {
  const [filter, setFilter] = useState('All');

  const filtered = mockDetections.filter(
    (d) => filter === 'All' || d.object === filter,
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Object Detection" />

      <main className="flex-1 p-6 space-y-6">

        {/* Notice banner */}
        <div className="bg-blue-500/10 border border-blue-500/40 rounded-xl px-5 py-3 text-sm text-blue-300">
          <span className="font-semibold">Week 5 Integration:</span> This page will display real-time YOLOv11 detections
          (Person, Fire, Smoke, Bag, Vehicle) with bounding boxes and confidence scores from the Python AI module.
        </div>

        {/* Object count cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {counts.map((c) => (
            <div
              key={c.label}
              onClick={() => setFilter(c.label)}
              className={`bg-slate-800 border rounded-xl p-4 cursor-pointer transition-all ${
                filter === c.label ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-700 hover:border-slate-500'
              }`}
            >
              <p className="text-2xl mb-1">{objIcon[c.label]}</p>
              <p className={`text-2xl font-bold ${objColor[c.label]}`}>{c.count}</p>
              <p className="text-slate-400 text-xs mt-0.5">{c.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Live frame placeholder */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold">Live Detection Frame</h3>
              <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full animate-pulse">● LIVE</span>
            </div>
            <div className="bg-slate-950 rounded-lg h-56 flex flex-col items-center justify-center gap-3">
              <span className="text-slate-600 text-5xl">🎯</span>
              <p className="text-slate-500 text-sm text-center px-4">
                YOLOv11 bounding box overlay will render here once the Python AI module streams frames (Week 5)
              </p>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-400">
              <div className="bg-slate-700/50 rounded p-2">
                <p className="text-white font-medium">FPS</p>
                <p className="text-green-400 font-bold">30</p>
              </div>
              <div className="bg-slate-700/50 rounded p-2">
                <p className="text-white font-medium">Resolution</p>
                <p className="text-blue-400 font-bold">1080p</p>
              </div>
              <div className="bg-slate-700/50 rounded p-2">
                <p className="text-white font-medium">Model</p>
                <p className="text-purple-400 font-bold">YOLOv11</p>
              </div>
            </div>
          </div>

          {/* Detection stats */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">Detection Confidence Distribution</h3>
            <div className="space-y-3">
              {counts.map((c) => {
                const avg = mockDetections
                  .filter((d) => d.object === c.label)
                  .reduce((a, d) => a + d.confidence, 0) / (c.count || 1);
                return (
                  <div key={c.label}>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>{objIcon[c.label]} {c.label}</span>
                      <span>{avg.toFixed(1)}% avg confidence</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${avg}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detection Log */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
            <h3 className="text-white font-semibold">Detection Log</h3>
            <div className="flex gap-2">
              {OBJECTS.map((o) => (
                <button
                  key={o}
                  onClick={() => setFilter(o)}
                  className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                    filter === o
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-slate-400 border-b border-slate-700">
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Camera</th>
                <th className="px-5 py-3">Object</th>
                <th className="px-5 py-3">Confidence</th>
                <th className="px-5 py-3">Bounding Box</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.map((d) => (
                <tr key={d.id} className="text-slate-300 hover:bg-slate-700/30 transition-colors">
                  <td className="px-5 py-3 text-slate-400 font-mono text-xs">{d.time}</td>
                  <td className="px-5 py-3">{d.camera}</td>
                  <td className="px-5 py-3">
                    <span className={`font-medium ${objColor[d.object]}`}>
                      {objIcon[d.object]} {d.object}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-700 rounded-full h-1.5">
                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${d.confidence}%` }} />
                      </div>
                      <span className="text-xs">{d.confidence}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500 font-mono text-xs">[{d.bbox}]</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[d.status]}`}>
                      {d.status}
                    </span>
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
