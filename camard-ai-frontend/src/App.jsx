import { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import ProtectedRoute from './components/ProtectedRoute'

// Auth Pages - Eagerly loaded
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Lazy load all dashboard and page components
const SuperAdminDashboard = lazy(() => import('./pages/dashboards/SuperAdminDashboard'))
const AdminDashboard = lazy(() => import('./pages/dashboards/AdminDashboard'))
const SecurityOfficerDashboard = lazy(() => import('./pages/dashboards/SecurityOfficerDashboard'))
const ManagerDashboard = lazy(() => import('./pages/dashboards/ManagerDashboard'))
const OperatorDashboard = lazy(() => import('./pages/dashboards/OperatorDashboard'))
const ViewerDashboard = lazy(() => import('./pages/dashboards/ViewerDashboard'))
const RealtimeDashboard = lazy(() => import('./pages/RealtimeDashboard'))
const CrowdDetectionDashboard = lazy(() => import('./pages/CrowdDetectionDashboard'))
const AnalyticsDashboard = lazy(() => import('./pages/dashboards/AnalyticsDashboard'))
const PerformanceDashboard = lazy(() => import('./pages/dashboards/PerformanceDashboard'))
const IncidentReport = lazy(() => import('./pages/reports/IncidentReport'))

const CameraManagement = lazy(() => import('./pages/cameras/CameraManagement'))
const CameraLocations = lazy(() => import('./pages/locations/CameraLocations'))

const LiveMonitoring = lazy(() => import('./pages/LiveMonitoring'))
const MultiCameraMonitoring = lazy(() => import('./pages/MultiCameraMonitoring'))
const Incidents = lazy(() => import('./pages/Incidents'))
const NotificationCenter = lazy(() => import('./pages/NotificationCenter'))
const Reports = lazy(() => import('./pages/Reports'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Settings = lazy(() => import('./pages/Settings'))

// Loading component
const LoadingSpinner = () => (
  <div className="min-h-screen bg-gradient-dark flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mx-auto mb-4"></div>
      <p className="text-gray-400 text-lg">Loading...</p>
    </div>
  </div>
)

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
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
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Role-Based Dashboard Routes - All accessible to any authenticated user */}
            <Route
              path="/dashboard/superadmin"
              element={
                <ProtectedRoute>
                  <SuperAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/securityofficer"
              element={
                <ProtectedRoute>
                  <SecurityOfficerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/manager"
              element={
                <ProtectedRoute>
                  <ManagerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/operator"
              element={
                <ProtectedRoute>
                  <OperatorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/viewer"
              element={
                <ProtectedRoute>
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
              path="/realtime"
              element={
                <ProtectedRoute>
                  <RealtimeDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboards/crowd-detection"
              element={
                <ProtectedRoute>
                  <CrowdDetectionDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboards/analytics"
              element={
                <ProtectedRoute>
                  <AnalyticsDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboards/performance"
              element={
                <ProtectedRoute>
                  <PerformanceDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports/incidents"
              element={
                <ProtectedRoute>
                  <IncidentReport />
                </ProtectedRoute>
              }
            />
            <Route
              path="/live-monitoring"
              element={
                <ProtectedRoute>
                  <LiveMonitoring />
                </ProtectedRoute>
              }
            />
            <Route
              path="/multi-camera"
              element={
                <ProtectedRoute>
                  <MultiCameraMonitoring />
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
                  <NotificationCenter />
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
        </Suspense>
      </Router>
      </NotificationProvider>
    </AuthProvider>
  )
}

export default App
