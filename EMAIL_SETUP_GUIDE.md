# CAMARD AI - Email Notification Setup Guide

## Overview
CAMARD AI now supports real-time email notifications for:
- ✅ Incident Detection Alerts
- ✅ Camera Status Changes
- ✅ Daily Summary Reports

## Setup Instructions

### Step 1: Enable 2FA on Gmail Account
1. Go to https://myaccount.google.com/
2. Click "Security" in the left menu
3. Enable "2-Step Verification"

### Step 2: Generate App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer" (or your device)
3. Google will generate a 16-character app password
4. Copy this password

### Step 3: Configure Environment Variables

#### Option A: Using System Environment Variables (Recommended)
```bash
# Set these environment variables before running the application:

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-16-char-app-password
```

#### Option B: Using .env File
Create a `.env` file in the project root:
```
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-16-char-app-password
```

#### Option C: Update application.properties (Not Recommended - Exposes Credentials)
Edit `src/main/resources/application.properties`:
```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=your-16-char-app-password
```

### Step 4: Restart the Backend
Stop and restart the Spring Boot application:
```bash
./mvnw.cmd clean compile -Dmaven.test.skip=true spring-boot:run
```

### Step 5: Test Email Configuration

#### Test Email Endpoint
```bash
curl "http://localhost:8080/api/notifications/email/test?toEmail=your-email@gmail.com"
```

**Response:**
```json
{
  "success": true,
  "message": "Test email sent successfully",
  "recipient": "your-email@gmail.com"
}
```

## API Endpoints

### 1. Send Incident Alert
```
POST /api/notifications/email/incident-alert
Parameters:
- toEmail: recipient email
- incidentType: e.g., "Violence Detection", "Intrusion", "Fire"
- location: e.g., "Building A, Floor 2"
- severity: "LOW", "MEDIUM", "HIGH", "CRITICAL"
- description: detailed description of incident
```

**Example:**
```bash
curl -X POST "http://localhost:8080/api/notifications/email/incident-alert?toEmail=user@gmail.com&incidentType=Violence%20Detection&location=Building%20A&severity=HIGH&description=Violence%20detected%20at%20entrance"
```

### 2. Send Camera Status Alert
```
POST /api/notifications/email/camera-alert
Parameters:
- toEmail: recipient email
- cameraName: e.g., "Camera-A-101"
- status: "ONLINE" or "OFFLINE"
- reason: e.g., "Connection timeout", "Power failure"
```

**Example:**
```bash
curl -X POST "http://localhost:8080/api/notifications/email/camera-alert?toEmail=user@gmail.com&cameraName=Camera-A-101&status=OFFLINE&reason=Connection%20timeout"
```

### 3. Send Daily Summary
```
POST /api/notifications/email/daily-summary
Parameters:
- toEmail: recipient email
- incidentCount: total incidents today
- camerasOnline: number of online cameras
- camerasOffline: number of offline cameras
- summaryData: detailed summary text
```

**Example:**
```bash
curl -X POST "http://localhost:8080/api/notifications/email/daily-summary?toEmail=user@gmail.com&incidentCount=5&camerasOnline=128&camerasOffline=2&summaryData=No%20major%20incidents%20today"
```

### 4. Test Email
```
GET /api/notifications/email/test
Parameters:
- toEmail: recipient email
```

**Example:**
```bash
curl "http://localhost:8080/api/notifications/email/test?toEmail=your-email@gmail.com"
```

## Integration with Detection System

To automatically send emails when incidents are detected, add email notification calls in:
- `AIProxyController.java` - When detection results are received
- `IncidentController.java` - When incidents are created
- A scheduled task for daily summaries

**Example Integration:**
```java
@Autowired
private EmailService emailService;

// When incident detected
emailService.sendIncidentAlert(
    "admin@camardai.com",
    "Violence Detection",
    "Building A, Floor 2",
    "HIGH",
    "Violence detected at 14:30"
);
```

## Troubleshooting

### "Failed to send email" Error
1. Verify app password is correct (16 characters)
2. Check 2FA is enabled on Gmail account
3. Verify environment variables are set correctly
4. Check Gmail security settings: https://myaccount.google.com/lesssecureapps

### "Connection timeout" Error
1. Check internet connection
2. Verify MAIL_PORT is 587 (not 25 or 465)
3. Check firewall isn't blocking SMTP port

### Emails Not Received
1. Check spam/junk folder
2. Verify recipient email is correct
3. Check Gmail activity: https://myaccount.google.com/activity

## Security Notes

⚠️ **NEVER commit credentials to git!**
- Always use environment variables
- Add `application.properties` to `.gitignore` if it contains credentials
- Use `.env.local` for local development

## Production Deployment

For production, consider:
- Using a dedicated email service (SendGrid, AWS SES, Mailgun)
- Storing credentials in secure vaults (AWS Secrets Manager, HashiCorp Vault)
- Implementing email queuing and retry logic
- Setting up email templates for better formatting

---

**Support Email System:** camard-ai@system.local
**Dashboard:** http://localhost:3001
