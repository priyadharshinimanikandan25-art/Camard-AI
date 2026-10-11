import { useState } from 'react';
import Navbar from '../components/Navbar';

const cameras = [
  { id: 1, name: 'Main Entrance',   location: 'Gate A',        block: 'Main Block',   x: 15,  y: 12,  status: 'Online'  },
  { id: 2, name: 'Parking Lot',     location: 'Parking B',     block: 'Parking Area', x: 72,  y: 18,  status: 'Online'  },
  { id: 3, name: 'Lab 1',           location: 'Block C, F2',   block: 'Block C',      x: 35,  y: 45,  status: 'Offline' },
  { id: 4, name: 'Staff Room',      location: 'Admin Block',   block: 'Admin',        x: 58,  y: 40,  status: 'Online'  },
  { id: 5, name: 'Library',         location: 'Block D',       block: 'Block D',      x: 25,  y: 68,  status: 'Online'  },
  { id: 6, name: 'Canteen',         location: 'Ground Floor',  block: 'Main Block',   x: 50,  y: 75,  status: 'Online'  },
  { id: 7, name: 'Back Gate',       location: 'Gate B',        block: 'Rear',         x: 80,  y: 80,  status: 'Online'  },
  { id: 8, name: 'Server Room',     location: 'Admin Block F1',block: 'Admin',        x: 65,  y: 55,  status: 'Offline' },
];

const blocks = [
  { label: 'Main Block',   x: 10,  y: 5,   w: 30, h: 25 },
  { label: 'Parking Area', x: 60,  y: 5,   w: 30, h: 20 },
  { label: 'Block C',      x: 25,  y: 35,  w: 25, h: 25 },
  { label: 'Admin',        x: 50,  y: 30,  w: 25, h: 30 },
  { label: 'Block D',      x: 10,  y: 58,  w: 25, h: 20 },
  { label: 'Canteen',      x: 42,  y: 65,  w: 20, h: 18 },
];

export default function CameraLocationMapPage() {
  const [selected, setSelected]   = useState(null);
  const [filterStatus, setFilter] = useState('All');

  const filtered = cameras.filter(
    (c) => filterStatus === 'All' || c.status === filterStatus,
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Camera Location Map" />

      <main className="flex-1 p-6 space-y-6">

        {/* Stats */}
        <div className="flex gap-4 flex-wrap">
          {[
            { label: 'Total Cameras', value: cameras.length,                                        color: 'text-white'        },
            { label: 'Online',        value: cameras.filter(c => c.status === 'Online').length,   color: 'text-green-400'    },
            { label: 'Offline',       value: cameras.filter(c => c.status === 'Offline').length,  color: 'text-red-400'      },
          ].map((s) => (
            <div key={s.label} className="bg-slate-800 border border-slate-700 rounded-xl px-5 py-3">
              <p className="text-slate-400 text-xs">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
          <div className="ml-auto flex items-center gap-2">
            {['All', 'Online', 'Offline'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  filterStatus === f
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300 border border-slate-600 hover:bg-slate-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Floor Map */}
          <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">Campus Floor Map</h3>
            <div
              className="relative bg-slate-950 rounded-lg border border-slate-700"
              style={{ height: '420px' }}
            >
              {/* Blocks */}
              {blocks.map((b) => (
                <div
                  key={b.label}
                  className="absolute border border-slate-600 bg-slate-800/60 rounded flex items-center justify-center"
                  style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
                >
                  <span className="text-slate-500 text-xs text-center px-1">{b.label}</span>
                </div>
              ))}

              {/* Camera pins */}
              {filtered.map((cam) => (
                <button
                  key={cam.id}
                  onClick={() => setSelected(cam)}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                  style={{ left: `${cam.x}%`, top: `${cam.y}%` }}
                  aria-label={cam.name}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-transform group-hover:scale-125 ${
                    cam.status === 'Online'
                      ? 'bg-green-500 border-green-300'
                      : 'bg-red-500 border-red-300'
                  } ${selected?.id === cam.id ? 'ring-2 ring-white scale-125' : ''}`}>
                    <span className="text-white text-xs">📷</span>
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-700 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    {cam.name}
                  </div>
                </button>
              ))}

              {/* Legend */}
              <div className="absolute bottom-3 right-3 flex gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Online
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Offline
                </span>
              </div>
            </div>
          </div>

          {/* Camera list + detail */}
          <div className="space-y-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-3">Camera List</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {filtered.map((cam) => (
                  <button
                    key={cam.id}
                    onClick={() => setSelected(cam)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center justify-between ${
                      selected?.id === cam.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span className="text-sm">{cam.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      cam.status === 'Online'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {cam.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Detail panel */}
            {selected && (
              <div className="bg-slate-800 border border-blue-500 rounded-xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-white font-semibold">Camera Detail</h3>
                  <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
                </div>
                <div className="space-y-2 text-sm">
                  {[
                    ['Name',     selected.name],
                    ['Location', selected.location],
                    ['Block',    selected.block],
                    ['Status',   selected.status],
                    ['Map Pin',  `X: ${selected.x}%  Y: ${selected.y}%`],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-slate-400">{k}</span>
                      <span className={`font-medium ${
                        k === 'Status'
                          ? selected.status === 'Online' ? 'text-green-400' : 'text-red-400'
                          : 'text-white'
                      }`}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
