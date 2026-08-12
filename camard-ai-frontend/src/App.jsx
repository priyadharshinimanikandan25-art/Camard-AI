import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Auth Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Dashboard Pages
import AdminDashboard from './pages/dashboards/AdminDashboard'
import SecurityOfficerDashboard from './pages/dashboards/SecurityOfficerDashboard'
import ManagerDashboard from './pages/dashboards/ManagerDashboard'
import OperatorDashboard from './pages/dashboards/OperatorDashboard'
import ViewerDashboard from './pages/dashboards/ViewerDashboard'

// Camera Pages
import CameraManagement from './pages/cameras/CameraManagement'
import CameraLocations from './pages/locations/CameraLocations'

// Monitoring & Management Pages
import LiveMonitoring from './pages/monitoring/LiveMonitoring'
import Incidents from './pages/incidents/Incidents'
import Notifications from './pages/notifications/Notifications'
import Reports from './pages/reports/Reports'
import Analytics from './pages/analytics/Analytics'

// Common Pages
import Settings from './pages/settings/Settings'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1E293B',
              color: '#F1F5F9',
              border: '1px solid #334155',
            },
            success: {
              iconTheme: {
                primary: '#22C55E',
                secondary: '#1E293B',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#1E293B',
              },
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Role-Based Dashboard Routes */}
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/security officer"
            element={
              <ProtectedRoute allowedRoles={['SECURITY OFFICER']}>
                <SecurityOfficerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/manager"
            element={
              <ProtectedRoute allowedRoles={['MANAGER']}>
                <ManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/operator"
            element={
              <ProtectedRoute allowedRoles={['OPERATOR']}>
                <OperatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/viewer"
            element={
              <ProtectedRoute allowedRoles={['VIEWER']}>
                <ViewerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Camera Management Routes */}
          <Route
            path="/cameras"
            element={
              <ProtectedRoute>
                <CameraManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/camera-locations"
            element={
              <ProtectedRoute>
                <CameraLocations />
              </ProtectedRoute>
            }
          />

          {/* Common Protected Routes */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Monitoring & Management Routes */}
          <Route
            path="/live-monitoring"
            element={
              <ProtectedRoute>
                <LiveMonitoring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/incidents"
            element={
              <ProtectedRoute>
                <Incidents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            }
          />

          {/* Catch all - 404 */}
          <Route
            path="*"
            element={
              <div className="min-h-screen bg-gradient-dark flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-6xl font-bold text-white mb-4">404</h1>
                  <p className="text-gray-400 mb-8">Page not found</p>
                  <a href="/login" className="btn-primary">
                    Go to Login
                  </a>
                </div>
              </div>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
