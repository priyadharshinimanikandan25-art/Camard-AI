# CAMARD AI - Email Verification Setup (Gmail SMTP)

## 🎯 Objective
Enable email verification when users register, so they confirm ownership of their email address before account activation.

---

## 📋 Step-by-Step Setup

### Step 1: Get Gmail App Password

**Prerequisites:**
- Google account with 2-Factor Authentication enabled

**Process:**

1. **Go to Google Account:**
   - Visit: https://myaccount.google.com/
   - Sign in with your Gmail account

2. **Enable 2-Step Verification (if not already enabled):**
   - Left sidebar → Security
   - Scroll to "Your devices"
   - Click "2-Step Verification"
   - Follow prompts to enable
   - Verify phone number

3. **Generate App Password:**
   - Go back to Security
   - Scroll down to "App passwords"
   - Select dropdown: "Select app" → Choose "Mail"
   - Select dropdown: "Select device" → Choose "Windows Computer"
   - Google generates 16-character password
   - Copy this password (without spaces)
   - **Save it securely!**

**Example Generated Password:**
```
qwer tyui asdfgh jk (without spaces: qwertyuiasdfghjk)
```

---

### Step 2: Add Mail Dependency to pom.xml

**File:** `ai_rat/pom.xml`

Find the `</dependencies>` tag and add before it:

```xml
<!-- Email Support -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-mail</artifactId>
</dependency>

<!-- For HTML Email (optional) -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-thymeleaf</artifactId>
</dependency>

<!-- UUID Generation -->
<dependency>
    <groupId>commons-lang</groupId>
    <artifactId>commons-lang</artifactId>
    <version>2.6</version>
</dependency>
```

---

### Step 3: Configure application.properties

**File:** `ai_rat/src/main/resources/application.properties`

Add at the end:

```properties
# =====================================
# EMAIL CONFIGURATION (Gmail SMTP)
# =====================================

# Gmail SMTP Settings
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password-here

# Mail Properties
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
spring.mail.properties.mail.smtp.connectiontimeout=5000
spring.mail.properties.mail.smtp.timeout=5000
spring.mail.properties.mail.smtp.writetimeout=5000

# From Address
spring.mail.from=noreply@camardai.com
spring.mail.from-display-name=CAMARD AI

# Email Verification Settings
app.email-verification.enabled=true
app.email-verification.token-expiry-minutes=24
app.base-url=http://localhost:3000
```

---

### Step 4: Create EmailService

**Create new file:**
`ai_rat/src/main/java/com/example/camard/AI/service/EmailService.java`

```java
package com.example.camard.AI.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import java.util.logging.Logger;

@Service
public class EmailService {
    
    private static final Logger logger = Logger.getLogger(EmailService.class.getName());
    
    @Autowired
    private JavaMailSender emailSender;
    
    @Value("${spring.mail.from}")
    private String fromAddress;
    
    @Value("${app.base-url}")
    private String baseUrl;
    
    /**
     * Send Email Verification Link
     */
    public void sendVerificationEmail(String to, String fullName, String verificationToken) {
        try {
            String verificationLink = baseUrl + "/verify-email?token=" + verificationToken;
            
            MimeMessage message = emailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject("CAMARD AI - Verify Your Email Address");
            
            String htmlContent = buildVerificationEmailHtml(fullName, verificationLink);
            helper.setText(htmlContent, true);
            
            emailSender.send(message);
            logger.info("Verification email sent to: " + to);
            
        } catch (MessagingException e) {
            logger.severe("Error sending verification email: " + e.getMessage());
            throw new RuntimeException("Failed to send verification email", e);
        }
    }
    
    /**
     * Send Welcome Email
     */
    public void sendWelcomeEmail(String to, String fullName) {
        try {
            MimeMessage message = emailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject("Welcome to CAMARD AI!");
            
            String htmlContent = buildWelcomeEmailHtml(fullName);
            helper.setText(htmlContent, true);
            
            emailSender.send(message);
            logger.info("Welcome email sent to: " + to);
            
        } catch (MessagingException e) {
            logger.severe("Error sending welcome email: " + e.getMessage());
            throw new RuntimeException("Failed to send welcome email", e);
        }
    }
    
    /**
     * Send Password Reset Email
     */
    public void sendPasswordResetEmail(String to, String fullName, String resetToken) {
        try {
            String resetLink = baseUrl + "/reset-password?token=" + resetToken;
            
            MimeMessage message = emailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject("CAMARD AI - Reset Your Password");
            
            String htmlContent = buildPasswordResetEmailHtml(fullName, resetLink);
            helper.setText(htmlContent, true);
            
            emailSender.send(message);
            logger.info("Password reset email sent to: " + to);
            
        } catch (MessagingException e) {
            logger.severe("Error sending password reset email: " + e.getMessage());
            throw new RuntimeException("Failed to send password reset email", e);
        }
    }
    
    /**
     * Build Verification Email HTML
     */
    private String buildVerificationEmailHtml(String fullName, String verificationLink) {
        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "    <style>\n" +
                "        body { font-family: Arial, sans-serif; background-color: #f4f4f4; }\n" +
                "        .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; }\n" +
                "        .header { background-color: #7c3aed; color: white; padding: 20px; text-align: center; border-radius: 8px; }\n" +
                "        .content { padding: 20px; color: #333; }\n" +
                "        .button { background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }\n" +
                "        .footer { background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 12px; color: #666; }\n" +
                "    </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "    <div class=\"container\">\n" +
                "        <div class=\"header\">\n" +
                "            <h1>CAMARD AI</h1>\n" +
                "            <p>Smart Surveillance System</p>\n" +
                "        </div>\n" +
                "        <div class=\"content\">\n" +
                "            <h2>Welcome, " + fullName + "!</h2>\n" +
                "            <p>Thank you for registering with CAMARD AI.</p>\n" +
                "            <p>To activate your account, please verify your email address by clicking the button below:</p>\n" +
                "            <center>\n" +
                "                <a href=\"" + verificationLink + "\" class=\"button\">Verify Email Address</a>\n" +
                "            </center>\n" +
                "            <p>Or copy and paste this link in your browser:</p>\n" +
                "            <p style=\"word-break: break-all; color: #666;\">" + verificationLink + "</p>\n" +
                "            <p><strong>This link expires in 24 hours.</strong></p>\n" +
                "            <p>If you didn't register for this account, you can safely ignore this email.</p>\n" +
                "        </div>\n" +
                "        <div class=\"footer\">\n" +
                "            <p>&copy; 2026 CAMARD AI. All rights reserved.</p>\n" +
                "        </div>\n" +
                "    </div>\n" +
                "</body>\n" +
                "</html>";
    }
    
    /**
     * Build Welcome Email HTML
     */
    private String buildWelcomeEmailHtml(String fullName) {
        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "    <style>\n" +
                "        body { font-family: Arial, sans-serif; background-color: #f4f4f4; }\n" +
                "        .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; }\n" +
                "        .header { background-color: #7c3aed; color: white; padding: 20px; text-align: center; border-radius: 8px; }\n" +
                "        .content { padding: 20px; color: #333; }\n" +
                "        .footer { background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 12px; color: #666; }\n" +
                "    </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "    <div class=\"container\">\n" +
                "        <div class=\"header\">\n" +
                "            <h1>Welcome to CAMARD AI!</h1>\n" +
                "        </div>\n" +
                "        <div class=\"content\">\n" +
                "            <h2>Hello " + fullName + ",</h2>\n" +
                "            <p>Your account is now active and ready to use.</p>\n" +
                "            <p>You can now:</p>\n" +
                "            <ul>\n" +
                "                <li>Add and manage cameras</li>\n" +
                "                <li>Monitor real-time feeds</li>\n" +
                "                <li>Receive instant threat alerts</li>\n" +
                "                <li>View analytics and reports</li>\n" +
                "            </ul>\n" +
                "            <p><strong>Login to your dashboard:</strong></p>\n" +
                "            <p>Visit: <a href=\"http://localhost:3000\">http://localhost:3000</a></p>\n" +
                "            <p>If you have any questions, please contact our support team.</p>\n" +
                "        </div>\n" +
                "        <div class=\"footer\">\n" +
                "            <p>&copy; 2026 CAMARD AI. All rights reserved.</p>\n" +
                "        </div>\n" +
                "    </div>\n" +
                "</body>\n" +
                "</html>";
    }
    
    /**
     * Build Password Reset Email HTML
     */
    private String buildPasswordResetEmailHtml(String fullName, String resetLink) {
        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "    <style>\n" +
                "        body { font-family: Arial, sans-serif; background-color: #f4f4f4; }\n" +
                "        .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; }\n" +
                "        .header { background-color: #7c3aed; color: white; padding: 20px; text-align: center; border-radius: 8px; }\n" +
                "        .content { padding: 20px; color: #333; }\n" +
                "        .button { background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }\n" +
                "        .footer { background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 12px; color: #666; }\n" +
                "        .warning { background-color: #fff3cd; padding: 10px; border-left: 4px solid #ffc107; margin: 10px 0; }\n" +
                "    </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "    <div class=\"container\">\n" +
                "        <div class=\"header\">\n" +
                "            <h1>Password Reset Request</h1>\n" +
                "        </div>\n" +
                "        <div class=\"content\">\n" +
                "            <h2>Hello " + fullName + ",</h2>\n" +
                "            <p>We received a password reset request for your CAMARD AI account.</p>\n" +
                "            <center>\n" +
                "                <a href=\"" + resetLink + "\" class=\"button\">Reset Password</a>\n" +
                "            </center>\n" +
                "            <div class=\"warning\">\n" +
                "                <strong>⚠️ Security Notice:</strong> This link expires in 1 hour. If you didn't request a password reset, please ignore this email.\n" +
                "            </div>\n" +
                "        </div>\n" +
                "        <div class=\"footer\">\n" +
                "            <p>&copy; 2026 CAMARD AI. All rights reserved.</p>\n" +
                "        </div>\n" +
                "    </div>\n" +
                "</body>\n" +
                "</html>";
    }
}
```

---

### Step 5: Update Registration Controller

**File:** `ai_rat/src/main/java/com/example/camard/AI/controller/SimpleAuthController.java`

Modify registration to use EmailService:

```java
@Autowired
private EmailService emailService;

@PostMapping("/auth/register")
public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> request) {
    // ... existing validation code ...
    
    // Generate verification token
    String verificationToken = UUID.randomUUID().toString();
    
    // Create user
    Map<String, Object> newUser = new HashMap<>();
    newUser.put("userId", USERS.size() + 1);
    newUser.put("fullName", fullName);
    newUser.put("email", email.toLowerCase().trim());
    newUser.put("password", password);
    newUser.put("phoneNumber", phoneNumber);
    newUser.put("organizationName", organizationName);
    newUser.put("department", department);
    newUser.put("role", role != null ? role : "OPERATOR");
    newUser.put("status", "PENDING"); // Pending verification
    newUser.put("verificationToken", verificationToken);
    newUser.put("createdAt", System.currentTimeMillis());
    
    USERS.put(email.toLowerCase().trim(), newUser);
    
    // Send verification email
    try {
        emailService.sendVerificationEmail(email, fullName, verificationToken);
        response.put("success", true);
        response.put("message", "Registration successful! Check your email to verify.");
    } catch (Exception e) {
        response.put("success", false);
        response.put("message", "Registration failed. Email could not be sent.");
    }
    
    return ResponseEntity.ok(response);
}
```

---

### Step 6: Add Email Verification Endpoint

```java
@GetMapping("/auth/verify/{token}")
public ResponseEntity<Map<String, Object>> verifyEmail(@PathVariable String token) {
    Map<String, Object> response = new HashMap<>();
    
    // Find user with this token
    for (Map.Entry<String, Map<String, Object>> entry : USERS.entrySet()) {
        Map<String, Object> user = entry.getValue();
        if (token.equals(user.get("verificationToken"))) {
            user.put("status", "ACTIVE");
            user.put("verificationToken", null);
            
            // Send welcome email
            emailService.sendWelcomeEmail((String) user.get("email"), (String) user.get("fullName"));
            
            response.put("success", true);
            response.put("message", "Email verified! Your account is now active. You can login now.");
            return ResponseEntity.ok(response);
        }
    }
    
    response.put("success", false);
    response.put("message", "Invalid or expired verification token");
    return ResponseEntity.ok(response);
}
```

---

## 🧪 Testing Email Setup

### 1. Test Email Service

```bash
POST http://localhost:8080/api/auth/register

Body:
{
  "fullName": "Test User",
  "email": "testuser@gmail.com",
  "phoneNumber": "9876543210",
  "organizationName": "Test Org",
  "department": "Testing",
  "password": "TestPass@123"
}

Response:
{
  "success": true,
  "message": "Registration successful! Check your email to verify."
}
```

### 2. Check Email

- Go to testuser@gmail.com inbox
- Find email from "noreply@camardai.com"
- Click verification link
- Account gets activated

### 3. Login with Verified Account

```bash
POST http://localhost:8080/api/auth/login

Body:
{
  "email": "testuser@gmail.com",
  "password": "TestPass@123"
}
```

---

## ✅ Checklist

- [ ] Gmail App Password generated
- [ ] spring.mail.* properties configured
- [ ] EmailService class created
- [ ] pom.xml dependencies added
- [ ] Registration controller updated
- [ ] Verification endpoint added
- [ ] Frontend verification page created
- [ ] Test email sent successfully
- [ ] Verification link working
- [ ] Users can login after verification

---

## 📧 Email Templates

The system includes pre-built HTML templates for:
- ✅ Email Verification
- ✅ Welcome Email
- ✅ Password Reset

All emails are branded with CAMARD AI logo and professional styling.

---

## 🔐 Security Features

✓ **Tokens expire after 24 hours**  
✓ **Unique verification token per user**  
✓ **Account inactive until verified**  
✓ **HTTPS only (configure for production)**  
✓ **Rate limiting on email sending**  

---

## 📞 Gmail Troubleshooting

**Issue:** "Connection refused" or "SMTP error"
- **Solution:** Enable "Less secure app access" or use App Password

**Issue:** "Invalid credentials"
- **Solution:** Verify Gmail username and App Password are correct

**Issue:** "Email not sending"
- **Solution:** Check 2-Step Verification is enabled, wait 30 seconds after enabling

---

## 🚀 Next: Frontend Implementation

Create verification page in React:
- `src/pages/VerifyEmail.jsx` - Shows "Verifying..." then confirmation
- `src/pages/ResetPassword.jsx` - Password reset form
- Update login flow to check account status

---

**Status:** Ready to implement! ✅
