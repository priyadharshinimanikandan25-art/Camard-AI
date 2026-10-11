# 🗺️ CAMARD AI - NAVIGATION GUIDE

## 🌐 Access Points

| Page | URL | Status | Role |
|------|-----|--------|------|
| **Login** | http://localhost:3000/login | ✅ Active | Public |
| **Register** | http://localhost:3000/register | ✅ Active | Public |

---

## 🔑 Role-Based Dashboards

After login, navigate to your role dashboard:

### 1. **Admin Dashboard**
**URL:** http://localhost:3000/dashboard/admin  
**Access:** ADMIN role  
**Features:**
- System overview
- User management
- Full system control
- Advanced settings

### 2. **Security Officer Dashboard**
**URL:** http://localhost:3000/dashboard/security%20officer  
**Access:** SECURITY OFFICER role  
**Features:**
- Incident monitoring
- Threat alerts
- Emergency response
- Real-time updates

### 3. **Manager Dashboard**
**URL:** http://localhost:3000/dashboard/manager  
**Access:** MANAGER role  
**Features:**
- Team management
- Reports overview
- Performance metrics
- Analytics summary

### 4. **Operator Dashboard**
**URL:** http://localhost:3000/dashboard/operator  
**Access:** OPERATOR role  
**Features:**
- Live monitoring
- Incident management
- Camera control
- Alert handling

### 5. **Viewer Dashboard**
**URL:** http://localhost:3000/dashboard/viewer  
**Access:** VIEWER role  
**Features:**
- Camera feeds viewing
- Incident history
- Analytics view
- Read-only access

---

## 📹 Camera Management

**URL:** http://localhost:3000/cameras  
**Access:** Protected (All authenticated users)  
**Features:**
- List all cameras
- Add new camera
- Edit camera settings
- Delete cameras
- Test camera connection
- Configure detection zones

---

## 📍 Camera Locations

**URL:** http://localhost:3000/camera-locations  
**Access:** Protected (All authenticated users)  
**Features:**
- View all locations
- Add locations
- Manage location groups
- Set location-specific rules

---

## 👁️ Monitoring Pages

### Live Monitoring
**URL:** http://localhost:3000/live-monitoring  
**Features:**
- Single camera live feed
- Real-time detection
- Incident alerts
- Manual recording control

### Multi-Camera Monitoring
**URL:** http://localhost:3000/multi-camera  
**Features:**
- Multiple camera grid view
- Synchronized monitoring
- Event comparison
- Bulk operations

---

## 🚨 Incident Management

**URL:** http://localhost:3000/incidents  
**Access:** Protected  
**Features:**
- List all incidents
- Filter by type/severity/date
- View incident details
- Add incident notes
- Export incident data
- Acknowledge incidents
- Search incidents

### Incident Categories:
- Violence Detection
- Fire Detection
- Intrusion Detection
- Unusual Activity
- System Events

---

## 🔔 Notifications

**URL:** http://localhost:3000/notifications  
**Access:** Protected  
**Status:** 🟡 Under Construction (Basic page ready)  
**Features (Coming):**
- Real-time alerts
- Alert history
- Alert filtering
- Notification preferences

---

## 📊 Analytics

**URL:** http://localhost:3000/analytics  
**Access:** Protected  
**Features:**
- Incident statistics
- Threat trends
- Detection performance
- System metrics
- Custom reports
- Data visualization

### Analytics Views:
- Daily incidents count
- Threat type distribution
- Detection accuracy
- Response time metrics
- Camera performance

---

## 📄 Reports

**URL:** http://localhost:3000/reports  
**Access:** Protected  
**Features:**
- Generate reports
- Schedule reports
- Report history
- Export formats (PDF, Excel)
- Email delivery
- Custom date ranges

### Report Types:
- Daily Report
- Weekly Report
- Monthly Report
- Incident Report
- Performance Report
- Custom Report

---

## ⚙️ Settings

**URL:** http://localhost:3000/settings  
**Access:** Protected  
**Features:**
- User profile settings
- Password change
- Notification preferences
- Theme settings
- Language selection
- Account security

---

## 📋 Complete Page Directory

```
Frontend Pages Available:
├── /login                      ✅ Login page
├── /register                   ✅ Registration page
├── /dashboard/admin            ✅ Admin dashboard
├── /dashboard/security officer ✅ Security officer dashboard
├── /dashboard/manager          ✅ Manager dashboard
├── /dashboard/operator         ✅ Operator dashboard
├── /dashboard/viewer           ✅ Viewer dashboard
├── /cameras                    ✅ Camera management
├── /camera-locations           ✅ Location management
├── /live-monitoring            ✅ Single camera feed
├── /multi-camera               ✅ Multi-camera grid
├── /incidents                  ✅ Incident list
├── /notifications              🟡 Under construction
├── /analytics                  ✅ Analytics dashboard
├── /reports                    ✅ Reports page
└── /settings                   ✅ Settings page
```

---

## 🔄 Quick Navigation Flow

### For Admin User:
1. Login: http://localhost:3000/login
2. Dashboard: http://localhost:3000/dashboard/admin
3. Manage Cameras: http://localhost:3000/cameras
4. View Incidents: http://localhost:3000/incidents
5. Check Analytics: http://localhost:3000/analytics

### For Security Officer:
1. Login: http://localhost:3000/login
2. Dashboard: http://localhost:3000/dashboard/security%20officer
3. Live Monitoring: http://localhost:3000/live-monitoring
4. Multi-Camera: http://localhost:3000/multi-camera
5. Check Incidents: http://localhost:3000/incidents
6. Alerts: http://localhost:3000/notifications

### For Manager:
1. Login: http://localhost:3000/login
2. Dashboard: http://localhost:3000/dashboard/manager
3. Analytics: http://localhost:3000/analytics
4. Reports: http://localhost:3000/reports
5. Incidents: http://localhost:3000/incidents

### For Operator:
1. Login: http://localhost:3000/login
2. Dashboard: http://localhost:3000/dashboard/operator
3. Live Feed: http://localhost:3000/live-monitoring
4. Multi-Camera: http://localhost:3000/multi-camera
5. Incidents: http://localhost:3000/incidents

---

## 🧪 Testing Checklist

- [ ] Login with credentials
- [ ] Navigate to your role dashboard
- [ ] View camera management page
- [ ] Check camera locations
- [ ] Test live monitoring
- [ ] View multi-camera grid
- [ ] Check incidents page
- [ ] View analytics dashboard
- [ ] Generate a report
- [ ] Access settings
- [ ] Test logout

---

## 🚀 Recommended First Steps

1. **Login**
   ```
   URL: http://localhost:3000/login
   Username: user
   Password: 088096f1-4fee-407c-b2cc-74e8d0cb0cf8
   ```

2. **Navigate to Dashboard**
   - Based on your role, go to appropriate dashboard
   - Example for Operator: /dashboard/operator

3. **Explore Cameras**
   - Go to /cameras
   - View registered cameras
   - Add a test camera if needed

4. **Monitor Live Feed**
   - Go to /live-monitoring
   - Select a camera to watch
   - Check for incidents

5. **Check Incidents**
   - Go to /incidents
   - View detected threats
   - Review incident details

6. **View Analytics**
   - Go to /analytics
   - Check performance metrics
   - Review threat statistics

7. **Generate Reports**
   - Go to /reports
   - Select report type
   - Choose date range
   - Export if needed

---

## 🎨 UI Features

- **Dark Theme:** Professional dark interface for long monitoring sessions
- **Responsive Design:** Works on desktop, tablet, mobile
- **Real-time Updates:** WebSocket integration for live data
- **Toast Notifications:** System messages and alerts
- **Loading States:** Smooth loading indicators
- **Error Handling:** Clear error messages

---

## ⚠️ Known Issues

- Notifications page: Under construction (placeholder page)
- Some advanced features may still be in development
- Performance optimization ongoing

---

## 💡 Tips

- Use role-based dashboards for optimal workflow
- Enable notifications for real-time alerts
- Regularly check analytics for system health
- Archive old incidents for better performance
- Configure alert preferences in settings

---

## 🎯 What's Working

✅ Authentication & Login  
✅ Role-based dashboards  
✅ Camera management  
✅ Live monitoring  
✅ Multi-camera view  
✅ Incident tracking  
✅ Analytics & reporting  
✅ Settings management  
✅ Real-time updates  
✅ User management (Admin)  

---

**Last Updated:** 2026-09-23  
**Status:** Frontend system fully operational  
**Ready for:** Testing and production deployment
