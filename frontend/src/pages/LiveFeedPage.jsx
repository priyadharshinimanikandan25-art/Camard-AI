import { useState } from 'react';
import Navbar from '../components/Navbar';

const cameras = [
  { id: 1, name: 'Main Entrance',  location: 'Gate A',      status: 'Online',  type: 'CCTV'          },
  { id: 2, name: 'Parking Lot',    location: 'Parking B',   status: 'Online',  type: 'IP Camera'     },
  { id: 3, name: 'Lab 1',          location: 'Block C',     status: 'Offline', type: 'Webcam'        },
  { id: 4, name: 'Staff Room',     location: 'Admin Block', status: 'Online',  type: 'Mobile Camera' },
  { id: 5, name: 'Library',        location: 'Block D',     status: 'Online',  type: 'CCTV'          },
  { id: 6, name: 'Canteen',        location: 'Ground Floor',status: 'Online',  type: 'IP Camera'     },
];

export default function LiveFeedPage() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Live Feed" />

      <main className="flex-1 p-6 space-y-6">

        {/* Stats row */}
        <div className="flex gap-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl px-5 py-3 flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse"></span>
            <span className="text-slate-300 text-sm">{cameras.filter(c => c.status === 'Online').length} Online</span>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl px-5 py-3 flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
            <span className="text-slate-300 text-sm">{cameras.filter(c => c.status === 'Offline').length} Offline</span>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl px-5 py-3">
            <span className="text-slate-300 text-sm">{cameras.length} Total Cameras</span>
          </div>
        </div>

        {/* Camera Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cameras.map((cam) => (
            <div
              key={cam.id}
              onClick={() => cam.status === 'Online' && setSelected(cam)}
              className={`bg-slate-800 border rounded-xl overflow-hidden cursor-pointer transition-all duration-200 ${
                selected?.id === cam.id
                  ? 'border-blue-500 ring-2 ring-blue-500'
                  : 'border-slate-700 hover:border-slate-500'
              } ${cam.status === 'Offline' ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {/* Feed placeholder */}
              <div className="bg-slate-950 h-40 flex items-center justify-center relative">
                {cam.status === 'Online' ? (
                  <>
                    <span className="text-slate-600 text-4xl">📷</span>
                    <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
                      LIVE
                    </span>
                    {/* TODO: Week 4 — replace with <video> stream from OpenCV/Spring Boot */}
                  </>
                ) : (
                  <span className="text-slate-600 text-sm">No Signal</span>
                )}
              </div>

              {/* Info */}
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <p className="text-white text-sm font-medium">{cam.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    cam.status === 'Online'
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {cam.status}
                  </span>
                </div>
                <p className="text-slate-400 text-xs mt-1">{cam.location} &bull; {cam.type}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Expanded view */}
        {selected && (
          <div className="bg-slate-800 border border-blue-500 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">{selected.name} — Full View</h3>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕ Close
              </button>
            </div>
            <div className="bg-slate-950 rounded-lg h-72 flex items-center justify-center">
              <div className="text-center">
                <span className="text-slate-600 text-6xl">📷</span>
                <p className="text-slate-500 text-sm mt-3">
                  Live stream will appear here once OpenCV integration is complete (Week 4)
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <span className="text-slate-400 text-xs">Location: {selected.location}</span>
              <span className="text-slate-400 text-xs">&bull; Type: {selected.type}</span>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
