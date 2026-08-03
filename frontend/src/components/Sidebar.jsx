import { NavLink } from 'react-router-dom';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '📊' },
  { label: 'Live Feed',  path: '/live-feed',  icon: '📷' },
  { label: 'Alerts',    path: '/alerts',    icon: '🔔' },
  { label: 'Reports',   path: '/reports',   icon: '📄' },
  { label: 'Settings',  path: '/settings',  icon: '⚙️'  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-800 flex flex-col border-r border-slate-700">

      {/* Brand */}
      <div className="px-6 py-5 border-b border-slate-700">
        <h1 className="text-xl font-bold text-blue-400 tracking-wide">CAMARD AI</h1>
        <p className="text-xs text-slate-500 mt-0.5">Surveillance Dashboard</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-700">
        <p className="text-xs text-slate-500">v1.0.0 &mdash; Week 2</p>
      </div>

    </aside>
  );
}
