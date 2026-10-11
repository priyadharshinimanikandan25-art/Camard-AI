# CAMARD AI - Real Email Authentication Setup

## 🎯 Goal
Enable real email registration and login for CAMARD AI users with email verification.

---

## 📋 Current System

**Authentication Type:** In-Memory (Database storage on backend)

**Current Users (Pre-loaded):**
- **Admin Account**
  - Email: `admin@camardai.com`
  - Password: `Admin@123`
  - Role: ADMIN

- **Priya's Account**
  - Email: `priyadharshinimanikandan25@gmail.com`
  - Password: `Priy@123`
  - Role: MANAGER

---

## ✅ How It Works Now

### 1. **Login Flow**
```
1. User enters email & password on frontend
2. POST /api/auth/login sent to backend
3. Backend checks email in USERS map
4. Validates password
5. Returns JWT token if successful
6. Frontend stores token in localStorage
7. User redirected to dashboard
```

### 2. **Registration Flow**
```
1. User fills signup form on frontend
2. POST /api/auth/register sent to backend
3. Backend validates email format
4. Backend checks if email already exists
5. Creates new user entry in USERS map
6. Returns confirmation
7. User redirected to login page
```

---

## 🔐 To Use Real Email Authentication

### Option A: Use Existing Test Accounts (Recommended for Testing)

**Account 1 - Admin:**
```
Email: admin@camardai.com
Password: Admin@123
```

**Account 2 - Manager:**
```
Email: priyadharshinimanikandan25@gmail.com
Password: Priy@123
```

### Option B: Create Your Own Account

**Go to Signup Page:**
1. Open http://localhost:3000
2. Click "Create Account"
3. Fill form with:
   - Full Name: Your Name
   - Email: your-email@domain.com
   - Phone: Your Phone
   - Organization: Your Org
   - Department: Your Dept
   - Password: Strong password
4. Click "Sign Up"
5. Login with your new credentials

---

## 📧 Email Verification (Optional Enhancement)

To add email verification, we need to:

1. **Setup Email Service (Gmail SMTP)**
   - Add mail dependency to pom.xml
   - Configure application.properties with Gmail SMTP
   - Create EmailService component

2. **Modify Registration Flow**
   - Generate verification token
   - Send verification email to user
   - User clicks email link to verify
   - Activate account after verification

3. **Code Changes Required**
   - Update registration controller
   - Add email sending logic
   - Add verification token storage
   - Add verification endpoint

---

## 🚀 Implementation Steps

### Step 1: Add Email Dependency

**File:** `ai_rat/pom.xml`

Add this dependency:
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-mail</artifactId>
</dependency>
```

### Step 2: Configure Gmail SMTP

**File:** `ai_rat/src/main/resources/application.properties`

Add:
```properties
# Email Configuration
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-gmail@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
```

### Step 3: Create Email Service

**Create new file:** `ai_rat/src/main/java/com/example/camard/AI/service/EmailService.java`

```java
package com.example.camard.AI.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    
    @Autowired
    private JavaMailSender emailSender;
    
    public void sendVerificationEmail(String to, String verificationLink) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("noreply@camardai.com");
        message.setTo(to);
        message.setSubject("CAMARD AI - Verify Your Email");
        message.setText("Click the link to verify your account:\n" + verificationLink);
        
        emailSender.send(message);
    }
    
    public void sendWelcomeEmail(String to, String fullName) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("noreply@camardai.com");
        message.setTo(to);
        message.setSubject("Welcome to CAMARD AI");
        message.setText("Welcome " + fullName + "!\n\nYour account is now active. Login at http://localhost:3000");
        
        emailSender.send(message);
    }
}
```

### Step 4: Update Registration Controller

**File:** `ai_rat/src/main/java/com/example/camard/AI/controller/SimpleAuthController.java`

Modify registration method to:
1. Generate verification token
2. Send verification email
3. Return pending status

### Step 5: Add Verification Endpoint

```java
@GetMapping("/auth/verify/{token}")
public ResponseEntity<Map<String, Object>> verifyEmail(@PathVariable String token) {
    // Verify token
    // Activate user account
    // Redirect to login
}
```

---

## 📊 Database Integration (For Production)

Instead of in-memory storage, use PostgreSQL:

### User Entity
```java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(nullable = false)
    private String password;
    
    private String fullName;
    private String phoneNumber;
    private String organizationName;
    private String department;
    private String role;
    
    @Column(columnDefinition = "VARCHAR(255) DEFAULT 'PENDING'")
    private String status; // PENDING, ACTIVE, INACTIVE
    
    @Column(columnDefinition = "VARCHAR(500)")
    private String verificationToken;
    
    @Column(columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;
    
    @Column(columnDefinition = "BOOLEAN DEFAULT FALSE")
    private boolean emailVerified;
}
```

### User Repository
```java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByVerificationToken(String token);
}
```

---

## 🔑 How to Get Gmail App Password

1. Go to https://myaccount.google.com/
2. Click "Security" in left sidebar
3. Enable "2-Step Verification"
4. Go to "App passwords"
5. Select "Mail" and "Windows Computer"
6. Google generates 16-character password
7. Use that password in `spring.mail.password`

---

## ✅ Quick Testing

### Test with Existing Account:
```bash
# Login
POST http://localhost:8080/api/auth/login
Body: {
  "email": "admin@camardai.com",
  "password": "Admin@123"
}
```

### Create New Account:
```bash
# Register
POST http://localhost:8080/api/auth/register
Body: {
  "fullName": "Your Name",
  "email": "newemail@gmail.com",
  "phoneNumber": "1234567890",
  "organizationName": "My Company",
  "department": "IT",
  "password": "Strong@Pass123",
  "role": "OPERATOR"
}
```

---

## 📝 Frontend Login Form

The React frontend expects:
```javascript
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response format:
```javascript
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt-token-xxx",
    "tokenType": "Bearer",
    "userId": 1,
    "email": "user@example.com",
    "fullName": "User Name",
    "role": "ADMIN"
  }
}
```

---

## 🎯 Current Status

✅ **Backend:** Supports real email registration  
✅ **Frontend:** Has login/signup forms  
✅ **In-Memory Storage:** Works immediately  
✅ **Database:** PostgreSQL ready for enhancement  

---

## 🚀 Next Steps

1. **For Testing Now:** Use existing accounts or create new ones on signup page
2. **For Production:** Implement email verification with Gmail SMTP
3. **For Advanced:** Add password reset, 2FA, OAuth integration

---

## 📞 Support

**Current Accounts to Test:**
- admin@camardai.com / Admin@123
- priyadharshinimanikandan25@gmail.com / Priy@123

**Frontend:** http://localhost:3000  
**Backend API:** http://localhost:8080/api  

**Ready to use!** 🎉
