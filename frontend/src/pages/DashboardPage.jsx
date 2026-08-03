import Navbar from '../components/Navbar';
import DashboardCard from '../components/DashboardCard';

const stats = [
  { title: 'Active Cameras',    value: 12,    icon: '📷', color: 'bg-blue-600',   trend: '+2 today'        },
  { title: 'Alerts Today',      value: 5,     icon: '🔔', color: 'bg-red-500',    trend: '3 unresolved'    },
  { title: 'Incidents Logged',  value: 38,    icon: '📋', color: 'bg-yellow-500', trend: 'This month'      },
  { title: 'System Uptime',     value: '99%', icon: '✅', color: 'bg-green-600',  trend: 'Last 30 days'    },
];

export default function DashboardPage() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">

      <Navbar pageTitle="Dashboard" />

      <main className="flex-1 p-6 space-y-6">

        {/* Welcome */}
        <div>
          <h2 className="text-white text-xl font-semibold">Welcome back 👋</h2>
          <p className="text-slate-400 text-sm mt-1">
            Here's what's happening with your surveillance system today.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <DashboardCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Placeholder recent activity */}
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
          <h3 className="text-white font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {[
              { time: '10:42 AM', msg: 'Motion detected — Camera 3 (Main Entrance)' },
              { time: '09:15 AM', msg: 'New camera connected — Camera 12 (Parking Lot)' },
              { time: '08:30 AM', msg: 'System health check passed — all cameras online' },
            ].map((entry, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm">
                <span className="text-slate-500 w-20 flex-shrink-0">{entry.time}</span>
                <span className="text-slate-300">{entry.msg}</span>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
