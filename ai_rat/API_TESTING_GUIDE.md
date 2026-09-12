# API Testing Guide - Camard AI

## 🚀 Quick Start Testing

### Step 1: Start the Application
```bash
cd camard-AI
mvn spring-boot:run
```

### Step 2: Access Swagger UI
Open browser: `http://localhost:8080/swagger-ui.html`

---

## 📋 Postman Test Collection

### 1️⃣ Authentication Flow

#### Register Admin User
```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "fullName": "Admin User",
  "email": "admin@camardai.com",
  "password": "Admin@123",
  "phoneNumber": "+1234567890",
  "role": "ADMIN"
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "userId": 1,
    "email": "admin@camardai.com",
    "fullName": "Admin User",
    "role": "ADMIN",
    "message": "Registration successful"
  },
  "timestamp": "2026-08-04T10:30:00"
}
```

#### Login
```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "admin@camardai.com",
  "password": "Admin@123"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "userId": 1,
    "email": "admin@camardai.com",
    "fullName": "Admin User",
    "role": "ADMIN"
  },
  "timestamp": "2026-08-04T10:31:00"
}
```

💡 **Copy the token and use it in subsequent requests!**

---

### 2️⃣ User Management Tests

#### Get Current User Profile
```http
GET http://localhost:8080/api/users/me
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Get All Users (Admin Only)
```http
GET http://localhost:8080/api/users
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Register Security Personnel
```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "fullName": "Security Officer",
  "email": "security@camardai.com",
  "password": "Secure@123",
  "phoneNumber": "+1234567891",
  "role": "SECURITY"
}
```

#### Update User
```http
PUT http://localhost:8080/api/users/2
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json

{
  "fullName": "Senior Security Officer",
  "phoneNumber": "+1234567899",
  "status": "ACTIVE"
}
```

#### Change Password
```http
PUT http://localhost:8080/api/users/1/change-password
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json

{
  "currentPassword": "Admin@123",
  "newPassword": "NewAdmin@456",
  "confirmPassword": "NewAdmin@456"
}
```

---

### 3️⃣ Camera Location Tests

#### Create Camera Location
```http
POST http://localhost:8080/api/locations
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json

{
  "building": "Main Building",
  "floor": "Ground Floor",
  "room": "Entrance Hall",
  "department": "Security",
  "latitude": 28.6139,
  "longitude": 77.2090
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Location created successfully",
  "data": {
    "id": 1,
    "building": "Main Building",
    "floor": "Ground Floor",
    "room": "Entrance Hall",
    "department": "Security",
    "latitude": 28.6139,
    "longitude": 77.2090
  },
  "timestamp": "2026-08-04T10:35:00"
}
```

#### Get All Locations
```http
GET http://localhost:8080/api/locations
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Get Locations by Building
```http
GET http://localhost:8080/api/locations/building/Main Building
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Update Location
```http
PUT http://localhost:8080/api/locations/1
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json

{
  "building": "Main Building",
  "floor": "First Floor",
  "room": "Corridor A",
  "department": "Security"
}
```

---

### 4️⃣ Camera Management Tests

#### Register Camera
```http
POST http://localhost:8080/api/cameras
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json

{
  "cameraName": "Main Entrance Camera 1",
  "cameraType": "IP_CAMERA",
  "cameraUrl": "rtsp://192.168.1.100:554/stream",
  "organizationName": "Camard AI University",
  "locationId": 1,
  "status": "ACTIVE"
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Camera registered successfully",
  "data": {
    "id": 1,
    "cameraName": "Main Entrance Camera 1",
    "cameraType": "IP_CAMERA",
    "cameraUrl": "rtsp://192.168.1.100:554/stream",
    "organizationName": "Camard AI University",
    "locationId": 1,
    "location": {
      "id": 1,
      "building": "Main Building",
      "floor": "Ground Floor",
      "room": "Entrance Hall",
      "department": "Security"
    },
    "status": "ACTIVE",
    "createdAt": "2026-08-04T10:40:00"
  },
  "timestamp": "2026-08-04T10:40:00"
}
```

#### Get All Cameras
```http
GET http://localhost:8080/api/cameras
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Get Camera by ID
```http
GET http://localhost:8080/api/cameras/1
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Get Cameras by Status
```http
GET http://localhost:8080/api/cameras/status/ACTIVE
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Get Cameras by Building
```http
GET http://localhost:8080/api/cameras/building/Main Building
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Get Cameras by Department
```http
GET http://localhost:8080/api/cameras/department/Security
Authorization: Bearer <YOUR_JWT_TOKEN>
```

#### Update Camera
```http
PUT http://localhost:8080/api/cameras/1
Authorization: Bearer <YOUR_JWT_TOKEN>
Content-Type: application/json

{
  "cameraName": "Main Entrance Camera 1 - Updated",
  "cameraType": "IP_CAMERA",
  "status": "MAINTENANCE"
}
```

#### Delete Camera
```http
DELETE http://localhost:8080/api/cameras/1
Authorization: Bearer <YOUR_JWT_TOKEN>
```

---

## 🧪 Test Scenarios

### Scenario 1: Complete Registration and Camera Setup Flow

1. Register Admin user
2. Login as Admin
3. Create a Camera Location
4. Register a Camera at that location
5. View all cameras
6. Update camera status

### Scenario 2: Multi-Role Testing

1. Register Admin, Security, HOD users
2. Login as each role
3. Test access to different endpoints
4. Verify authorization (403 for unauthorized access)

### Scenario 3: Error Handling

#### Test Duplicate Email
```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "fullName": "Test User",
  "email": "admin@camardai.com",  // Existing email
  "password": "Test@123",
  "role": "STAFF"
}
```

**Expected Response (409 Conflict):**
```json
{
  "success": false,
  "message": "User with email 'admin@camardai.com' already exists",
  "status": 409,
  "timestamp": "2026-08-04T10:45:00"
}
```

#### Test Invalid Credentials
```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "admin@camardai.com",
  "password": "WrongPassword"
}
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid email or password",
  "status": 401,
  "timestamp": "2026-08-04T10:46:00"
}
```

#### Test Validation Errors
```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "fullName": "A",  // Too short
  "email": "invalid-email",  // Invalid format
  "password": "weak",  // Too weak
  "role": "ADMIN"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Validation failed",
  "status": 400,
  "fieldErrors": {
    "fullName": "Full name must be between 2 and 100 characters",
    "email": "Email must be valid",
    "password": "Password must be between 8 and 100 characters"
  },
  "timestamp": "2026-08-04T10:47:00"
}
```

#### Test Unauthorized Access
```http
GET http://localhost:8080/api/users
Authorization: Bearer invalid_token
```

**Expected Response (401 Unauthorized)**

#### Test Forbidden Access (Wrong Role)
```http
# Login as SECURITY user first
# Then try to delete a camera (ADMIN only)
DELETE http://localhost:8080/api/cameras/1
Authorization: Bearer <SECURITY_USER_TOKEN>
```

**Expected Response (403 Forbidden):**
```json
{
  "success": false,
  "message": "Access denied. You are not authorized to perform this action.",
  "status": 403,
  "timestamp": "2026-08-04T10:48:00"
}
```

---

## 🔍 Testing Checklist

### Authentication ✅
- [ ] Register with valid data
- [ ] Register with duplicate email
- [ ] Register with invalid password
- [ ] Login with correct credentials
- [ ] Login with wrong password
- [ ] Use JWT token for protected endpoints

### User Management ✅
- [ ] Get all users (Admin)
- [ ] Get user by ID
- [ ] Get current user profile
- [ ] Update user information
- [ ] Change password
- [ ] Delete user

### Camera Location ✅
- [ ] Create location
- [ ] Get all locations
- [ ] Get location by ID
- [ ] Get locations by building
- [ ] Update location
- [ ] Delete location

### Camera Management ✅
- [ ] Register camera
- [ ] Get all cameras
- [ ] Get camera by ID
- [ ] Get cameras by status
- [ ] Get cameras by building
- [ ] Get cameras by department
- [ ] Update camera
- [ ] Delete camera

### Authorization ✅
- [ ] Test ADMIN role access
- [ ] Test SECURITY role access
- [ ] Test HOD role access
- [ ] Test PRINCIPAL role access
- [ ] Test STAFF role access
- [ ] Verify forbidden access (403)

### Error Handling ✅
- [ ] Invalid input validation
- [ ] Resource not found (404)
- [ ] Duplicate resource (409)
- [ ] Unauthorized access (401)
- [ ] Forbidden access (403)

---

## 📊 Expected HTTP Status Codes

| Status Code | Meaning | Example |
|-------------|---------|---------|
| 200 OK | Success | GET, PUT requests |
| 201 Created | Resource created | POST requests |
| 400 Bad Request | Validation error | Invalid input data |
| 401 Unauthorized | Authentication failed | Missing/invalid token |
| 403 Forbidden | Access denied | Wrong role |
| 404 Not Found | Resource not found | Invalid ID |
| 409 Conflict | Duplicate resource | Existing email |
| 500 Internal Error | Server error | Unexpected error |

---

## 💡 Tips for Testing

1. **Use Postman Collections**: Create a collection with all requests
2. **Set Environment Variables**: Store baseUrl and token
3. **Use Pre-request Scripts**: Auto-refresh token if needed
4. **Check Response Times**: Should be < 500ms for most operations
5. **Test Edge Cases**: Empty strings, null values, very long strings
6. **Test Concurrency**: Multiple simultaneous requests
7. **Monitor Logs**: Check application logs for errors

---

## 🎯 Performance Benchmarks

**Target Response Times:**
- Authentication: < 200ms
- Simple GET requests: < 100ms
- POST/PUT requests: < 300ms
- Complex queries: < 500ms

---

## ✅ All Tests Passed!

When all tests pass, your backend is ready for:
- ✅ Frontend integration
- ✅ AI model integration
- ✅ Production deployment
- ✅ Load testing
- ✅ Security audit

**Happy Testing! 🚀**
