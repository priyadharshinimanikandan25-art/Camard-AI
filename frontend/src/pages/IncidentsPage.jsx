import { useState } from 'react';
import Navbar from '../components/Navbar';

const RISK_LEVELS = ['All', 'High', 'Medium', 'Low'];

const mockIncidents = [
  { id: 1,  time: '2026-08-12 08:30', camera: 'Main Entrance', type: 'Fight',              risk: 'High',   status: 'Unresolved' },
  { id: 2,  time: '2026-08-12 09:15', camera: 'Parking Lot',   type: 'Unauthorized Entry', risk: 'High',   status: 'Unresolved' },
  { id: 3,  time: '2026-08-12 10:00', camera: 'Lab 1',         type: 'Fire Detected',      risk: 'High',   status: 'Resolved'   },
  { id: 4,  time: '2026-08-12 10:45', camera: 'Canteen',       type: 'Loitering',          risk: 'Medium', status: 'Resolved'   },
  { id: 5,  time: '2026-08-12 11:20', camera: 'Library',       type: 'Running',            risk: 'Low',    status: 'Resolved'   },
  { id: 6,  time: '2026-08-12 13:00', camera: 'Staff Room',    type: 'Fall Detected',      risk: 'Medium', status: 'Unresolved' },
  { id: 7,  time: '2026-08-12 14:30', camera: 'Main Entrance', type: 'Smoke Detected',     risk: 'High',   status: 'Unresolved' },
  { id: 8,  time: '2026-08-12 15:00', camera: 'Parking Lot',   type: 'Loitering',          risk: 'Low',    status: 'Resolved'   },
];

const riskColor = {
  High:   'bg-red-500/20 text-red-400 border-red-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Low:    'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function IncidentsPage() {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = mockIncidents.filter((inc) => {
    const matchRisk   = filter === 'All' || inc.risk === filter;
    const matchSearch = inc.type.toLowerCase().includes(search.toLowerCase()) ||
                        inc.camera.toLowerCase().includes(search.toLowerCase());
    return matchRisk && matchSearch;
  });

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Incidents" />

      <main className="flex-1 p-6 space-y-6">

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'High Risk',   count: mockIncidents.filter(i => i.risk === 'High').length,   color: 'text-red-400'    },
            { label: 'Medium Risk', count: mockIncidents.filter(i => i.risk === 'Medium').length, color: 'text-yellow-400' },
            { label: 'Low Risk',    count: mockIncidents.filter(i => i.risk === 'Low').length,    color: 'text-green-400'  },
          ].map((s) => (
            <div key={s.label} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <p className="text-slate-400 text-sm">{s.label}</p>
              <p className={`text-3xl font-bold ${s.color}`}>{s.count}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search by type or camera..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
          <div className="flex gap-2">
            {RISK_LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilter(lvl)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === lvl
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300 border border-slate-600 hover:bg-slate-700'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-750 border-b border-slate-700">
              <tr className="text-slate-400">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Date & Time</th>
                <th className="px-5 py-3">Camera</th>
                <th className="px-5 py-3">Incident Type</th>
                <th className="px-5 py-3">Risk Level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-slate-500 py-8">No incidents found.</td>
                </tr>
              ) : filtered.map((inc) => (
                <tr key={inc.id} className="text-slate-300 hover:bg-slate-700/40 transition-colors">
                  <td className="px-5 py-3">{inc.id}</td>
                  <td className="px-5 py-3 text-slate-400">{inc.time}</td>
                  <td className="px-5 py-3">{inc.camera}</td>
                  <td className="px-5 py-3 font-medium text-white">{inc.type}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${riskColor[inc.risk]}`}>
                      {inc.risk}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs ${inc.status === 'Unresolved' ? 'text-red-400' : 'text-green-400'}`}>
                      {inc.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button className="text-blue-400 hover:underline text-xs">View</button>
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
