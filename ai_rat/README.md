# Camard AI - Smart AI Surveillance and Intelligent Incident Reporting System

A production-ready backend system for AI-powered surveillance and incident reporting built with Spring Boot 3.5.x and Java 21.

## 🚀 Technology Stack

### Backend
- **Java 21** - Latest LTS version
- **Spring Boot 3.5.4** - Framework
- **Spring Web** - REST APIs
- **Spring Data JPA** - Database operations
- **Spring Security** - Authentication & Authorization
- **JWT** - Token-based authentication
- **Lombok** - Boilerplate code reduction
- **Jakarta Validation** - Input validation

### Database
- **PostgreSQL** - Primary database

### API Documentation
- **Swagger/OpenAPI 3** - API documentation

## 📁 Project Structure

```
src/main/java/com/example/camard/AI/
├── config/                    # Configuration classes
│   └── SecurityConfig.java    # Spring Security configuration
├── controller/                # REST Controllers
│   ├── AuthController.java
│   ├── UserController.java
│   ├── CameraController.java
│   └── CameraLocationController.java
├── dto/                       # Data Transfer Objects
│   ├── AuthResponse.java
│   ├── LoginRequest.java
│   ├── RegisterRequest.java
│   ├── UserDTO.java
│   ├── CameraDTO.java
│   ├── CameraLocationDTO.java
│   ├── IncidentDTO.java
│   ├── NotificationDTO.java
│   ├── ReportDTO.java
│   └── AnalyticsDTO.java
├── entity/                    # JPA Entities
│   ├── User.java
│   ├── Camera.java
│   ├── CameraLocation.java
│   ├── Incident.java
│   ├── Notification.java
│   ├── Report.java
│   └── Analytics.java
├── enums/                     # Enumeration types
│   ├── Role.java
│   ├── CameraType.java
│   ├── CameraStatus.java
│   ├── IncidentType.java
│   ├── IncidentStatus.java
│   ├── RiskLevel.java
│   ├── UserStatus.java
│   ├── NotificationType.java
│   ├── NotificationStatus.java
│   └── ReportType.java
├── exception/                 # Custom exceptions
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── DuplicateEmailException.java
│   ├── UnauthorizedException.java
│   └── InvalidCredentialsException.java
├── mapper/                    # Entity-DTO mappers
│   ├── UserMapper.java
│   ├── CameraMapper.java
│   ├── CameraLocationMapper.java
│   ├── IncidentMapper.java
│   ├── NotificationMapper.java
│   ├── ReportMapper.java
│   └── AnalyticsMapper.java
├── repository/                # JPA Repositories
│   ├── UserRepository.java
│   ├── CameraRepository.java
│   ├── CameraLocationRepository.java
│   ├── IncidentRepository.java
│   ├── NotificationRepository.java
│   ├── ReportRepository.java
│   └── AnalyticsRepository.java
├── response/                  # Response wrappers
│   ├── ApiResponse.java
│   ├── ErrorResponse.java
│   └── PageResponse.java
├── security/                  # Security components
│   ├── JwtService.java
│   ├── JwtAuthenticationFilter.java
│   └── CustomUserDetailsService.java
└── service/                   # Business logic
    ├── AuthService.java
    ├── UserService.java
    ├── CameraService.java
    ├── CameraLocationService.java
    └── impl/                  # Service implementations
        ├── AuthServiceImpl.java
        ├── UserServiceImpl.java
        ├── CameraServiceImpl.java
        └── CameraLocationServiceImpl.java
```

## 🔐 User Roles & Permissions

### ADMIN
- Full system access
- Camera registration, update, and deletion
- User management
- All CRUD operations

### SECURITY
- View cameras and incidents
- Update incident status
- Monitor surveillance feeds

### HOD (Head of Department)
- View reports and analytics
- Department-specific data access

### PRINCIPAL
- View dashboard
- Access all reports
- System-wide overview

### STAFF
- Limited read access
- View notifications

## 🌐 REST API Endpoints

### Authentication APIs
```
POST   /api/auth/register     - Register new user
POST   /api/auth/login        - Login user
```

### User Management APIs
```
GET    /api/users             - Get all users (ADMIN)
GET    /api/users/{id}        - Get user by ID (ADMIN)
GET    /api/users/me          - Get current user profile
PUT    /api/users/{id}        - Update user (ADMIN)
DELETE /api/users/{id}        - Delete user (ADMIN)
PUT    /api/users/{id}/change-password - Change password
```

### Camera Management APIs
```
POST   /api/cameras           - Register camera (ADMIN)
GET    /api/cameras           - Get all cameras (ADMIN, SECURITY)
GET    /api/cameras/{id}      - Get camera by ID (ADMIN, SECURITY)
PUT    /api/cameras/{id}      - Update camera (ADMIN)
DELETE /api/cameras/{id}      - Delete camera (ADMIN)
GET    /api/cameras/status/{status} - Get cameras by status
GET    /api/cameras/building/{building} - Get cameras by building
GET    /api/cameras/department/{dept} - Get cameras by department
```

### Camera Location APIs
```
POST   /api/locations         - Create location (ADMIN)
GET    /api/locations         - Get all locations (ADMIN, SECURITY)
GET    /api/locations/{id}    - Get location by ID (ADMIN, SECURITY)
PUT    /api/locations/{id}    - Update location (ADMIN)
DELETE /api/locations/{id}    - Delete location (ADMIN)
GET    /api/locations/building/{building} - Get locations by building
```

## 🗄️ Database Schema

### Users Table
- id, fullName, email, password, phoneNumber
- role, status, createdAt, updatedAt

### Camera Locations Table
- id, building, floor, room, department
- latitude, longitude

### Cameras Table
- id, cameraName, cameraType, cameraUrl, deviceIndex
- organizationName, locationId, status, createdAt

### Incidents Table
- id, cameraId, incidentType, detectedObject
- riskScore, riskLevel, description
- incidentTime, imagePath, videoPath, status, createdAt

### Notifications Table
- id, incidentId, userId, notificationType
- message, sentTime, readTime, status

### Reports Table
- id, reportName, reportType, generatedBy
- generatedDate, startDate, endDate
- filePath, summary, createdAt

### Analytics Table
- id, totalIncidents, highRiskIncidents, mediumRiskIncidents
- lowRiskIncidents, criticalRiskIncidents
- cameraUtilization, activeCameras, inactiveCameras
- averageResponseTime, generatedDate, createdAt

## 🛠️ Setup Instructions

### Prerequisites
- Java 21 or higher
- Maven 3.8+
- PostgreSQL 14+
- IDE (IntelliJ IDEA / VS Code / Eclipse)

### Database Setup
1. Install PostgreSQL
2. Create a new database:
```sql
CREATE DATABASE camard_ai_db;
```

3. Update database credentials in `application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/camard_ai_db
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### Build and Run

#### Using Maven
```bash
# Navigate to project directory
cd camard-AI

# Clean and build
mvn clean install

# Run the application
mvn spring-boot:run
```

#### Using IDE
1. Import project as Maven project
2. Wait for dependencies to download
3. Run `CamardAiApplication.java`

### Application will start on:
```
http://localhost:8080
```

### Access Swagger UI:
```
http://localhost:8080/swagger-ui.html
```

## 🔑 JWT Configuration

JWT secret and expiration are configured in `application.properties`:
```properties
jwt.secret.key=your-base64-encoded-secret-key
jwt.expiration.time=86400000        # 24 hours
jwt.refresh.expiration.time=604800000  # 7 days
```

## 📝 API Authentication

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass@123",
  "phoneNumber": "+1234567890",
  "role": "ADMIN"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass@123"
}
```

### Use JWT Token
```bash
GET /api/users
Authorization: Bearer <your-jwt-token>
```

## ✅ Validation Rules

### User Registration
- Full name: 2-100 characters
- Email: Valid email format
- Password: Minimum 8 characters, must contain:
  - At least one digit
  - At least one lowercase letter
  - At least one uppercase letter
  - At least one special character (@#$%^&+=)
- Phone: 10-15 digits

### Camera Registration
- Camera name: Required, max 100 characters
- Camera type: Required (WEBCAM, IP_CAMERA, CCTV, MOBILE_CAMERA)
- Location ID: Required

## 🔒 Security Features

- **BCrypt Password Encoding**
- **JWT-based Authentication**
- **Role-based Access Control (RBAC)**
- **Method-level Security with @PreAuthorize**
- **CORS Configuration**
- **Stateless Session Management**
- **Global Exception Handling**

## 📊 Logging

Application uses SLF4J with Logback:
- DEBUG level for development
- INFO level for production
- SQL query logging enabled
- Hibernate statistics enabled

## 🧪 Testing with Postman

1. Import Swagger JSON into Postman
2. Create environment variables:
   - `baseUrl`: http://localhost:8080
   - `token`: (will be set after login)

3. Test Authentication flow:
   - Register → Login → Copy token → Use in other requests

## 📦 Dependencies

Key dependencies in `pom.xml`:
- Spring Boot Starter Web
- Spring Boot Starter Data JPA
- Spring Boot Starter Security
- Spring Boot Starter Validation
- PostgreSQL Driver
- Lombok
- JJWT (JWT library)
- SpringDoc OpenAPI (Swagger)

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in application.properties
server.port=8081
```

### Database Connection Failed
- Check PostgreSQL service is running
- Verify database credentials
- Ensure database `camard_ai_db` exists

### JWT Token Invalid
- Check token expiration
- Verify JWT secret key configuration
- Ensure Bearer prefix in Authorization header

## 📄 License

This project is created for educational purposes as a Final Year Project.

## 👨‍💻 Author

**Camard AI Development Team**

## 🙏 Acknowledgments

- Spring Boot Documentation
- PostgreSQL Community
- JWT.io
- OpenAPI Initiative

---

**Note:** This is a backend-only implementation. Frontend integration and AI model integration are separate components.

For production deployment:
1. Change JWT secret key
2. Use environment variables for sensitive data
3. Enable HTTPS
4. Configure proper CORS origins
5. Set up database backup strategy
6. Implement rate limiting
7. Add comprehensive logging and monitoring
