import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Auth pages (no sidebar)
import LoginPage             from './pages/LoginPage';
import RegisterPage          from './pages/RegisterPage';

// App pages (with sidebar)
import DashboardPage         from './pages/DashboardPage';
import LiveFeedPage          from './pages/LiveFeedPage';
import IncidentsPage         from './pages/IncidentsPage';
import AlertsPage            from './pages/AlertsPage';
import CameraRegistrationPage from './pages/CameraRegistrationPage';
import ReportsPage           from './pages/ReportsPage';
import AnalyticsPage         from './pages/AnalyticsPage';
import SettingsPage          from './pages/SettingsPage';

// Sidebar layout
import Sidebar               from './components/Sidebar';

// -----------------------------------------------
// Layout for all authenticated pages with sidebar
// -----------------------------------------------
function AppLayout() {
  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}

// -----------------------------------------------
// Root App
// -----------------------------------------------
export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public routes — no sidebar */}
        <Route path="/"        element={<Navigate to="/login" replace />} />
        <Route path="/login"   element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes — all wrapped in AppLayout with sidebar */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard"           element={<DashboardPage />} />
          <Route path="/live-feed"           element={<LiveFeedPage />} />
          <Route path="/incidents"           element={<IncidentsPage />} />
          <Route path="/alerts"              element={<AlertsPage />} />
          <Route path="/camera-registration" element={<CameraRegistrationPage />} />
          <Route path="/reports"             element={<ReportsPage />} />
          <Route path="/analytics"           element={<AnalyticsPage />} />
          <Route path="/settings"            element={<SettingsPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
