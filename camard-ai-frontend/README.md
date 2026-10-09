# 🎯 CAMARD AI - Smart AI Surveillance Frontend

Modern React 19 frontend with dark theme, glassmorphism effects, and role-based dashboards.

## 🚀 Tech Stack

- **React 19** - Latest React version
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **React Icons** - Beautiful icons
- **Chart.js** - Data visualization
- **Framer Motion** - Smooth animations
- **React Hot Toast** - Toast notifications

## 📁 Project Structure

```
camard-ai-frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── assets/              # Images, icons
│   ├── components/          # Reusable components
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── ErrorBoundary.jsx
│   │   ├── cards/
│   │   │   ├── StatCard.jsx
│   │   │   ├── CameraCard.jsx
│   │   │   ├── IncidentCard.jsx
│   │   │   └── NotificationCard.jsx
│   │   ├── charts/
│   │   │   ├── BarChart.jsx
│   │   │   ├── PieChart.jsx
│   │   │   └── LineChart.jsx
│   │   ├── tables/
│   │   │   ├── DataTable.jsx
│   │   │   └── PaginatedTable.jsx
│   │   ├── forms/
│   │   │   ├── InputField.jsx
│   │   │   ├── SelectField.jsx
│   │   │   └── FormButton.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/             # React Context
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── hooks/               # Custom hooks
│   │   ├── useAuth.js
│   │   ├── useApi.js
│   │   └── useLocalStorage.js
│   ├── layouts/             # Layout components
│   │   ├── MainLayout.jsx
│   │   ├── AuthLayout.jsx
│   │   └── DashboardLayout.jsx
│   ├── pages/               # Page components
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── dashboards/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── SecurityDashboard.jsx
│   │   │   ├── HODDashboard.jsx
│   │   │   ├── PrincipalDashboard.jsx
│   │   │   └── StaffDashboard.jsx
│   │   ├── admin/
│   │   │   ├── UserManagement.jsx
│   │   │   ├── CameraRegistration.jsx
│   │   │   └── CameraLocations.jsx
│   │   ├── LiveMonitoring.jsx
│   │   ├── Incidents.jsx
│   │   ├── Notifications.jsx
│   │   ├── Reports.jsx
│   │   ├── Analytics.jsx
│   │   ├── Settings.jsx
│   │   └── errors/
│   │       ├── NotFound.jsx
│   │       └── AccessDenied.jsx
│   ├── services/            # API services
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── cameraService.js
│   │   ├── incidentService.js
│   │   └── userService.js
│   ├── utils/               # Utility functions
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   └── validators.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .gitignore
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 🎨 Design Theme

### Colors
- **Primary:** #2563EB (Blue)
- **Secondary:** #0F172A (Dark Navy)
- **Accent:** #22C55E (Green)
- **Alert:** #EF4444 (Red)
- **Background:** Dark Gradient
- **Cards:** Glassmorphism with backdrop blur

### Features
- ✨ Glassmorphism effects
- 🌙 Dark theme optimized
- 📱 Fully responsive
- 🎭 Smooth animations
- 💫 Modern UI/UX
- 🚀 Fast performance

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔐 Authentication

The app uses JWT authentication with role-based access control.

### Roles
- **ADMIN** - Full access
- **SECURITY** - Live monitoring, incidents
- **HOD** - Department reports
- **PRINCIPAL** - Organization analytics
- **STAFF** - Limited access

### Demo Credentials
```
Admin:
Email: admin@camardai.com
Password: Admin@123

Security:
Email: security@camardai.com
Password: Security@123
```

## 🌐 API Integration

The frontend connects to the Spring Boot backend at `http://localhost:8080`

### Proxy Configuration (vite.config.js)
```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    }
  }
}
```

## 📄 Pages Overview

### Authentication
- **Login** - JWT authentication
- **Register** - User registration (role-based)

### Admin Dashboard
- User Management (CRUD)
- Camera Registration (CRUD)
- Camera Locations (CRUD)
- System Analytics
- Full Control

### Security Dashboard
- Live Camera Feeds
- Active Incidents
- Real-time Alerts
- Emergency Panel

### HOD Dashboard
- Department Cameras
- Department Reports
- Monthly Statistics

### Principal Dashboard
- Organization Analytics
- Overall Reports
- System Overview

### Staff Dashboard
- Assigned Cameras
- Notifications
- Reports Access

### Common Pages
- **Live Monitoring** - Camera grid with live feeds
- **Incidents** - Incident table with filters
- **Notifications** - Alert management
- **Reports** - Generate and export reports
- **Analytics** - Charts and statistics
- **Settings** - Profile and preferences

## 🎯 Key Features

### Protected Routes
All routes are protected with JWT authentication and role-based access control.

### Real-time Updates
- WebSocket for live camera feeds
- Auto-refresh for incidents
- Real-time notifications

### Data Visualization
- Bar charts for incidents
- Pie charts for risk distribution
- Line charts for trends
- Live statistics

### Export Features
- PDF reports
- Excel exports
- CSV downloads

## 🚀 Deployment

```bash
# Build for production
npm run build

# Output will be in 'dist' folder
# Deploy to any static hosting service
```

## 🛠️ Development

### Environment Variables
Create `.env` file:
```
VITE_API_URL=http://localhost:8080
VITE_WS_URL=ws://localhost:8080
```

### Code Style
- ES6+ JavaScript
- Functional Components
- React Hooks
- Tailwind CSS utilities

## 📱 Responsive Design

- **Mobile:** < 768px
- **Tablet:** 768px - 1024px
- **Desktop:** > 1024px

All components are fully responsive with mobile-first approach.

## 🎨 UI Components

### Cards
- Stat Cards with icons
- Camera Cards with status
- Incident Cards with risk levels
- Notification Cards with badges

### Forms
- Input fields with validation
- Select dropdowns
- Radio buttons
- Checkboxes
- File uploads

### Tables
- Sortable columns
- Search functionality
- Pagination
- Export options

### Charts
- Bar Chart (incidents over time)
- Pie Chart (risk distribution)
- Line Chart (trends)
- Donut Chart (camera status)

## 📄 License

© 2026 CAMARD AI - All Rights Reserved

## 🤝 Contributors

- Frontend Developer: React 19 + Tailwind CSS
- Backend Integration: Spring Boot API
- UI/UX Design: Modern Dark Theme

---

Built with ❤️ using React 19 + Vite + Tailwind CSS
