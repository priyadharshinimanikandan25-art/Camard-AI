import { useState } from 'react';
import Navbar from '../components/Navbar';

const ROLES = ['Admin', 'Security', 'HOD', 'Principal', 'Staff'];

const roleColor = {
  Admin:     'bg-red-500/20 text-red-400',
  Security:  'bg-orange-500/20 text-orange-400',
  HOD:       'bg-blue-500/20 text-blue-400',
  Principal: 'bg-purple-500/20 text-purple-400',
  Staff:     'bg-slate-500/20 text-slate-400',
};

const roleAccess = {
  Admin:     ['Full access — all modules, user management, system settings'],
  Security:  ['Live Feed', 'Incidents', 'Alerts', 'Reports'],
  HOD:       ['Dashboard', 'Incidents', 'Reports', 'Analytics'],
  Principal: ['Dashboard', 'Incidents', 'Reports', 'Analytics'],
  Staff:     ['Dashboard', 'Alerts only'],
};

const initUsers = [
  { id: 1, name: 'Priya Manikandan',  email: 'priya@camard.ai',    role: 'Admin',     status: 'Active',   joined: '2026-08-01' },
  { id: 2, name: 'Ravi Kumar',        email: 'ravi@camard.ai',     role: 'Security',  status: 'Active',   joined: '2026-08-01' },
  { id: 3, name: 'Dr. Anand',         email: 'anand@camard.ai',    role: 'HOD',       status: 'Active',   joined: '2026-08-02' },
  { id: 4, name: 'Dr. Meena',         email: 'meena@camard.ai',    role: 'Principal', status: 'Active',   joined: '2026-08-02' },
  { id: 5, name: 'Suresh S',          email: 'suresh@camard.ai',   role: 'Staff',     status: 'Inactive', joined: '2026-08-03' },
];

export default function UserManagementPage() {
  const [users, setUsers]           = useState(initUsers);
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [showModal, setShowModal]   = useState(false);
  const [newUser, setNewUser]       = useState({ name: '', email: '', role: 'Staff' });

  const filtered = users.filter((u) => {
    const matchRole   = roleFilter === 'All' || u.role === roleFilter;
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                        u.email.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const handleAdd = (e) => {
    e.preventDefault();
    setUsers((prev) => [
      ...prev,
      { id: prev.length + 1, ...newUser, status: 'Active', joined: new Date().toISOString().split('T')[0] },
    ]);
    setNewUser({ name: '', email: '', role: 'Staff' });
    setShowModal(false);
  };

  const toggleStatus = (id) =>
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u,
      ),
    );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="User Management" />

      <main className="flex-1 p-6 space-y-6">

        {/* Role access matrix */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Role — Access Matrix</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {ROLES.map((role) => (
              <div key={role} className="bg-slate-700/50 rounded-lg p-3">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roleColor[role]}`}>
                  {role}
                </span>
                <ul className="mt-2 space-y-1">
                  {roleAccess[role].map((a) => (
                    <li key={a} className="text-slate-400 text-xs flex gap-1">
                      <span className="text-green-400">✓</span> {a}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
          />
          <div className="flex gap-2">
            {['All', ...ROLES].map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  roleFilter === r
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300 border border-slate-600 hover:bg-slate-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="ml-auto bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            + Add User
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-700">
              <tr className="text-slate-400">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.map((u) => (
                <tr key={u.id} className="text-slate-300 hover:bg-slate-700/30 transition-colors">
                  <td className="px-5 py-3">{u.id}</td>
                  <td className="px-5 py-3 font-medium text-white">{u.name}</td>
                  <td className="px-5 py-3 text-slate-400">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleColor[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium ${u.status === 'Active' ? 'text-green-400' : 'text-red-400'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-400">{u.joined}</td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => toggleStatus(u.id)}
                      className="text-xs text-blue-400 hover:underline"
                    >
                      {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add User Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-slate-800 border border-slate-600 rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <h3 className="text-white font-semibold text-lg mb-5">Add New User</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Full Name</label>
                  <input
                    required value={newUser.name}
                    onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Email</label>
                  <input
                    required type="email" value={newUser.email}
                    onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {ROLES.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
                  >
                    Add User
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2.5 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
