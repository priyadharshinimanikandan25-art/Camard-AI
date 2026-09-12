# Camard AI - Real-Time System Testing Guide

## Quick Start Testing

### Prerequisites
All three services must be running:
1. **AI Service** (Python) - Port 5000
2. **Backend** (Spring Boot) - Port 8080
3. **Frontend** (React) - Port 3000

### Test Sequence

---

## 1. Test AI Service

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:5000/health" -Method GET
```

Expected output:
```json
{
  "healthy": true,
  "service": "Camard AI Detection Service",
  "status": "running"
}
```

---

## 2. Test WebSocket Connection

### Using Browser Console

1. Open `http://localhost:3000` in browser
2. Open Developer Console (F12)
3. Run this code:

```javascript
// Connect to WebSocket
const socket = new SockJS('http://localhost:8080/ws');
const stompClient = Stomp.over(socket);

stompClient.connect({}, (frame) => {
    console.log('Connected: ' + frame);
    
    // Subscribe to notifications
    stompClient.subscribe('/topic/notifications', (message) => {
        console.log('Notification received:', JSON.parse(message.body));
    });
    
    // Subscribe to incidents
    stompClient.subscribe('/topic/incidents', (message) => {
        console.log('Incident alert:', JSON.parse(message.body));
    });
    
    // Subscribe to dashboard updates
    stompClient.subscribe('/topic/dashboard', (message) => {
        console.log('Dashboard update:', JSON.parse(message.body));
    });
});
```

### Test Sending Notifications

```powershell
# Send test notification
$body = @{
    type = "TEST"
    message = "Hello from WebSocket!"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/notifications/test" -Method POST -Body $body -ContentType "application/json"
```

You should see the notification in browser console.

---

## 3. Test Camera Streaming

### A. Using Webcam (Easiest)

```powershell
# Test webcam connection
$testBody = @{
    rtspUrl = "0"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/stream/test" -Method POST -Body $testBody -ContentType "application/json"
```

Expected output:
```json
{
  "success": true,
  "connected": true,
  "message": "Camera connected successfully"
}
```

### B. Start Camera Stream

1. Add a camera via frontend or API:
```powershell
$cameraData = @{
    cameraName = "Test Webcam"
    location = "Office"
    status = "ACTIVE"
    rtspUrl = ""
    ipAddress = ""
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/cameras" -Method POST -Body $cameraData -ContentType "application/json"
```

2. Get camera snapshot:
```powershell
# Replace {cameraId} with actual ID
Invoke-WebRequest -Uri "http://localhost:8080/api/stream/camera/1/snapshot" -OutFile "snapshot.jpg"
```

3. Check stream status:
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/stream/camera/1/status" -Method GET
```

---

## 4. Test AI Detection

### Manual Detection Test

```powershell
# Capture a snapshot and send for detection
# First, get a snapshot
$snapshotPath = "snapshot.jpg"
$base64Image = [Convert]::ToBase64String([IO.File]::ReadAllBytes($snapshotPath))

$detectionBody = @{
    image = $base64Image
    threshold = 0.7
} | ConvertTo-Json

# Test violence detection
Invoke-RestMethod -Uri "http://localhost:5000/detect/violence" -Method POST -Body $detectionBody -ContentType "application/json"

# Test fire detection
Invoke-RestMethod -Uri "http://localhost:5000/detect/fire" -Method POST -Body $detectionBody -ContentType "application/json"

# Test intrusion detection
Invoke-RestMethod -Uri "http://localhost:5000/detect/intrusion" -Method POST -Body $detectionBody -ContentType "application/json"
```

---

## 5. Test Video Recording

### Start Recording

```powershell
# Record for 30 seconds
Invoke-RestMethod -Uri "http://localhost:8080/api/recordings/camera/1/start?duration=30" -Method POST
```

Expected output:
```json
{
  "success": true,
  "message": "Recording started successfully",
  "recordingId": "camera_1_20260818_123456",
  "cameraId": 1,
  "duration": 30
}
```

### Check Recording Status

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/recordings/camera/1/status" -Method GET
```

### Get All Recordings

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/recordings/camera/1" -Method GET
```

### Download Recording

```powershell
# Replace with actual recordingId
Invoke-WebRequest -Uri "http://localhost:8080/api/recordings/camera_1_20260818_123456/download" -OutFile "recording.mp4"
```

---

## 6. Test Real-Time Incident Detection

### Automatic Detection (End-to-End)

1. Start camera stream
2. AI service continuously analyzes frames
3. When incident detected, notification sent via WebSocket
4. Incident saved to database

### Manual Trigger Test Incident

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/notifications/test/incident" -Method POST
```

This sends a test incident alert to all connected WebSocket clients.

---

## 7. Test Database Persistence

### Switch to PostgreSQL

1. Install PostgreSQL
2. Run database setup:
```powershell
psql -U postgres -f database-setup.sql
```

3. Edit `application.properties`:
```properties
spring.profiles.active=prod
```

4. Restart backend
5. Add some cameras and incidents
6. Restart backend again
7. Verify data persists

---

## 8. Frontend Integration Testing

### Test Pages

1. **Dashboard**
   - Should show real-time stats
   - WebSocket updates stats automatically
   
2. **Cameras**
   - Add new camera
   - View live stream
   - Capture snapshot
   - Start/stop recording
   
3. **Incidents**
   - View all incidents
   - Real-time alerts appear
   - Filter by status/risk level
   
4. **Reports**
   - Generate report
   - Download report

---

## 9. Performance Testing

### Load Test - Multiple Cameras

```powershell
# Add 5 cameras
for ($i=1; $i -le 5; $i++) {
    $camera = @{
        cameraName = "Camera $i"
        location = "Location $i"
        status = "ACTIVE"
    } | ConvertTo-Json
    
    Invoke-RestMethod -Uri "http://localhost:8080/api/cameras" -Method POST -Body $camera -ContentType "application/json"
}

# Start streaming all cameras
for ($i=1; $i -le 5; $i++) {
    Start-Process powershell -ArgumentList "-Command `"Invoke-RestMethod -Uri 'http://localhost:8080/api/stream/camera/$i'`""
}
```

Monitor:
- CPU usage
- Memory usage
- Frame rate
- Response time

---

## 10. Error Handling Tests

### Test Camera Not Found

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/cameras/999" -Method GET
```

### Test Invalid RTSP URL

```powershell
$testBody = @{
    rtspUrl = "invalid://url"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/api/stream/test" -Method POST -Body $testBody -ContentType "application/json"
```

### Test AI Service Down

1. Stop Python AI service
2. Try to detect incidents
3. Should handle gracefully

---

## Common Issues & Solutions

### Issue: WebSocket Not Connecting
**Solution:**
- Check CORS settings
- Verify backend is running on port 8080
- Check browser console for errors

### Issue: Camera Stream Black/Not Working
**Solution:**
- Verify camera is connected
- Test RTSP URL with VLC player
- Check JavaCV dependencies downloaded
- Try webcam index 0 first

### Issue: AI Detection Not Working
**Solution:**
- Verify Python service running: `http://localhost:5000/health`
- Check dependencies installed: `pip list`
- Review AI service logs

### Issue: Recording Fails
**Solution:**
- Check storage directory exists: `./storage/videos`
- Verify disk space available
- Check file permissions

### Issue: PostgreSQL Connection Failed
**Solution:**
- Verify PostgreSQL running: `psql --version`
- Check credentials in `application-prod.properties`
- Ensure database `camard_ai_db` exists

---

## API Endpoint Reference

### Camera Streaming
- `GET /api/stream/camera/{id}` - Start stream
- `POST /api/stream/camera/{id}/stop` - Stop stream
- `GET /api/stream/camera/{id}/snapshot` - Capture image
- `GET /api/stream/camera/{id}/status` - Stream status
- `POST /api/stream/test` - Test connection

### Video Recording
- `POST /api/recordings/camera/{id}/start` - Start recording
- `POST /api/recordings/stop/{recordingId}` - Stop recording
- `GET /api/recordings/camera/{id}` - List recordings
- `GET /api/recordings/{id}/download` - Download video
- `DELETE /api/recordings/{id}` - Delete recording

### WebSocket Notifications
- `POST /api/notifications/test` - Send test notification
- `POST /api/notifications/test/incident` - Test incident alert
- `POST /api/notifications/test/dashboard` - Test dashboard update

### AI Detection (Python Service)
- `GET /health` - Health check
- `POST /detect/violence` - Violence detection
- `POST /detect/fire` - Fire detection
- `POST /detect/intrusion` - Intrusion detection

---

## Monitoring & Logs

### Backend Logs
```powershell
# View Spring Boot logs in terminal running backend
```

### AI Service Logs
```powershell
# View Flask logs in terminal running Python service
```

### Database Logs (PostgreSQL)
```powershell
# Check PostgreSQL logs
Get-Content "C:\Program Files\PostgreSQL\<version>\data\log\*.log" -Tail 50
```

---

## Next Steps After Testing

1. ✅ All tests passing → Deploy to production
2. ❌ Some tests failing → Review logs and fix issues
3. Performance issues → Optimize frame rate, resolution
4. Add custom AI models → Replace mock detection in Python service

---

**Happy Testing!**
