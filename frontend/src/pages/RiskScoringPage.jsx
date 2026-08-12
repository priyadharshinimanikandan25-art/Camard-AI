import { useState } from 'react';
import Navbar from '../components/Navbar';

// Mock incident evidence — Week 7: AI engine will calculate and store these
const mockIncidents = [
  {
    id: 'INC-001', time: '2026-08-12 08:30', camera: 'Main Entrance',
    type: 'Fight', riskScore: 92, riskLevel: 'High',
    objects: ['Person x3'], behaviours: ['Fight'],
    evidence: { screenshot: true, videoClip: true },
    status: 'Unresolved',
    description: 'Three individuals involved in a physical altercation near the main gate.',
  },
  {
    id: 'INC-002', time: '2026-08-12 09:15', camera: 'Parking Lot',
    type: 'Unauthorized Entry', riskScore: 85, riskLevel: 'High',
    objects: ['Person x1', 'Vehicle x1'], behaviours: ['Loitering'],
    evidence: { screenshot: true, videoClip: false },
    status: 'Unresolved',
    description: 'Unknown individual attempting to access restricted parking area.',
  },
  {
    id: 'INC-003', time: '2026-08-12 10:00', camera: 'Lab 1',
    type: 'Fire Detected', riskScore: 98, riskLevel: 'High',
    objects: ['Fire', 'Smoke'], behaviours: [],
    evidence: { screenshot: true, videoClip: true },
    status: 'Resolved',
    description: 'Smoke and fire detected in Lab 1. Fire safety protocol initiated.',
  },
  {
    id: 'INC-004', time: '2026-08-12 10:45', camera: 'Canteen',
    type: 'Loitering', riskScore: 45, riskLevel: 'Medium',
    objects: ['Person x2'], behaviours: ['Loitering'],
    evidence: { screenshot: true, videoClip: false },
    status: 'Resolved',
    description: 'Two individuals loitering in canteen after closing hours.',
  },
  {
    id: 'INC-005', time: '2026-08-12 13:00', camera: 'Staff Room',
    type: 'Fall Detected', riskScore: 72, riskLevel: 'Medium',
    objects: ['Person x1'], behaviours: ['Fall'],
    evidence: { screenshot: true, videoClip: true },
    status: 'Unresolved',
    description: 'Staff member detected falling near the staff room entrance.',
  },
  {
    id: 'INC-006', time: '2026-08-12 15:00', camera: 'Library',
    type: 'Running', riskScore: 25, riskLevel: 'Low',
    objects: ['Person x1'], behaviours: ['Running'],
    evidence: { screenshot: false, videoClip: false },
    status: 'Resolved',
    description: 'Person running in library corridor — low risk, no threat identified.',
  },
];

const riskStyle = {
  High:   { bar: 'bg-red-500',    badge: 'bg-red-500/20 text-red-400 border-red-500/40',    label: 'HIGH'   },
  Medium: { bar: 'bg-yellow-500', badge: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40', label: 'MED' },
  Low:    { bar: 'bg-green-500',  badge: 'bg-green-500/20 text-green-400 border-green-500/40',    label: 'LOW' },
};

export default function RiskScoringPage() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter]     = useState('All');

  const filtered = mockIncidents.filter(
    (i) => filter === 'All' || i.riskLevel === filter,
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Incident Management & Risk Scoring" />

      <main className="flex-1 p-6 space-y-6">

        {/* Banner */}
        <div className="bg-yellow-500/10 border border-yellow-500/40 rounded-xl px-5 py-3 text-sm text-yellow-300">
          <span className="font-semibold">Week 7 Integration:</span> Risk Score is auto-calculated by the AI engine
          based on detection type, confidence, time, and location. Screenshots and video clips are stored as evidence.
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Incidents', value: mockIncidents.length,                                           color: 'text-white'       },
            { label: 'High Risk',       value: mockIncidents.filter(i => i.riskLevel === 'High').length,       color: 'text-red-400'     },
            { label: 'Medium Risk',     value: mockIncidents.filter(i => i.riskLevel === 'Medium').length,     color: 'text-yellow-400'  },
            { label: 'Unresolved',      value: mockIncidents.filter(i => i.status === 'Unresolved').length,    color: 'text-orange-400'  },
          ].map((s) => (
            <div key={s.label} className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <p className="text-slate-400 text-sm">{s.label}</p>
              <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2">
          {['All', 'High', 'Medium', 'Low'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 border border-slate-600 hover:bg-slate-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className={`grid gap-6 ${selected ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>

          {/* Incident cards */}
          <div className="space-y-3">
            {filtered.map((inc) => {
              const rs = riskStyle[inc.riskLevel];
              return (
                <button
                  key={inc.id}
                  onClick={() => setSelected(inc.id === selected?.id ? null : inc)}
                  className={`w-full text-left bg-slate-800 border rounded-xl p-4 transition-all ${
                    selected?.id === inc.id
                      ? 'border-blue-500 ring-1 ring-blue-500'
                      : 'border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <span className="font-mono text-blue-400 text-xs">{inc.id}</span>
                        <span className="text-white font-semibold text-sm">{inc.type}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-bold ${rs.badge}`}>
                          {rs.label}
                        </span>
                        <span className={`text-xs ${inc.status === 'Unresolved' ? 'text-red-400' : 'text-green-400'}`}>
                          {inc.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs mb-2">{inc.camera} · {inc.time}</p>

                      {/* Risk score bar */}
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-slate-700 rounded-full h-2">
                          <div
                            className={`${rs.bar} h-2 rounded-full transition-all`}
                            style={{ width: `${inc.riskScore}%` }}
                          />
                        </div>
                        <span className={`text-sm font-bold w-10 text-right ${rs.badge.split(' ')[1]}`}>
                          {inc.riskScore}
                        </span>
                      </div>
                    </div>

                    {/* Evidence icons */}
                    <div className="flex flex-col gap-1 text-xs text-slate-500 flex-shrink-0">
                      <span className={inc.evidence.screenshot ? 'text-green-400' : 'opacity-30'}>📸 Screenshot</span>
                      <span className={inc.evidence.videoClip   ? 'text-green-400' : 'opacity-30'}>🎥 Video Clip</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="bg-slate-800 border border-blue-500 rounded-xl p-5 h-fit sticky top-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-white font-semibold">Incident Detail</h3>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white text-xs">✕ Close</button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-slate-400 text-xs mb-1">AI Risk Score</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-700 rounded-full h-3">
                      <div
                        className={`${riskStyle[selected.riskLevel].bar} h-3 rounded-full`}
                        style={{ width: `${selected.riskScore}%` }}
                      />
                    </div>
                    <span className="text-white font-bold text-lg">{selected.riskScore}/100</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['Incident ID',  selected.id],
                    ['Type',         selected.type],
                    ['Camera',       selected.camera],
                    ['Date & Time',  selected.time],
                    ['Risk Level',   selected.riskLevel],
                    ['Status',       selected.status],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <p className="text-slate-500 text-xs">{k}</p>
                      <p className="text-white font-medium text-sm">{v}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-slate-400 text-xs mb-1">AI Description</p>
                  <p className="text-slate-300 text-sm italic bg-slate-700/50 rounded-lg p-3">
                    "{selected.description}"
                  </p>
                </div>

                <div>
                  <p className="text-slate-400 text-xs mb-2">Detections</p>
                  <div className="flex flex-wrap gap-2">
                    {[...selected.objects, ...selected.behaviours].map((tag) => (
                      <span key={tag} className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-slate-400 text-xs mb-2">Evidence</p>
                  <div className="flex gap-3">
                    <div className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg ${selected.evidence.screenshot ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-500'}`}>
                      📸 Screenshot
                    </div>
                    <div className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg ${selected.evidence.videoClip ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-500'}`}>
                      🎥 Video Clip
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
