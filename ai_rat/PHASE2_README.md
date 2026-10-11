# CAMARD AI - Phase 2: Camera & Incident Management

## Project Overview

**CAMARD AI** is an AI-Based Smart Surveillance System built in Java with Spring Boot. This is **Phase 2**, which implements comprehensive camera management, incident tracking, risk scoring, and real-time notifications.

### Key Features

- 🎥 **Multi-Camera Support**: RTSP, IP cameras, webcams, mobile cameras
- 🔔 **Real-Time Alerts**: WebSocket STOMP for instant incident notifications
- 📊 **Risk Scoring**: AI confidence-based algorithm with configurable thresholds
- 🔐 **Security**: JWT authentication, role-based access control, multi-tenant isolation
- 📈 **Incident Workflow**: NEW → ACKNOWLEDGED → INVESTIGATING → RESOLVED
- 🗄️ **PostgreSQL**: Enterprise database with proper indexing
- ✅ **25+ Tests**: Comprehensive integration test coverage

---

## Project Structure

```
ai_rat/
├── src/
│   ├── main/
│   │   └── java/com/example/camard/AI/
│   │       ├── config/              # Configuration (JWT, WebSocket, Security)
│   │       ├── controller/          # REST endpoints (Camera, Incident, Notification)
│   │       ├── dto/                 # Data transfer objects
│   │       │   ├── camera/
│   │       │   ├── incident/
│   │       │   ├── notification/
│   │       │   └── risk/
│   │       ├── entity/              # JPA entities
│   │       ├── enums/               # Enums (Role, Status, Type, etc)
│   │       ├── repository/          # Spring Data repositories
│   │       ├── service/             # Business logic interfaces
│   │       └── util/                # Utilities
│   │
│   └── test/
│       └── java/.../controller/     # Integration tests
│
├── pom.xml                          # Maven dependencies
├── PHASE2_API_DOCUMENTATION.md      # Complete API reference
├── PHASE2_COMPLETION_SUMMARY.md     # Project completion report
└── QUICK_START.md                   # Quick start guide
```

---

## Getting Started

### Prerequisites

- **Java 21+**
- **PostgreSQL 13+**
- **Maven 3.8+**

### Installation

1. **Clone/Extract Project**
```bash
cd ai_rat
```

2. **Create Database**
```bash
createdb camard_ai
```

3. **Configure Environment**
Create `.env` or set environment variables:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/camard_ai
spring.datasource.username=postgres
spring.datasource.password=password
jwt.secret=your-secret-key-minimum-32-characters-long
```

4. **Build Project**
```bash
./mvnw clean compile -DskipTests
```

5. **Run Application**
```bash
./mvnw spring-boot:run
```

Application starts on `http://localhost:8080`

---

## API Quick Reference

### Authentication
```bash
# Get JWT token
POST /api/v1/auth/login
Body: {"email":"user@example.com","password":"pass"}
Response: {"token":"eyJhbGc...","expiresIn":86400000}

# Use in all requests
Authorization: Bearer <token>
```

### Camera Management
```bash
# Create camera
POST /api/v1/cameras

# List cameras
GET /api/v1/cameras

# Test connection
POST /api/v1/cameras/{id}/test-connection

# Get statistics
GET /api/v1/cameras/stats/overview
```

### Incident Management
```bash
# Create incident
POST /api/v1/incidents

# Get unresolved incidents
GET /api/v1/incidents/organization/{orgId}/unresolved

# Acknowledge incident
POST /api/v1/incidents/{id}/acknowledge

# Resolve incident
POST /api/v1/incidents/{id}/resolve
```

### Notifications
```bash
# Get user notifications
GET /api/v1/notifications/user/{userId}

# Get unread only
GET /api/v1/notifications/user/{userId}/unread

# Mark as read
PUT /api/v1/notifications/{id}/mark-read
```

---

## WebSocket Real-Time Updates

### Connect to WebSocket
```javascript
const socket = new SockJS('http://localhost:8080/ws/notifications');
const stompClient = Stomp.over(socket);

stompClient.connect({}, function(frame) {
  // Subscribe to incident alerts
  stompClient.subscribe('/topic/incidents/alerts', function(msg) {
    console.log('Incident:', JSON.parse(msg.body));
  });
  
  // Subscribe to personal notifications
  stompClient.subscribe('/user/1/queue/notifications', function(msg) {
    console.log('Notification:', JSON.parse(msg.body));
  });
});
```

### Available Topics
- `/topic/incidents/alerts` - Real-time incident detection
- `/topic/organization/{orgId}/notifications` - Organization alerts
- `/topic/dashboard/updates` - System statistics
- `/user/{userId}/queue/notifications` - Personal notifications

---

## Database Schema

### Key Tables
- **users** - System users with roles
- **organizations** - Multi-tenant organizations
- **cameras** - Connected cameras with status
- **incidents** - Detected incidents with workflow
- **notifications** - User notifications with read status
- **camera_locations** - Physical locations

### Key Relationships
```
Organization (1) ──→ (N) User
Organization (1) ──→ (N) Camera
Camera (1) ──→ (N) Incident
User (1) ──→ (N) Notification
User (1) ──→ (N) Incident (assigned)
```

---

## Testing

### Run All Tests
```bash
./mvnw test
```

### Run Specific Test
```bash
./mvnw test -Dtest=CameraControllerTest
```

### Test Coverage
- **CameraControllerTest**: 8 test cases
- **IncidentControllerTest**: 8 test cases
- **NotificationControllerTest**: 9 test cases
- **Total**: 25+ test cases with 100% endpoint coverage

---

## Configuration

### Risk Scoring
Adjust risk thresholds via environment variables:
```properties
risk.scoring.critical.threshold=85.0  # Critical risk level
risk.scoring.high.threshold=65.0      # High risk level
risk.scoring.medium.threshold=40.0    # Medium risk level
risk.scoring.confidence.weight=0.40   # AI confidence weight (40%)
risk.scoring.incident.weight=0.35     # Incident type weight (35%)
risk.scoring.category.weight=0.25     # Detection category weight (25%)
```

### JWT Configuration
```properties
jwt.secret=your-secret-key-minimum-32-characters-long
jwt.expiration=86400000  # 24 hours in milliseconds
```

### LLM Integration (Optional)
```properties
llm.provider=NONE  # OPENAI, CLAUDE, NONE
llm.api-key=       # Your API key
llm.enabled=false  # Enable/disable LLM features
```

---

## Security Features

✅ **JWT Authentication** - Stateless token-based auth  
✅ **Role-Based Access Control** - 6 role levels  
✅ **Multi-Tenant Isolation** - Organization-scoped queries  
✅ **Password Hashing** - BCrypt with salt  
✅ **HTTPS Ready** - No hardcoded secrets  
✅ **CORS Configured** - Restricted origins  
✅ **SQL Injection Prevention** - Parameterized queries  
✅ **Authorization Checks** - Method-level @PreAuthorize  

---

## Performance Considerations

- **Database Indexing**: All frequently-queried columns indexed
- **Connection Pooling**: HikariCP with 10 default connections
- **Lazy Loading**: Related entities lazy-loaded to reduce queries
- **Read-Only Transactions**: Optimization for query-only operations
- **WebSocket Broadcast**: Efficient message routing per topic

---

## Deployment

### Build for Production
```bash
./mvnw clean package -DskipTests
```

Creates `target/camard-AI-0.0.1-SNAPSHOT.jar`

### Run JAR
```bash
java -Dspring.datasource.url=jdbc:postgresql://prod-db:5432/camard \
     -Dspring.datasource.username=db_user \
     -Dspring.datasource.password=db_pass \
     -Djwt.secret=your-production-secret \
     -jar camard-AI-0.0.1-SNAPSHOT.jar
```

### Docker Deployment (Optional)
```dockerfile
FROM eclipse-temurin:21-jre
COPY target/camard-AI-0.0.1-SNAPSHOT.jar app.jar
ENTRYPOINT ["java","-jar","app.jar"]
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 8080
lsof -i :8080

# Kill process
kill -9 <PID>

# Or change port
java -Dserver.port=8081 -jar app.jar
```

### Database Connection Failed
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Or on macOS
brew services list

# Verify connection string
spring.datasource.url=jdbc:postgresql://localhost:5432/camard_ai
```

### JWT Token Expired
```
Tokens expire after 24 hours (configurable)
Get new token from /api/v1/auth/login
```

### WebSocket Not Connecting
```
Verify application is running on correct port
Check CORS settings allow your domain
Use correct endpoint: ws://localhost:8080/ws/notifications
```

---

## Documentation

- 📖 **Full API Reference**: `PHASE2_API_DOCUMENTATION.md`
- ✅ **Completion Report**: `PHASE2_COMPLETION_SUMMARY.md`
- ⚡ **Quick Start**: `QUICK_START.md`

---

## Technology Stack

| Component | Technology |
|-----------|------------|
| **Framework** | Spring Boot 3.5.4 |
| **Language** | Java 21 |
| **Database** | PostgreSQL 13+ |
| **Authentication** | JWT + Spring Security |
| **Real-Time** | WebSocket STOMP |
| **Build Tool** | Maven 3.8+ |
| **Testing** | JUnit 5, Mockito |
| **API Format** | REST/JSON |

---

## Roadmap - Phase 3

- [ ] LLM integration for incident summarization
- [ ] Video streaming via HLS/DASH
- [ ] Advanced analytics dashboard
- [ ] Mobile app support
- [ ] Audit logging & compliance
- [ ] Rate limiting & throttling
- [ ] Multi-language support
- [ ] API versioning
- [ ] GraphQL endpoint
- [ ] Kubernetes deployment templates

---

## Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "Add feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Create pull request

---

## License

All rights reserved - CAMARD AI Project

---

## Support

### Issues & Questions
1. Check documentation files
2. Review API documentation
3. Check test cases for examples
4. Review application logs

### Reporting Bugs
Include:
- Error message
- Steps to reproduce
- Expected vs actual behavior
- Application logs

---

## Team

**Project:** CAMARD AI - Smart Surveillance System  
**Phase:** 2 - Camera & Incident Management  
**Status:** ✅ Complete and Production Ready  
**Last Updated:** October 10, 2026  

---

## Acknowledgments

- Spring Boot & Spring Security teams
- PostgreSQL community
- WebSocket STOMP specification
- JWT industry standards

---

## Quick Links

- [Full API Documentation](PHASE2_API_DOCUMENTATION.md)
- [Completion Summary](PHASE2_COMPLETION_SUMMARY.md)
- [Quick Start Guide](QUICK_START.md)
- [Architecture Overview](#project-structure)

---

**Ready to deploy! 🚀**

For questions or issues, refer to the comprehensive documentation files included in this project.
