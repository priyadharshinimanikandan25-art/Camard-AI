-- CAMARD AI - Create Test Users with Role-Based Access Control
-- Execute this script in PostgreSQL to create test accounts

-- Table: users (if not exists)
-- Columns: id, username, email, password, role, created_at, updated_at, is_active

-- Delete existing test users if any
DELETE FROM users WHERE email IN (
    'admin@camardai.com',
    'manager@camardai.com', 
    'operator@camardai.com',
    'viewer@camardai.com'
);

-- ==================================================================================
-- ROLE 1: ADMIN USER
-- Permissions: Full Access - All operations allowed
-- ==================================================================================
INSERT INTO users (username, email, password, role, created_at, updated_at, is_active)
VALUES (
    'admin_user',
    'admin@camardai.com',
    'Admin@123456',  -- Note: Should be hashed in production
    'ADMIN',
    NOW(),
    NOW(),
    true
);

-- ==================================================================================
-- ROLE 2: MANAGER USER  
-- Permissions: Camera & Incident Management, Reports, Analytics
-- ==================================================================================
INSERT INTO users (username, email, password, role, created_at, updated_at, is_active)
VALUES (
    'manager_user',
    'manager@camardai.com',
    'Manager@123456',  -- Note: Should be hashed in production
    'MANAGER',
    NOW(),
    NOW(),
    true
);

-- ==================================================================================
-- ROLE 3: OPERATOR USER
-- Permissions: View Incidents, Acknowledge Incidents, View Analytics
-- ==================================================================================
INSERT INTO users (username, email, password, role, created_at, updated_at, is_active)
VALUES (
    'operator_user',
    'operator@camardai.com',
    'Operator@123456',  -- Note: Should be hashed in production
    'OPERATOR',
    NOW(),
    NOW(),
    true
);

-- ==================================================================================
-- ROLE 4: USER (Read-Only Viewer)
-- Permissions: View Only Access - Limited read access
-- ==================================================================================
INSERT INTO users (username, email, password, role, created_at, updated_at, is_active)
VALUES (
    'viewer_user',
    'viewer@camardai.com',
    'Viewer@123456',  -- Note: Should be hashed in production
    'USER',
    NOW(),
    NOW(),
    true
);

-- ==================================================================================
-- VERIFY USERS CREATED
-- ==================================================================================
SELECT 
    id,
    username,
    email,
    role,
    is_active,
    created_at
FROM users
WHERE email IN (
    'admin@camardai.com',
    'manager@camardai.com',
    'operator@camardai.com',
    'viewer@camardai.com'
)
ORDER BY created_at DESC;

-- ==================================================================================
-- ROLE-BASED ACCESS CONTROL SUMMARY
-- ==================================================================================

/*

ROLE HIERARCHY & PERMISSIONS:

1. ADMIN (admin@camardai.com / Admin@123456)
   - Full system access
   - Create/Update/Delete cameras
   - View all incidents
   - Acknowledge incidents
   - Create and manage users
   - Configure system settings
   - Generate reports
   - View analytics
   - API: All endpoints

2. MANAGER (manager@camardai.com / Manager@123456)
   - Camera management (CRUD)
   - View all incidents
   - Acknowledge incidents
   - Generate reports
   - View analytics
   - Cannot: Create users, system settings
   - API: /api/cameras/*, /api/incidents/*, /api/reports/*, /api/analytics/*

3. OPERATOR (operator@camardai.com / Operator@123456)
   - View incidents (own cameras)
   - Acknowledge incidents
   - View analytics (own cameras)
   - Cannot: Create/edit cameras, user management
   - API: /api/incidents/*, /api/analytics/

4. USER (viewer@camardai.com / Viewer@123456)
   - Read-only access
   - View incidents (own cameras only)
   - View analytics (limited)
   - Cannot: Modify anything
   - API: /api/incidents/ (GET), /api/analytics/ (GET)

ENDPOINT ACCESS MATRIX:

Endpoint                           | ADMIN | MANAGER | OPERATOR | USER
-----------------------------------|-------|---------|----------|------
POST /api/auth/login              | ✓     | ✓       | ✓        | ✓
POST /api/auth/register           | ✓     | ✗       | ✗        | ✗
POST /api/auth/logout             | ✓     | ✓       | ✓        | ✓
GET  /api/users                   | ✓     | ✗       | ✗        | ✗
POST /api/users                   | ✓     | ✗       | ✗        | ✗
PUT  /api/users/{id}              | ✓     | ✗       | ✗        | ✗
DELETE /api/users/{id}            | ✓     | ✗       | ✗        | ✗
GET  /api/cameras                 | ✓     | ✓       | ✓        | ✓
POST /api/cameras                 | ✓     | ✓       | ✗        | ✗
PUT  /api/cameras/{id}            | ✓     | ✓       | ✗        | ✗
DELETE /api/cameras/{id}          | ✓     | ✓       | ✗        | ✗
GET  /api/incidents               | ✓     | ✓       | ✓        | ✓
POST /api/incidents               | ✓     | ✓       | ✓        | ✗
PUT  /api/incidents/{id}          | ✓     | ✓       | ✓        | ✗
GET  /api/reports                 | ✓     | ✓       | ✗        | ✗
POST /api/reports                 | ✓     | ✓       | ✗        | ✗
GET  /api/analytics               | ✓     | ✓       | ✓        | ✓
GET  /api/notifications           | ✓     | ✓       | ✓        | ✓

*/

-- ==================================================================================
-- NOTES FOR PRODUCTION
-- ==================================================================================

/*

1. PASSWORD HASHING:
   - In production, passwords MUST be hashed using BCrypt or similar
   - Update the Spring Security configuration to use PasswordEncoder
   - Example: SELECT id FROM users WHERE email = 'admin@camardai.com';
             UPDATE users SET password = '$2a$12$...' WHERE id = 1;

2. JWT TOKEN MANAGEMENT:
   - Token expiry: 1 hour (configurable)
   - Refresh token: 7 days
   - Secret key: Should be in environment variables
   - Algorithm: HS256

3. CORS CONFIGURATION:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:8080
   - Configure allowed origins in SecurityConfig.java

4. HTTPS/TLS:
   - Enable HTTPS in production
   - Use SSL certificates
   - Configure in application-prod.properties

5. AUDIT LOGGING:
   - Log all user activities
   - Track role-based access
   - Monitor failed login attempts

6. SESSION MANAGEMENT:
   - Configure session timeout
   - Implement logout functionality
   - Clear tokens on logout

*/
