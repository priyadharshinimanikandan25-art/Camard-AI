const fs = require('fs');
const path = require('path');

const pages = [
  { path: 'src/pages/dashboards/SecurityDashboard.jsx', name: 'Security Dashboard' },
  { path: 'src/pages/dashboards/HODDashboard.jsx', name: 'HOD Dashboard' },
  { path: 'src/pages/dashboards/PrincipalDashboard.jsx', name: 'Principal Dashboard' },
  { path: 'src/pages/dashboards/StaffDashboard.jsx', name: 'Staff Dashboard' },
  { path: 'src/pages/admin/UserManagement.jsx', name: 'User Management' },
  { path: 'src/pages/admin/CameraRegistration.jsx', name: 'Camera Registration' },
  { path: 'src/pages/admin/CameraLocations.jsx', name: 'Camera Locations' },
  { path: 'src/pages/LiveMonitoring.jsx', name: 'Live Monitoring' },
  { path: 'src/pages/Incidents.jsx', name: 'Incidents' },
  { path: 'src/pages/Notifications.jsx', name: 'Notifications' },
  { path: 'src/pages/Reports.jsx', name: 'Reports' },
  { path: 'src/pages/Analytics.jsx', name: 'Analytics' },
  { path: 'src/pages/Settings.jsx', name: 'Settings' },
  { path: 'src/pages/errors/NotFound.jsx', name: '404 - Page Not Found' },
  { path: 'src/pages/errors/AccessDenied.jsx', name: '403 - Access Denied' },
];

pages.forEach(({ path: filePath, name }) => {
  const componentName = path.basename(filePath, '.jsx');
  const content = `const ${componentName} = () => {
  return (
    <div className="min-h-screen bg-gradient-dark p-8">
      <div className="glassmorphism p-8">
        <h1 className="text-4xl font-bold text-white mb-4">${name}</h1>
        <p className="text-gray-400">This page is under construction...</p>
      </div>
    </div>
  )
}

export default ${componentName}
`;
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Created: ${filePath}`);
});

console.log('All placeholder pages created!');
