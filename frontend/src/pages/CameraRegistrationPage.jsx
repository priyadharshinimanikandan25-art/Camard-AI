import { useState } from 'react';
import Navbar from '../components/Navbar';

const CAMERA_TYPES = ['Webcam', 'Mobile Camera', 'IP Camera', 'CCTV'];

const defaultForm = {
  cameraName: '',
  cameraType: 'Webcam',
  cameraUrl: '',
  location: '',
  organization: '',
};

// Mock registered cameras
const mockCameras = [
  { id: 1, cameraName: 'Main Entrance',  cameraType: 'CCTV',          location: 'Gate A',       status: 'Online'  },
  { id: 2, cameraName: 'Parking Lot',    cameraType: 'IP Camera',     location: 'Parking B',    status: 'Online'  },
  { id: 3, cameraName: 'Lab 1',          cameraType: 'Webcam',        location: 'Block C',      status: 'Offline' },
  { id: 4, cameraName: 'Staff Room',     cameraType: 'Mobile Camera', location: 'Admin Block',  status: 'Online'  },
];

export default function CameraRegistrationPage() {
  const [form, setForm]       = useState(defaultForm);
  const [cameras, setCameras] = useState(mockCameras);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: POST to /api/cameras
    setCameras((prev) => [
      ...prev,
      { id: prev.length + 1, ...form, status: 'Online' },
    ]);
    setForm(defaultForm);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="Camera Registration" />

      <main className="flex-1 p-6 space-y-6">

        {/* Form */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 max-w-2xl">
          <h3 className="text-white font-semibold text-lg mb-5">Register New Camera</h3>

          {success && (
            <div className="mb-4 bg-green-500/20 border border-green-500 text-green-400 text-sm px-4 py-2 rounded-lg">
              Camera registered successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">

              <div>
                <label className="block text-sm text-slate-300 mb-1">Camera Name</label>
                <input
                  name="cameraName" required value={form.cameraName} onChange={handleChange}
                  placeholder="e.g. Main Gate Camera"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Camera Type</label>
                <select
                  name="cameraType" value={form.cameraType} onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {CAMERA_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Camera URL / Index</label>
                <input
                  name="cameraUrl" required value={form.cameraUrl} onChange={handleChange}
                  placeholder="rtsp://... or 0 for webcam"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Camera Location</label>
                <input
                  name="location" required value={form.location} onChange={handleChange}
                  placeholder="e.g. Block A, Floor 2"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm text-slate-300 mb-1">Organization Name</label>
                <input
                  name="organization" required value={form.organization} onChange={handleChange}
                  placeholder="e.g. ABC Engineering College"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              Register Camera
            </button>
          </form>
        </div>

        {/* Registered Cameras Table */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-white font-semibold text-lg mb-4">Registered Cameras</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700">
                  <th className="pb-3 pr-4">#</th>
                  <th className="pb-3 pr-4">Camera Name</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Location</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {cameras.map((cam) => (
                  <tr key={cam.id} className="text-slate-300">
                    <td className="py-3 pr-4">{cam.id}</td>
                    <td className="py-3 pr-4">{cam.cameraName}</td>
                    <td className="py-3 pr-4">{cam.cameraType}</td>
                    <td className="py-3 pr-4">{cam.location}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        cam.status === 'Online'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {cam.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
