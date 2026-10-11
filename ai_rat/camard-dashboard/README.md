# CAMARD AI Dashboard

React-based frontend for CAMARD AI Phase 2 - Security & Incident Management System

## Features

- 🔐 JWT Authentication
- 📹 Camera Management (CRUD operations)
- 🚨 Incident Workflow (NEW → ACKNOWLEDGED → INVESTIGATING → RESOLVED)
- 🔔 Real-time Notifications
- 📊 Dashboard with Statistics
- 📱 Responsive Design

## Prerequisites

- Node.js 14+ and npm
- Backend API running on http://localhost:8080

## Installation

```bash
cd camard-dashboard
npm install
```

## Configuration

Update `.env` file with your API endpoint:

```env
REACT_APP_API_URL=http://localhost:8080/api/v1
REACT_APP_WS_URL=ws://localhost:8080
```

## Running the Application

### Development Mode

```bash
npm start
```

The app will open at `http://localhost:3000`

### Production Build

```bash
npm run build
```

## Default Login Credentials

```
Email: admin@example.com
Password: password123
```

## Project Structure

```
camard-dashboard/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   ├── Sidebar.js
│   │   └── ...
│   ├── pages/
│   │   ├── Login.js
│   │   ├── Dashboard.js
│   │   ├── Cameras.js
│   │   ├── Incidents.js
│   │   └── Notifications.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   └── index.js
├── .env
└── package.json
```

## API Integration

The dashboard connects to the backend via REST API:

### Authentication
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/register` - Register

### Cameras (9 endpoints)
- `GET /api/v1/cameras` - List cameras
- `POST /api/v1/cameras` - Create camera
- `GET /api/v1/cameras/{id}` - Get camera
- `PUT /api/v1/cameras/{id}` - Update camera
- `DELETE /api/v1/cameras/{id}` - Delete camera
- More endpoints...

### Incidents (10 endpoints)
- `GET /api/v1/incidents/organization/1` - List incidents
- `POST /api/v1/incidents` - Create incident
- `PUT /api/v1/incidents/{id}/status` - Update status
- More endpoints...

### Notifications (8 endpoints)
- `GET /api/v1/notifications/user/{userId}` - Get notifications
- `PUT /api/v1/notifications/{id}/mark-read` - Mark as read
- More endpoints...

## Pages

### Login
- JWT authentication
- Demo credentials provided
- Token stored in localStorage

### Dashboard
- Overview statistics
- Quick actions
- Real-time updates

### Cameras
- List all cameras
- Create new camera
- Update/Delete cameras
- Filter by status/location

### Incidents
- View all incidents
- Update incident status
- Workflow progression
- Risk level indicators

### Notifications
- Real-time notifications
- Mark as read/unread
- Delete notifications
- Priority indicators

## Styling

- CSS Modules for component styling
- Responsive grid layouts
- Dark theme with purple gradient accents
- Mobile-friendly design

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Technologies

- React 18.2
- React Router 6.20
- Axios 1.6
- CSS3

## Future Enhancements

- WebSocket real-time updates
- Advanced filtering and search
- Export reports (PDF, CSV)
- User profile management
- Audit logs
- Analytics dashboard
- Mobile app

## Deployment

### Vercel
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Drag and drop build folder to Netlify
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Support

For issues or questions, contact: team@camard.io

## License

Proprietary - CAMARD AI 2026
