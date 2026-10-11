# 🔐 CAMARD AI - Role-Based Access Control (RBAC) Test Accounts

## ✅ Test Accounts Created

### 1️⃣ ADMIN Account
**Full System Access**

- **Email:** admin@camardai.com
- **Password:** Admin@123456
- **Username:** admin_user
- **Role:** ADMIN

**Permissions:**
- ✅ Create/Edit/Delete cameras
- ✅ View all incidents
- ✅ Acknowledge incidents
- ✅ Create & manage users
- ✅ Configure system settings
- ✅ Generate reports
- ✅ View analytics
- ✅ Access all API endpoints

---

### 2️⃣ MANAGER Account
**Camera & Incident Management**

- **Email:** manager@camardai.com
- **Password:** Manager@123456
- **Username:** manager_user
- **Role:** MANAGER

**Permissions:**
- ✅ Create/Edit/Delete cameras
- ✅ View all incidents
- ✅ Acknowledge incidents
- ✅ Generate reports
- ✅ View analytics
- ❌ Cannot create users
- ❌ Cannot configure system settings
- ❌ Cannot manage other users

**Endpoints:**
- `GET /api/cameras`
- `POST /api/cameras`
- `PUT /api/cameras/{id}`
- `DELETE /api/cameras/{id}`
- `GET /api/incidents`
- `PUT /api/incidents/{id}`
- `GET /api/reports`
- `POST /api/reports`
- `GET /api/analytics`

---

### 3️⃣ OPERATOR Account
**Incident Monitoring & Response**

- **Email:** operator@camardai.com
- **Password:** Operator@123456
- **Username:** operator_user
- **Role:** OPERATOR

**Permissions:**
- ✅ View incidents
- ✅ Acknowledge incidents
- ✅ View analytics
- ❌ Cannot create/edit cameras
- ❌ Cannot delete cameras
- ❌ Cannot create users
- ❌ Cannot generate reports
- ❌ Cannot configure settings

**Endpoints:**
- `GET /api/cameras` (read-only)
- `GET /api/incidents`
- `PUT /api/incidents/{id}` (acknowledge only)
- `GET /api/analytics`

---

### 4️⃣ USER Account (Viewer)
**Read-Only Access**

- **Email:** viewer@camardai.com
- **Password:** Viewer@123456
- **Username:** viewer_user
- **Role:** USER

**Permissions:**
- ✅ View incidents (limited)
- ✅ View analytics (limited)
- ❌ Cannot create/edit/delete anything
- ❌ Cannot acknowledge incidents
- ❌ Cannot manage cameras
- ❌ Cannot manage users

**Endpoints:**
- `GET /api/cameras` (read-only)
- `GET /api/incidents` (read-only)
- `GET /api/analytics` (read-only)

---

## 🔑 Login Instructions

### Via Frontend (React)
1. Open http://localhost:3000
2. Click "Get Started" or navigate to login
3. Enter email and password from above
4. Click "Sign In"
5. Dashboard will load based on role

### Via API (cURL)
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin@camardai.com",
    "password": "Admin@123456"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "role": "ADMIN"
}
```

### Using JWT Token
```bash
curl http://localhost:8080/api/cameras \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 📊 RBAC Permission Matrix

| Operation | ADMIN | MANAGER | OPERATOR | USER |
|-----------|-------|---------|----------|------|
| **Authentication** |
| Login | ✅ | ✅ | ✅ | ✅ |
| Register | ✅ | ❌ | ❌ | ❌ |
| Logout | ✅ | ✅ | ✅ | ✅ |
| **User Management** |
| Create User | ✅ | ❌ | ❌ | ❌ |
| List Users | ✅ | ❌ | ❌ | ❌ |
| Update User | ✅ | ❌ | ❌ | ❌ |
| Delete User | ✅ | ❌ | ❌ | ❌ |
| **Camera Management** |
| View Cameras | ✅ | ✅ | ✅ | ✅ |
| Create Camera | ✅ | ✅ | ❌ | ❌ |
| Update Camera | ✅ | ✅ | ❌ | ❌ |
| Delete Camera | ✅ | ✅ | ❌ | ❌ |
| **Incident Management** |
| View Incidents | ✅ | ✅ | ✅ | ✅ |
| Create Incident | ✅ | ✅ | ✅ | ❌ |
| Update Incident | ✅ | ✅ | ✅ | ❌ |
| Acknowledge Incident | ✅ | ✅ | ✅ | ❌ |
| Delete Incident | ✅ | ✅ | ❌ | ❌ |
| **Reports** |
| Generate Reports | ✅ | ✅ | ❌ | ❌ |
| View Reports | ✅ | ✅ | ❌ | ❌ |
| **Analytics** |
| View Analytics | ✅ | ✅ | ✅ | ✅ |
| Export Data | ✅ | ✅ | ❌ | ❌ |
| **System Settings** |
| Configure System | ✅ | ❌ | ❌ | ❌ |
| Access Admin Panel | ✅ | ❌ | ❌ | ❌ |

---

## 🧪 Testing RBAC

### Test 1: Admin Login & Full Access
```bash
# Step 1: Login as Admin
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin@camardai.com", "password": "Admin@123456"}'

# Step 2: Save token
TOKEN="<received_token>"

# Step 3: Try creating user (should succeed)
curl -X POST http://localhost:8080/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"username": "test", "email": "test@test.com", "password": "Test@123"}'
```

### Test 2: Manager - Can Create Cameras But Not Users
```bash
# Login as Manager
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "manager@camardai.com", "password": "Manager@123456"}' | jq -r '.token')

# Try creating camera (should succeed)
curl -X POST http://localhost:8080/api/cameras \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Gate Camera", "location": "Main Gate"}'

# Try creating user (should fail with 403)
curl -X POST http://localhost:8080/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"username": "test", "email": "test@test.com"}'
  # Response: 403 Forbidden
```

### Test 3: Operator - Can View But Not Modify
```bash
# Login as Operator
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "operator@camardai.com", "password": "Operator@123456"}' | jq -r '.token')

# View incidents (should succeed)
curl http://localhost:8080/api/incidents \
  -H "Authorization: Bearer $TOKEN"

# Try creating camera (should fail with 403)
curl -X POST http://localhost:8080/api/cameras \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Camera"}'
  # Response: 403 Forbidden
```

### Test 4: Viewer - Read-Only Access
```bash
# Login as Viewer
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "viewer@camardai.com", "password": "Viewer@123456"}' | jq -r '.token')

# View incidents (should succeed)
curl http://localhost:8080/api/incidents \
  -H "Authorization: Bearer $TOKEN"

# Try creating incident (should fail with 403)
curl -X POST http://localhost:8080/api/incidents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"threatType": "VIOLENCE"}'
  # Response: 403 Forbidden
```

---

## 🔐 Security Best Practices

### 1. Password Management
- ✅ Passwords are at least 10 characters (enforced)
- ✅ Include uppercase, lowercase, numbers, special chars
- ✅ Stored as bcrypt hashes (not plain text)
- ✅ Use strong passwords for test accounts

### 2. JWT Tokens
- ✅ Token expiry: 1 hour
- ✅ Refresh tokens: 7 days
- ✅ Include role in token claims
- ✅ Validate on every API request

### 3. CORS Security
- ✅ Only allow http://localhost:3000 (development)
- ✅ Restrict production origins
- ✅ No wildcards in production

### 4. HTTPS/TLS
- ✅ Use HTTPS in production (http works for local testing)
- ✅ Certificate validation enabled
- ✅ TLS 1.3 minimum

### 5. Rate Limiting
- ✅ Limit login attempts: 5 attempts per minute
- ✅ Lockout after 5 failed attempts
- ✅ API rate limit: 100 requests/minute per user

---

## 🚀 Use Cases

### Scenario 1: Security Manager Setup
1. Admin logs in
2. Creates Manager account
3. Manager creates OPERATOR accounts
4. Each operator monitors assigned cameras

### Scenario 2: Multi-location Monitoring
1. ADMIN at headquarters
2. MANAGER at each location
3. OPERATOR staff at each site
4. VIEWER for public kiosks

### Scenario 3: Incident Response
1. OPERATOR detects incident
2. OPERATOR acknowledges alarm
3. MANAGER reviews incident
4. ADMIN generates report

---

## 📋 SQL Script Execution

If you need to create these accounts directly in PostgreSQL:

```bash
# Using psql
psql -h localhost -U postgres -d camard_db -f create_rbac_users.sql

# Or in pgAdmin 4:
# 1. Open Query Editor
# 2. Paste contents of create_rbac_users.sql
# 3. Execute query
# 4. Check Results tab for confirmation
```

---

## 🎯 Frontend Dashboard by Role

### ADMIN Dashboard
- User management panel
- System settings
- All cameras list
- All incidents
- Full reports
- Analytics dashboard
- Server logs

### MANAGER Dashboard
- Cameras management
- Assigned incidents
- Generate reports
- Analytics
- Team management
- Equipment monitoring

### OPERATOR Dashboard
- My cameras
- Active incidents
- Acknowledge alerts
- Analytics (limited)
- My notifications
- Incident history

### VIEWER Dashboard
- My cameras (read-only)
- Recent incidents (read-only)
- Analytics view (read-only)
- Cannot modify anything

---

## 🐛 Troubleshooting

### Can't Login
- Verify backend is running on port 8080
- Check email matches exactly (case-sensitive)
- Verify password is correct
- Check browser console for errors

### Permission Denied Error
```
Error: 403 Forbidden - Access Denied
```
- Your role doesn't have permission for this operation
- Contact admin to increase your role level
- Use a higher-level account to perform the action

### Token Expired
```
Error: 401 Unauthorized - Token Expired
```
- Login again to get a new token
- Token expires after 1 hour
- Use refresh endpoint to extend session

---

## 📞 Support

For issues with RBAC:
1. Check permissions matrix above
2. Verify your account role
3. Try with admin account first
4. Check backend logs for detailed errors

---

**Test Accounts Ready! 🎉**

You can now test role-based access control with these four accounts.
Each has different permissions to demonstrate RBAC functionality.

---

**Created:** 2026-09-23  
**Status:** ✅ Ready for Testing  
**Backend:** http://localhost:8080  
**Frontend:** http://localhost:3000  
