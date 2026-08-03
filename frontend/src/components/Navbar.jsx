export default function Navbar({ pageTitle = 'Dashboard' }) {
  return (
    <header className="w-full bg-slate-800 border-b border-slate-700 px-6 py-3 flex items-center justify-between">

      {/* Page Title */}
      <h2 className="text-lg font-semibold text-white">{pageTitle}</h2>

      {/* Right side: status + avatar */}
      <div className="flex items-center gap-4">

        {/* System status indicator */}
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          System Online
        </div>

        {/* Notification bell */}
        <button
          aria-label="Notifications"
          className="relative text-slate-400 hover:text-white transition-colors"
        >
          🔔
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center leading-none">
            3
          </span>
        </button>

        {/* User avatar */}
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
          U
        </div>

      </div>
    </header>
  );
}
