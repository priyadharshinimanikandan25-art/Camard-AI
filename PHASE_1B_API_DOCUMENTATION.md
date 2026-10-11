# Phase 1B: Authentication & RBAC - API Documentation

## Base URL
```
http://localhost:8080/api
```

## Authentication
All endpoints except `/auth/*` require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Public Endpoints (No Authentication Required)

### 1. User Registration

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass@123",
  "confirmPassword": "SecurePass@123",
  "phoneNumber": "9876543210",
  "organizationName": "Acme Corp",
  "department": "Security"
}
```

**Validation Rules:**
- `fullName`: 2-100 characters, required
- `email`: Valid email format, unique, required
- `password`: Min 8 chars, uppercase, lowercase, digit, special char, required
- `confirmPassword`: Must match password, required
- `phoneNumber`: Exactly 10 digits, required
- `organizationName`: 2-255 characters, required
- `department`: Max 100 characters, optional

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": 1,
    "fullName": "John Doe",
    "email": "john@example.com",
    "phoneNumber": "9876543210",
    "organizationName": "Acme Corp",
    "role": "VIEWER",
    "message": "Registration successful! You can now login to continue."
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "REGISTRATION_ERROR",
  "message": "Email already registered",
  "status": 400
}
```

---

### 2. User Login

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass@123"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJqb2huQGV4YW1wbGUuY29tIiwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjE2MDAwODY0MDB9.signature",
    "tokenType": "Bearer",
    "userId": 1,
    "email": "john@example.com",
    "fullName": "John Doe",
    "role": "VIEWER",
    "organizationId": 1,
    "organizationName": "Acme Corp",
    "phoneNumber": "9876543210",
    "department": "Security"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "INVALID_CREDENTIALS",
  "message": "Invalid email or password",
  "status": 401
}
```

---

### 3. Health Check

**Endpoint:** `GET /api/test`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Backend is running",
  "status": 200
}
```

---

## Protected Endpoints (Authentication Required)

All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

### 4. Get Current User Information

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzUxMiJ9...
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User details retrieved",
  "data": {
    "userId": 1,
    "email": "john@example.com",
    "fullName": "John Doe",
    "role": "VIEWER",
    "organizationId": 1,
    "organizationName": "Acme Corp",
    "phoneNumber": "9876543210",
    "department": "Security"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "UNAUTHORIZED",
  "message": "User not authenticated",
  "status": 401
}
```

---

## Response Format

All API responses follow this generic format:

```json
{
  "success": true/false,
  "message": "Description of response",
  "data": {...},          // Present on success
  "error": "ERROR_CODE",  // Present on error
  "status": 200,          // HTTP status code
  "timestamp": "2026-10-10T10:30:00"
}
```

---

## HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Successful request |
| 201 | Created | User successfully registered |
| 400 | Bad Request | Invalid input validation |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Unexpected error |

---

## Error Codes

| Error Code | HTTP Status | Description |
|-----------|------------|-------------|
| `REGISTRATION_ERROR` | 400 | Registration validation failed |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password |
| `UNAUTHORIZED` | 401 | Missing or invalid JWT token |
| `FORBIDDEN` | 403 | Insufficient role/permissions |
| `SERVER_ERROR` | 500 | Unexpected server error |

---

## Role Hierarchy

```
SUPER_ADMIN (Highest)
    ↓
ADMIN
    ↓
SECURITY_OFFICER
    ↓
MANAGER
    ↓
OPERATOR
    ↓
VIEWER (Lowest - Default for registration)
```

---

## Authentication Flow

### Step 1: Register User
```
POST /api/auth/register
→ User created with VIEWER role
→ Organization created/assigned
```

### Step 2: Login
```
POST /api/auth/login
→ Credentials validated
→ JWT token generated (24 hours expiration)
→ User info returned
```

### Step 3: Access Protected Endpoint
```
GET /api/auth/me
Header: Authorization: Bearer <token>
→ Token validated
→ User info returned
```

### Step 4: Token Expiration
```
After 24 hours, token expires
→ Request returns 401 Unauthorized
→ User must login again to get new token
```

---

## JWT Token Details

**Token Format:** `header.payload.signature`

**Algorithm:** HS512 (HMAC with SHA-512)

**Claims:**
```json
{
  "sub": "user@example.com",  // Subject (email)
  "iat": 1600000000,          // Issued at (timestamp)
  "exp": 1600086400           // Expiration (timestamp)
}
```

**Expiration:** 86400000 milliseconds (24 hours)

---

## Example Usage with cURL

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass@123",
    "confirmPassword": "SecurePass@123",
    "phoneNumber": "9876543210",
    "organizationName": "Acme Corp"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass@123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer eyJhbGc..."
```

---

## Example Usage with Axios (JavaScript)

```javascript
// Register
const registerResponse = await axios.post(
  'http://localhost:8080/api/auth/register',
  {
    fullName: 'John Doe',
    email: 'john@example.com',
    password: 'SecurePass@123',
    confirmPassword: 'SecurePass@123',
    phoneNumber: '9876543210',
    organizationName: 'Acme Corp'
  }
);

// Login
const loginResponse = await axios.post(
  'http://localhost:8080/api/auth/login',
  {
    email: 'john@example.com',
    password: 'SecurePass@123'
  }
);

const token = loginResponse.data.data.token;

// Use token in subsequent requests
const headers = {
  'Authorization': `Bearer ${token}`
};

const userResponse = await axios.get(
  'http://localhost:8080/api/auth/me',
  { headers }
);
```

---

## Security Considerations

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one digit (0-9)
- At least one special character (@$!%*?&)

**Example Valid Passwords:**
- `SecurePass@123`
- `MyP@ssw0rd!`
- `Test$123Pass`

**Invalid Passwords:**
- `password123` - No uppercase or special char
- `PASSWORD` - No digits or special char
- `Pass@1` - Too short

### Token Security
- Never store tokens in localStorage for sensitive data
- Use sessionStorage for web apps
- Include `Secure` flag in production (HTTPS only)
- Include `HttpOnly` flag to prevent JavaScript access
- Set `SameSite` cookie policy

### CORS Configuration
**Allowed Origins:**
- `http://localhost:3000`
- `http://localhost:5173`

**Allowed Methods:**
- GET, POST, PUT, DELETE, PATCH, OPTIONS

**Allowed Headers:**
- Content-Type
- Authorization
- All standard headers

---

## Testing Checklist

- [ ] Register new user
- [ ] Confirm user created with VIEWER role
- [ ] Login with valid credentials
- [ ] Verify JWT token received
- [ ] Access protected endpoint with token
- [ ] Confirm 401 error without token
- [ ] Confirm 401 error with invalid token
- [ ] Test password validation rules
- [ ] Test duplicate email rejection
- [ ] Test invalid email format
- [ ] Test role inheritance

---

## Common Issues & Solutions

### Issue: "Passwords do not match"
**Solution:** Ensure `password` and `confirmPassword` fields are identical

### Issue: 401 Unauthorized on protected endpoint
**Solution:** Check JWT token is included and hasn't expired (24 hour limit)

### Issue: "Email already registered"
**Solution:** Use different email address or login with existing email

### Issue: "Invalid email or password"
**Solution:** Verify correct email/password combination

### Issue: CORS error accessing from frontend
**Solution:** Ensure frontend is on localhost:3000 or localhost:5173

---

## Environment Variables Required

```
DATABASE_URL=jdbc:postgresql://localhost:5432/ai_surveillance_db
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_password
JWT_SECRET_KEY=your_secret_key_here
JWT_EXPIRATION_TIME=86400000
```

---

## Related Documentation

- [PHASE_1B_COMPLETION_REPORT.md](./PHASE_1B_COMPLETION_REPORT.md) - Complete implementation details
- [NEXT_STEPS.md](./NEXT_STEPS.md) - Phase 2 roadmap
- [.env.example](./.env.example) - Configuration template

---

**Documentation Version:** 1.0  
**Last Updated:** October 10, 2026  
**Status:** ✅ COMPLETE
