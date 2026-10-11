# CAMARD AI - Complete Setup Instructions

## Phase 1: Database Setup

### Option 1: PostgreSQL (Recommended)

#### Windows

1. **Install PostgreSQL**
   - Download from: https://www.postgresql.org/download/windows/
   - During installation, remember your password for `postgres` user

2. **Create Database and User**
   ```powershell
   # Open Command Prompt and connect to PostgreSQL
   psql -U postgres

   # Create database
   CREATE DATABASE camard_ai;

   # Create user
   CREATE USER camard_user WITH PASSWORD 'password123';

   # Grant privileges
   GRANT ALL PRIVILEGES ON DATABASE camard_ai TO camard_user;

   # Exit
   \q
   ```

3. **Verify Connection**
   ```powershell
   psql -h localhost -U camard_user -d camard_ai -c "SELECT version();"
   ```

#### Alternative: H2 Database (In-Memory, No Setup Required)

If you want to test quickly without PostgreSQL:
- Edit: `src/main/resources/application.properties`
- Add:
  ```
  spring.datasource.url=jdbc:h2:mem:camard
  spring.h2.console.enabled=true
  ```

---

## Phase 2: Backend Server Setup

### 1. Fix Database Connection

Edit `src/main/resources/application.properties`:

```properties
# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/camard_ai
spring.datasource.username=camard_user
spring.datasource.password=password123
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQL13Dialect
spring.jpa.show-sql=false

# JWT
jwt.secret=your_secret_key_minimum_32_characters_required_here
jwt.expiration=86400000

# Server
server.port=8080
server.servlet.context-path=/api
```

### 2. Start Backend Server

```powershell
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat"

# Build and run
.\mvnw spring-boot:run
```

Expected Output:
```
Tomcat started on port(s): 8080 (http)
Started CamardAiApplication in X.XXX seconds
```

### 3. Verify Backend is Running

```powershell
# In another terminal
curl http://localhost:8080/api/v1/health
```

---

## Phase 3: Frontend Setup

### 1. Install Dependencies

```powershell
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat\camard-dashboard"

# Install Node modules
npm install
```

### 2. Start Frontend

```powershell
npm start
```

Expected Output:
```
Compiled successfully!
You can now view camard-dashboard in the browser.
  
  Local:            http://localhost:3000
```

---

## Phase 4: Postman Testing

### 1. Import Postman Collection

- Open Postman
- Click: `File > Import`
- Select: `CAMARD_AI_Phase2.postman_collection.json`

### 2. Configure Variables

- In Postman, click on the collection
- Go to `Variables` tab
- Set:
  - `base_url`: `http://localhost:8080`
  - `jwt_token`: (leave empty, will be filled after login)

### 3. Test Login Endpoint

1. Go to `Authentication > Login`
2. Body:
   ```json
   {
     "email": "admin@example.com",
     "password": "password123"
   }
   ```
3. Send request
4. Copy token from response
5. Paste into `jwt_token` variable

### 4. Test Other Endpoints

Now you can test:
- Cameras (CREATE, READ, UPDATE, DELETE)
- Incidents (CREATE, READ, UPDATE, WORKFLOW)
- Notifications (GET, MARK READ, DELETE)

---

## URLs to Access

| Service | URL |
|---------|-----|
| Backend API | http://localhost:8080 |
| Frontend Dashboard | http://localhost:3000 |
| Postman Collection | See: `CAMARD_AI_Phase2.postman_collection.json` |
| API Docs | See: `PHASE2_API_DOCUMENTATION.md` |

---

## Login Credentials

```
Email: admin@example.com
Password: password123
Organization ID: 1
Role: ADMIN
```

---

## Troubleshooting

### Backend Won't Start

**Error: "Connection refused"**
- Solution: Make sure PostgreSQL is running
  ```powershell
  # Check PostgreSQL status (Windows)
  Get-Service postgresql-x64-15
  
  # Start if stopped
  Start-Service postgresql-x64-15
  ```

**Error: "Database does not exist"**
- Solution: Create database manually (see Phase 1)

**Error: "scale has no meaning for SQL floating point types"**
- Solution: Already fixed in your code (CameraLocation.java updated)

### Frontend Won't Start

**Error: "npm: command not found"**
- Solution: Install Node.js from https://nodejs.org

**Error: "Cannot GET /"**
- Solution: Make sure you ran `npm start` in `camard-dashboard` directory

### API Connection Failed

**Error: "Network Error"**
- Solution: 
  1. Verify backend is running: `curl http://localhost:8080`
  2. Check .env file has correct API URL
  3. Restart frontend: `npm start`

---

## Next Steps

1. ✅ Database Setup
2. ✅ Backend Running
3. ✅ Frontend Running
4. ✅ Postman Testing
5. 📊 **Test End-to-End Flow**
   - Login → Create Camera → Create Incident → View Notifications
6. 🚀 **Deploy to Production** (see DEPLOYMENT_CHECKLIST.md)

---

## Full Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CAMARD AI System                          │
└─────────────────────────────────────────────────────────────┘

Frontend Layer (React)
├── Login Page
├── Dashboard (Statistics)
├── Cameras (CRUD)
├── Incidents (Workflow)
└── Notifications (Real-time)

API Gateway / Reverse Proxy (Nginx)
└── http://localhost:8080/api/v1

Backend API (Spring Boot)
├── Controllers (3)
│   ├── CameraController
│   ├── IncidentController
│   └── NotificationController
├── Services (6)
│   ├── CameraService
│   ├── IncidentService
│   ├── NotificationService
│   ├── RiskScoringService
│   ├── LLMSummaryService
│   └── WebSocketNotificationService
├── Repositories (6)
│   ├── CameraRepository
│   ├── IncidentRepository
│   ├── NotificationRepository
│   ├── UserRepository
│   ├── OrganizationRepository
│   └── CameraLocationRepository
└── Security
    ├── JWT Authentication
    ├── Role-Based Access Control
    └── Method-Level Authorization

Database Layer (PostgreSQL)
├── cameras
├── incidents
├── notifications
├── users
├── organizations
└── camera_locations

Real-Time Layer (WebSocket STOMP)
├── /ws/notifications
├── /topic/organization/{orgId}/notifications
└── /topic/incidents/alerts
```

---

## Support

- **API Documentation**: `PHASE2_API_DOCUMENTATION.md`
- **Deployment Guide**: `DEPLOYMENT_CHECKLIST.md`
- **Quick Reference**: `QUICK_START.md`
- **Project Summary**: `PHASE2_COMPLETION_SUMMARY.md`

---

**Status: Ready to Run** ✅

Follow the steps above and you'll have the complete CAMARD AI system running locally!
