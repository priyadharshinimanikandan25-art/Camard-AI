# CAMARD AI Phase 2 - Quick Start Guide

## Build & Run

### Prerequisites
- Java 21+
- PostgreSQL 13+
- Maven 3.8+

### Build
```bash
cd ai_rat
./mvnw clean compile -DskipTests
```

### Run Tests
```bash
./mvnw test
```

### Run Application
```bash
./mvnw spring-boot:run
```

Application starts on `http://localhost:8080`

---

## API Quick Reference

### Authentication
All endpoints require JWT token:
```
Authorization: Bearer <token>
```

Get token from auth endpoint (Phase 1):
```
POST /api/v1/auth/login
```

### Camera Management

**Create Camera:**
```bash
curl -X POST http://localhost:8080/api/v1/cameras \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "cameraName": "Entrance",
    "cameraType": "IP_CAMERA",
    "cameraUrl": "rtsp://192.168.1.100:554/stream",
    "organizationId": 1,
    "locationId": 1
  }'
```

**Test Connection:**
```bash
curl -X POST http://localhost:8080/api/v1/cameras/1/test-connection \
  -H "Authorization: Bearer <token>"
```

**List Cameras:**
```bash
curl -X GET http://localhost:8080/api/v1/cameras \
  -H "Authorization: Bearer <token>"
```

---

### Incident Management

**Create Incident:**
```bash
curl -X POST http://localhost:8080/api/v1/incidents \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "cameraId": 1,
    "organizationId": 1,
    "incidentType": "VIOLENCE",
    "detectedObject": "Person",
    "riskLevel": "HIGH",
    "riskScore": 75.5,
    "confidence": 0.95,
    "description": "Violent activity detected"
  }'
```

**Acknowledge Incident:**
```bash
curl -X POST "http://localhost:8080/api/v1/incidents/1/acknowledge?notes=Acknowledged" \
  -H "Authorization: Bearer <token>"
```

**Get Unresolved Incidents:**
```bash
curl -X GET http://localhost:8080/api/v1/incidents/organization/1/unresolved \
  -H "Authorization: Bearer <token>"
```

---

### Notifications

**Get User Notifications:**
```bash
curl -X GET http://localhost:8080/api/v1/notifications/user/1 \
  -H "Authorization: Bearer <token>"
```

**Mark as Read:**
```bash
curl -X PUT http://localhost:8080/api/v1/notifications/1/mark-read \
  -H "Authorization: Bearer <token>"
```

**Get Stats:**
```bash
curl -X GET http://localhost:8080/api/v1/notifications/user/1/stats \
  -H "Authorization: Bearer <token>"
```

---

## WebSocket Real-Time Updates

### Connect to WebSocket
```javascript
// JavaScript/Web client
const socket = new SockJS('http://localhost:8080/ws/notifications');
const stompClient = Stomp.over(socket);

stompClient.connect({}, function(frame) {
  console.log('Connected:', frame);
  
  // Subscribe to incident alerts
  stompClient.subscribe('/topic/incidents/alerts', function(message) {
    console.log('New incident:', JSON.parse(message.body));
  });
  
  // Subscribe to personal notifications
  stompClient.subscribe('/user/1/queue/notifications', function(message) {
    console.log('Personal notification:', JSON.parse(message.body));
  });
});
```

### Topics to Subscribe
- `/topic/incidents/alerts` - Real-time incident detection
- `/topic/organization/1/notifications` - Organization alerts
- `/topic/dashboard/updates` - System statistics
- `/user/{userId}/queue/notifications` - Personal notifications

---

## Environment Configuration

Create `.env` file or set environment variables:

```properties
# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/camard_ai
spring.datasource.username=postgres
spring.datasource.password=password

# JWT
jwt.secret=your-secret-key-minimum-32-characters-long
jwt.expiration=86400000

# Risk Scoring
risk.scoring.critical.threshold=85.0
risk.scoring.high.threshold=65.0
risk.scoring.medium.threshold=40.0

# LLM (Optional)
llm.provider=NONE
llm.api-key=
llm.enabled=false
```

---

## Database Setup

### PostgreSQL Connection
```bash
psql -U postgres -d camard_ai
```

### Create Database
```sql
CREATE DATABASE camard_ai;
```

Tables auto-created by Hibernate on startup.

---

## Common Workflows

### Camera Registration & Test
```bash
# 1. Create camera
curl -X POST http://localhost:8080/api/v1/cameras \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"cameraName":"Camera1","cameraType":"IP_CAMERA",...}'

# 2. Test connection
curl -X POST http://localhost:8080/api/v1/cameras/1/test-connection \
  -H "Authorization: Bearer <token>"

# 3. Verify status
curl -X GET http://localhost:8080/api/v1/cameras/1 \
  -H "Authorization: Bearer <token>"
```

### Incident Detection to Resolution
```bash
# 1. Create incident
curl -X POST http://localhost:8080/api/v1/incidents \
  -H "Authorization: Bearer <token>" \
  -d '{"cameraId":1,"organizationId":1,...}'

# 2. Acknowledge
curl -X POST http://localhost:8080/api/v1/incidents/1/acknowledge \
  -H "Authorization: Bearer <token>"

# 3. Start investigation
curl -X POST http://localhost:8080/api/v1/incidents/1/start-investigation?userId=2 \
  -H "Authorization: Bearer <token>"

# 4. Resolve
curl -X POST http://localhost:8080/api/v1/incidents/1/resolve \
  -H "Authorization: Bearer <token>"
```

---

## Troubleshooting

### Port Already in Use
```bash
# Change port in application.properties
server.port=8081
```

### Database Connection Error
```
Check PostgreSQL is running:
sudo systemctl status postgresql

Or on macOS:
brew services list
```

### JWT Token Expired
```
Get new token from login endpoint or check expiration time
jwt.expiration=86400000 (24 hours default)
```

### WebSocket Connection Failed
```
Ensure application is running on correct port
Check CORS settings in WebSocketConfig
Verify client is using correct endpoint: /ws/notifications
```

---

## Useful Commands

### View Application Logs
```bash
tail -f logs/application.log
```

### Kill Process on Port 8080
```bash
lsof -ti:8080 | xargs kill -9
```

### Reset Database
```bash
DROP DATABASE camard_ai;
CREATE DATABASE camard_ai;
```

### Run Specific Test
```bash
./mvnw test -Dtest=CameraControllerTest
```

### Build Without Tests
```bash
./mvnw clean package -DskipTests
```

---

## Documentation Links

- **Full API Docs:** `PHASE2_API_DOCUMENTATION.md`
- **Completion Summary:** `PHASE2_COMPLETION_SUMMARY.md`
- **Deployment Checklist:** See PHASE2_COMPLETION_SUMMARY.md

---

## Support & Next Steps

### For Issues
1. Check logs: `tail -f target/logs/application.log`
2. Verify database connection
3. Check JWT token validity
4. Review error response for details

### For Feature Requests
See "Future Enhancements" in PHASE2_COMPLETION_SUMMARY.md

### For Deployment
Follow "Deployment Checklist" in PHASE2_COMPLETION_SUMMARY.md

---

**Version:** 1.0.0  
**Last Updated:** October 10, 2026  
**Status:** Production Ready ✅
