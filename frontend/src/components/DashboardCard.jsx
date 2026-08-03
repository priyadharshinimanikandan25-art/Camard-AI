/**
 * DashboardCard — a reusable stat card for the dashboard.
 *
 * Props:
 *   title   (string) — card label, e.g. "Active Cameras"
 *   value   (string | number) — main stat to display
 *   icon    (string) — emoji icon
 *   color   (string) — Tailwind bg class for the icon badge, e.g. "bg-blue-500"
 *   trend   (string, optional) — short trend note, e.g. "+2 today"
 */
export default function DashboardCard({ title, value, icon, color = 'bg-blue-500', trend }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-md border border-slate-700 flex items-center gap-4">

      {/* Icon badge */}
      <div className={`${color} w-12 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0`}>
        {icon}
      </div>

      {/* Text */}
      <div>
        <p className="text-slate-400 text-sm">{title}</p>
        <p className="text-white text-2xl font-bold leading-tight">{value}</p>
        {trend && (
          <p className="text-green-400 text-xs mt-0.5">{trend}</p>
        )}
      </div>

    </div>
  );
}
