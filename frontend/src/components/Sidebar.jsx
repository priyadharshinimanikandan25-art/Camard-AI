import { NavLink, useNavigate } from 'react-router-dom';

const navGroups = [
  {
    label: 'Main',
    items: [
      { label: 'Dashboard',            path: '/dashboard',              icon: '📊' },
      { label: 'Live Feed',            path: '/live-feed',              icon: '📷' },
    ],
  },
  {
    label: 'AI Detection',
    items: [
      { label: 'Object Detection',     path: '/object-detection',       icon: '🎯' },
      { label: 'Behaviour Analysis',   path: '/behaviour-analysis',     icon: '🕴️' },
    ],
  },
  {
    label: 'Incidents',
    items: [
      { label: 'Risk Scoring',         path: '/risk-scoring',           icon: '⚡' },
      { label: 'Incidents',            path: '/incidents',              icon: '📋' },
      { label: 'Alerts',               path: '/alerts',                 icon: '🔔' },
    ],
  },
  {
    label: 'Reports',
    items: [
      { label: 'AI Reports',           path: '/reports',                icon: '📄' },
      { label: 'Analytics',            path: '/analytics',              icon: '📈' },
    ],
  },
  {
    label: 'Management',
    items: [
      { label: 'Camera Registration',  path: '/camera-registration',    icon: '🎥' },
      { label: 'Camera Location Map',  path: '/camera-location-map',    icon: '🗺️' },
      { label: 'User Management',      path: '/user-management',        icon: '👥' },
      { label: 'Notifications Config', path: '/notifications-config',   icon: '📡' },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Profile',              path: '/profile',                icon: '👤' },
      { label: 'Settings',             path: '/settings',               icon: '⚙️' },
    ],
  },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // TODO: clear JWT token from localStorage
    navigate('/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-800 flex flex-col border-r border-slate-700 flex-shrink-0">

      {/* Brand */}
      <div className="px-6 py-5 border-b border-slate-700">
        <h1 className="text-xl font-bold text-blue-400 tracking-wide">CAMARD AI</h1>
        <p className="text-xs text-slate-500 mt-0.5">Smart Surveillance System</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-1">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`
                  }
                >
                  <span className="text-base w-5 text-center">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer — logout */}
      <div className="px-4 py-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <span>🚪</span> Logout
        </button>
        <p className="text-xs text-slate-600 text-center mt-2">v1.0.0 — CAMARD AI</p>
      </div>

    </aside>
  );
}
