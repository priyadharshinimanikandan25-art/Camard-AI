import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Auth pages (no sidebar)
import LoginPage                from './pages/LoginPage';
import RegisterPage             from './pages/RegisterPage';

// App pages (with sidebar)
import DashboardPage            from './pages/DashboardPage';
import LiveFeedPage             from './pages/LiveFeedPage';
import ObjectDetectionPage      from './pages/ObjectDetectionPage';
import BehaviourAnalysisPage    from './pages/BehaviourAnalysisPage';
import RiskScoringPage          from './pages/RiskScoringPage';
import IncidentsPage            from './pages/IncidentsPage';
import AlertsPage               from './pages/AlertsPage';
import ReportsPage              from './pages/ReportsPage';
import AnalyticsPage            from './pages/AnalyticsPage';
import CameraRegistrationPage   from './pages/CameraRegistrationPage';
import CameraLocationMapPage    from './pages/CameraLocationMapPage';
import UserManagementPage       from './pages/UserManagementPage';
import NotificationsConfigPage  from './pages/NotificationsConfigPage';
import ProfilePage              from './pages/ProfilePage';
import SettingsPage             from './pages/SettingsPage';

// Layout
import Sidebar from './components/Sidebar';

// Layout wrapper — all authenticated pages share this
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public — no sidebar */}
        <Route path="/"         element={<Navigate to="/login" replace />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated — all wrapped in AppLayout */}
        <Route element={<AppLayout />}>
          {/* Main */}
          <Route path="/dashboard"            element={<DashboardPage />} />
          <Route path="/live-feed"            element={<LiveFeedPage />} />

          {/* AI Detection — Week 5 & 6 */}
          <Route path="/object-detection"     element={<ObjectDetectionPage />} />
          <Route path="/behaviour-analysis"   element={<BehaviourAnalysisPage />} />

          {/* Incidents — Week 7 */}
          <Route path="/risk-scoring"         element={<RiskScoringPage />} />
          <Route path="/incidents"            element={<IncidentsPage />} />
          <Route path="/alerts"               element={<AlertsPage />} />

          {/* Reports — Week 8 & 10 */}
          <Route path="/reports"              element={<ReportsPage />} />
          <Route path="/analytics"            element={<AnalyticsPage />} />

          {/* Management — Week 3 */}
          <Route path="/camera-registration"  element={<CameraRegistrationPage />} />
          <Route path="/camera-location-map"  element={<CameraLocationMapPage />} />
          <Route path="/user-management"      element={<UserManagementPage />} />

          {/* Notifications — Week 9 */}
          <Route path="/notifications-config" element={<NotificationsConfigPage />} />

          {/* Account */}
          <Route path="/profile"              element={<ProfilePage />} />
          <Route path="/settings"             element={<SettingsPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
