/**
 * Camard AI Dashboard - Interactive JavaScript
 */

// Dashboard State
const dashboardState = {
    stats: null,
    incidents: [],
    cameras: [],
    lastUpdated: null
};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Camard AI Dashboard Loaded');
    
    // Load initial data
    loadDashboardStats();
    loadRecentIncidents();
    loadCameraStatus();
    
    // Auto refresh every 30 seconds
    setInterval(() => {
        loadDashboardStats();
        loadRecentIncidents();
        loadCameraStatus();
    }, 30000);
    
    // Add fade-in animation to cards
    animateCards();
});

/**
 * Load Dashboard Statistics
 */
async function loadDashboardStats() {
    try {
        const response = await fetch('/api/dashboard/stats');
        const result = await response.json();
        
        if (result.success && result.data) {
            dashboardState.stats = result.data;
            updateStatsDisplay();
            updateLastUpdatedTime();
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        // Show demo data if API fails
        loadDemoStats();
    }
}

/**
 * Update Statistics Display
 */
function updateStatsDisplay() {
    const stats = dashboardState.stats;
    
    animateCounter('totalCameras', stats.totalCameras || 8);
    animateCounter('activeCameras', stats.activeCameras || 7);
    animateCounter('todayIncidents', stats.todayIncidents || 3);
    animateCounter('highRiskIncidents', stats.highRiskIncidents || 1);
}

/**
 * Animate Counter
 */
function animateCounter(elementId, targetValue) {
    const element = document.getElementById(elementId);
    const duration = 1000;
    const steps = 30;
    const stepValue = targetValue / steps;
    let currentValue = 0;
    let currentStep = 0;
    
    const interval = setInterval(() => {
        currentValue += stepValue;
        currentStep++;
        
        element.textContent = Math.round(currentValue);
        
        if (currentStep >= steps) {
            element.textContent = targetValue;
            clearInterval(interval);
        }
    }, duration / steps);
}

/**
 * Load Recent Incidents
 */
async function loadRecentIncidents() {
    try {
        const response = await fetch('/api/incidents/recent?limit=5');
        const result = await response.json();
        
        if (result.success && result.data) {
            dashboardState.incidents = result.data;
            updateIncidentsTable();
        }
    } catch (error) {
        console.error('Error loading incidents:', error);
        // Show demo data
        loadDemoIncidents();
    }
}

/**
 * Update Incidents Table
 */
function updateIncidentsTable() {
    const tbody = document.getElementById('recentIncidentsTable');
    
    if (!dashboardState.incidents || dashboardState.incidents.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    <i class="fas fa-info-circle me-2"></i>No incidents recorded
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = dashboardState.incidents.map((incident, index) => `
        <tr class="fade-in" style="animation-delay: ${index * 0.1}s">
            <td>${formatTime(incident.time)}</td>
            <td>
                <i class="${getIncidentIcon(incident.type)} me-2"></i>
                ${incident.type}
            </td>
            <td>${incident.location}</td>
            <td>
                <span class="badge bg-${getRiskBadgeColor(incident.risk)}">
                    ${incident.risk}
                </span>
            </td>
            <td>
                <span class="badge bg-${getStatusBadgeColor(incident.status)}">
                    ${incident.status}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewIncident(${incident.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

/**
 * Load Camera Status
 */
async function loadCameraStatus() {
    try {
        const response = await fetch('/api/cameras?status=all');
        const result = await response.json();
        
        if (result.success && result.data) {
            dashboardState.cameras = result.data;
            updateCameraStatusList();
        }
    } catch (error) {
        console.error('Error loading cameras:', error);
        // Show demo data
        loadDemoCameras();
    }
}

/**
 * Update Camera Status List
 */
function updateCameraStatusList() {
    const container = document.getElementById('cameraStatusList');
    
    if (!dashboardState.cameras || dashboardState.cameras.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted">
                <i class="fas fa-video-slash me-2"></i>No cameras found
            </div>
        `;
        return;
    }
    
    container.innerHTML = dashboardState.cameras.map((camera, index) => `
        <div class="camera-status-item fade-in" style="animation-delay: ${index * 0.1}s">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="camera-name">
                        <span class="camera-status-indicator ${camera.status}"></span>
                        ${camera.name}
                    </div>
                    <div class="camera-location">
                        <i class="fas fa-map-marker-alt me-1"></i>
                        ${camera.location}
                    </div>
                </div>
                <div>
                    <span class="badge bg-${camera.status === 'online' ? 'success' : 'danger'}">
                        ${camera.status === 'online' ? 'Active' : 'Offline'}
                    </span>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Load Demo Statistics
 */
function loadDemoStats() {
    dashboardState.stats = {
        totalCameras: 8,
        activeCameras: 7,
        todayIncidents: 3,
        highRiskIncidents: 1
    };
    updateStatsDisplay();
}

/**
 * Load Demo Incidents
 */
function loadDemoIncidents() {
    dashboardState.incidents = [
        {
            id: 1,
            time: new Date(Date.now() - 1800000).toISOString(),
            type: 'Intrusion',
            location: 'Building A - Floor 2',
            risk: 'High',
            status: 'Active'
        },
        {
            id: 2,
            time: new Date(Date.now() - 3600000).toISOString(),
            type: 'Unauthorized Access',
            location: 'Parking Lot',
            risk: 'Medium',
            status: 'Resolved'
        },
        {
            id: 3,
            time: new Date(Date.now() - 7200000).toISOString(),
            type: 'Suspicious Activity',
            location: 'Main Entrance',
            risk: 'Low',
            status: 'Resolved'
        }
    ];
    updateIncidentsTable();
}

/**
 * Load Demo Cameras
 */
function loadDemoCameras() {
    dashboardState.cameras = [
        { id: 1, name: 'Camera 01', location: 'Main Entrance', status: 'online' },
        { id: 2, name: 'Camera 02', location: 'Building A - Floor 1', status: 'online' },
        { id: 3, name: 'Camera 03', location: 'Building A - Floor 2', status: 'offline' },
        { id: 4, name: 'Camera 04', location: 'Parking Lot', status: 'online' },
        { id: 5, name: 'Camera 05', location: 'Back Entrance', status: 'online' },
        { id: 6, name: 'Camera 06', location: 'Cafeteria', status: 'online' },
        { id: 7, name: 'Camera 07', location: 'Server Room', status: 'online' },
        { id: 8, name: 'Camera 08', location: 'Emergency Exit', status: 'online' }
    ];
    updateCameraStatusList();
}

/**
 * Update Last Updated Time
 */
function updateLastUpdatedTime() {
    const element = document.getElementById('lastUpdated');
    const now = new Date();
    element.textContent = now.toLocaleTimeString();
    dashboardState.lastUpdated = now;
}

/**
 * Format Time
 */
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleDateString();
}

/**
 * Get Incident Icon
 */
function getIncidentIcon(type) {
    const icons = {
        'Intrusion': 'fas fa-exclamation-triangle text-danger',
        'Unauthorized Access': 'fas fa-lock text-warning',
        'Suspicious Activity': 'fas fa-eye text-info',
        'Fire': 'fas fa-fire text-danger',
        'Theft': 'fas fa-user-secret text-warning'
    };
    return icons[type] || 'fas fa-info-circle';
}

/**
 * Get Risk Badge Color
 */
function getRiskBadgeColor(risk) {
    const colors = {
        'High': 'danger',
        'Medium': 'warning',
        'Low': 'info',
        'Critical': 'danger'
    };
    return colors[risk] || 'secondary';
}

/**
 * Get Status Badge Color
 */
function getStatusBadgeColor(status) {
    const colors = {
        'Active': 'danger',
        'Resolved': 'success',
        'Pending': 'warning',
        'Investigating': 'info'
    };
    return colors[status] || 'secondary';
}

/**
 * View Incident Details
 */
function viewIncident(incidentId) {
    console.log('Viewing incident:', incidentId);
    // Implement modal or redirect to incident details page
    alert(`Viewing Incident #${incidentId}\n\nIncident details will be displayed here.`);
}

/**
 * Animate Cards on Load
 */
function animateCards() {
    const cards = document.querySelectorAll('.stat-card, .card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

/**
 * Console Welcome Message
 */
console.log(`
%c
   ██████╗ █████╗ ███╗   ███╗ █████╗ ██████╗ ██████╗      █████╗ ██╗
  ██╔════╝██╔══██╗████╗ ████║██╔══██╗██╔══██╗██╔══██╗    ██╔══██╗██║
  ██║     ███████║██╔████╔██║███████║██████╔╝██║  ██║    ███████║██║
  ██║     ██╔══██║██║╚██╔╝██║██╔══██║██╔══██╗██║  ██║    ██╔══██║██║
  ╚██████╗██║  ██║██║ ╚═╝ ██║██║  ██║██║  ██║██████╔╝    ██║  ██║██║
   ╚═════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝     ╚═╝  ╚═╝╚═╝
                                                                      
  Smart AI Surveillance & Intelligent Incident Reporting System
  
`, 'color: #6366f1; font-weight: bold;');

console.log('%c🔒 Dashboard Initialized Successfully', 'color: #10b981; font-weight: bold; font-size: 14px;');
