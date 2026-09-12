# Camard AI - Real-Time Setup Guide

This guide will help you set up real-time camera feeds, AI detection, and persistent database for the Camard AI surveillance system.

## Table of Contents
1. [PostgreSQL Database Setup](#1-postgresql-database-setup)
2. [AI Detection Service Setup](#2-ai-detection-service-setup)
3. [Camera Integration](#3-camera-integration)
4. [Backend Configuration](#4-backend-configuration)
5. [Testing the System](#5-testing-the-system)

---

## 1. PostgreSQL Database Setup

### Install PostgreSQL

**Windows:**
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer and follow the setup wizard
3. Remember the password you set for the `postgres` user
4. Default port: 5432

**Verify Installation:**
```powershell
psql --version
```

### Create Database

1. Open PowerShell and connect to PostgreSQL:
```powershell
psql -U postgres
```

2. Run the database setup script:
```powershell
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-AI"
psql -U postgres -f database-setup.sql
```

Or manually create the database:
```sql
CREATE DATABASE camard_ai_db;
```

### Switch to PostgreSQL Profile

Edit `application.properties` and change:
```properties
spring.profiles.active=prod
```

Or keep `dev` for testing with H2 database.

---

## 2. AI Detection Service Setup

### Install Python

1. Download Python 3.8+ from: https://www.python.org/downloads/
2. During installation, check "Add Python to PATH"
3. Verify installation:
```powershell
python --version
pip --version
```

### Setup AI Service

1. Navigate to AI service directory:
```powershell
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-AI\ai-service"
```

2. Create virtual environment:
```powershell
python -m venv venv
```

3. Activate virtual environment:
```powershell
.\venv\Scripts\activate
```

4. Install dependencies:
```powershell
pip install -r requirements.txt
```

5. Start the AI service:
```powershell
python app.py
```

The AI service will start on `http://localhost:5000`

**Keep this terminal open** - the AI service must be running for detection to work.

---

## 3. Camera Integration

### Option A: Webcam (Easiest for Testing)

1. Connect a USB webcam to your computer
2. In the Camard AI frontend, add a new camera:
   - **Camera Name**: "Webcam 1"
   - **Location**: "Office"
   - **RTSP URL**: Leave empty (will use default webcam)
   - **IP Address**: Leave empty

The system will automatically use webcam index 0.

### Option B: IP Camera (RTSP)

If you have an IP camera that supports RTSP:

1. Find your camera's RTSP URL (check camera documentation)
   - Example: `rtsp://admin:password@192.168.1.100:554/stream`

2. Add camera in Camard AI:
   - **Camera Name**: "Security Camera 1"
   - **Location**: "Main Entrance"
   - **RTSP URL**: `rtsp://admin:password@192.168.1.100:554/stream`
   - **IP Address**: `192.168.1.100`

### Option C: Test with Video File

For testing without a camera:

1. Place a video file in a known location
2. Use the file path as the camera source:
   - **RTSP URL**: `C:/path/to/video.mp4`

### Update Camera Entity

The Camera entity already has these fields:
- `rtspUrl` - RTSP stream URL
- `ipAddress` - Camera IP address

---

## 4. Backend Configuration

### Update Application Properties

The system is already configured with:

**Development (H2 Database):**
```properties
spring.profiles.active=dev
```

**Production (PostgreSQL):**
```properties
spring.profiles.active=prod
```

### AI Service Configuration

In `application.properties`:
```properties
ai.service.url=http://localhost:5000
ai.detection.threshold=0.7
```

---

## 5. Testing the System

### Start All Services

**Terminal 1 - AI Service:**
```powershell
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-AI\ai-service"
.\venv\Scripts\activate
python app.py
```

**Terminal 2 - Backend:**
```powershell
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-AI"
.\mvnw.cmd spring-boot:run
```

**Terminal 3 - Frontend:**
```powershell
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend"
npm run dev
```

### Test Camera Streaming

1. Open browser: `http://localhost:3000`
2. Login with your credentials
3. Go to **Cameras** page
4. Add a new camera (or use existing)
5. Click **View Stream** to start live streaming

### Test AI Detection

The AI service automatically analyzes frames from active camera streams and creates incident records when:
- Violence is detected (confidence > 70%)
- Fire is detected (confidence > 70%)
- Intrusion is detected (confidence > 70%)

View detected incidents in the **Incidents** page.

### API Endpoints

**Camera Streaming:**
- GET `/api/stream/camera/{cameraId}` - Start live stream
- POST `/api/stream/camera/{cameraId}/stop` - Stop stream
- GET `/api/stream/camera/{cameraId}/snapshot` - Capture snapshot
- GET `/api/stream/camera/{cameraId}/status` - Check stream status
- POST `/api/stream/test` - Test camera connection

**AI Detection:**
- POST `/detect/violence` - Detect violence
- POST `/detect/fire` - Detect fire
- POST `/detect/intrusion` - Detect intrusion
- GET `/health` - AI service health check

---

## Troubleshooting

### PostgreSQL Connection Error
- Check if PostgreSQL service is running
- Verify database name, username, password in `application-prod.properties`
- Ensure port 5432 is not blocked by firewall

### AI Service Not Responding
- Check if Python service is running on port 5000
- Verify dependencies are installed: `pip list`
- Check AI service logs for errors

### Camera Not Streaming
- Verify camera is connected and powered on
- Check RTSP URL format is correct
- Test camera with VLC media player first
- Ensure JavaCV dependencies are downloaded (Maven will download automatically)

### Performance Issues
- Reduce frame rate in configuration
- Lower detection threshold
- Use smaller resolution for streaming

---

## Next Steps

### Add Custom AI Models

1. Train your custom models for violence, fire, intrusion detection
2. Save models in `ai-service/models/` directory
3. Update `ai-service/app.py` to load and use your models

### Add WebSocket for Real-Time Notifications

WebSocket configuration is already added in dependencies. To implement:
1. Create WebSocket configuration class
2. Create notification endpoint
3. Update frontend to listen for WebSocket events

### Production Deployment

1. Switch to `spring.profiles.active=prod`
2. Configure proper PostgreSQL credentials
3. Set up HTTPS/SSL certificates
4. Use a production-grade web server (Nginx)
5. Deploy AI service with Gunicorn
6. Set up monitoring and logging

---

## Architecture Overview

```
┌─────────────────┐     RTSP/HTTP      ┌──────────────────┐
│   IP Camera     │◄──────────────────►│   Spring Boot    │
│   / Webcam      │                     │    Backend       │
└─────────────────┘                     └──────────────────┘
                                              │
                                              │ REST API
                                              ▼
                                        ┌──────────────────┐
                                        │   Python AI      │
                                        │   Service        │
                                        │  (Flask/Port     │
                                        │    5000)         │
                                        └──────────────────┘
                                              │
                                              │ Detection Results
                                              ▼
                                        ┌──────────────────┐
                                        │   PostgreSQL     │
                                        │   Database       │
                                        └──────────────────┘
```

---

## Support

For issues or questions:
1. Check logs in terminal windows
2. Verify all services are running
3. Test each component individually
4. Check API endpoints with curl or Postman

---

**Created by:** Camard AI Team  
**Last Updated:** August 18, 2026
