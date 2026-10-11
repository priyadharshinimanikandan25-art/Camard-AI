# 🔐 CAMARD AI - Login Credentials

## ✅ Both Services Are Running!

**Frontend:** http://localhost:3000  
**Backend:** http://localhost:8080  

---

## 📝 Pre-Configured Demo Users

The system comes with two pre-configured users for testing. Use these credentials to login:

### Option 1: Admin Account
**Email:** admin@camardai.com  
**Password:** Admin@123  
**Role:** ADMIN  

✅ Full system access, manage users, all features

### Option 2: Priya's Account (Manager)
**Email:** priyadharshinimanikandan25@gmail.com  
**Password:** Priy@123  
**Role:** MANAGER  

✅ Manage cameras, view incidents, generate reports

---

## 🚀 How To Login

1. **Open Frontend**
   - Go to: http://localhost:3000
   
2. **See Registration Page?**
   - Click "Already have an account?" link at the bottom
   - Or go directly to: http://localhost:3000/login

3. **Enter Credentials**
   - Email: `admin@camardai.com` (or Priya's email)
   - Password: `Admin@123` (or `Priy@123`)

4. **Click Login**
   - You should see the dashboard!

---

## 🎯 If Registration Page Shows Instead of Login

**The page you're seeing is the Registration page.** Here's how to navigate to login:

1. Look for the text at the bottom: **"Already have an account? Login"**
2. Click on **"Login"** link
3. This will take you to the login page

Or directly visit: **http://localhost:3000/login**

---

## ⚙️ What Each Role Can Do

### ADMIN
- Create/Delete users
- Manage all cameras
- View all incidents  
- Generate reports
- System configuration
- Access all features

### MANAGER
- Manage assigned cameras
- View all incidents
- Generate reports
- Delegate tasks to operators
- View analytics

### OPERATOR
- Monitor cameras
- Acknowledge incidents
- View incident details
- Limited report access

### VIEWER
- View cameras (read-only)
- View incidents (read-only)
- View reports
- No modification permissions

---

## 🧪 Testing Steps

1. **Login with Admin Account**
   ```
   Email: admin@camardai.com
   Password: Admin@123
   ```

2. **After Login, You Should See:**
   - Dashboard with camera feeds
   - Incident alerts section
   - Analytics  graphs
   - User management menu
   - Settings & configuration

3. **Try These Actions:**
   - Add a new camera
   - View incidents
   - Check analytics
   - Update settings

---

## 🔍 If Login Still Fails

### Issue: "Login failed"

**Solution 1: Check if backend is running**
```bash
# Test backend health
curl http://localhost:8080/health
```

Should show something like:
```json
{"status":"UP"}
```

**Solution 2: Check if frontend is connected**
- Open browser DevTools (F12)
- Go to Console tab
- Try to see any error messages
- Check Network tab to see API calls

**Solution 3: Restart both services**
```bash
# Stop both (Ctrl+C in each terminal)

# Terminal 1 - Backend
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\ai_rat"
.\mvnw spring-boot:run

# Terminal 2 - Frontend  
cd "c:\Users\PRIYA DHARSHINI\Downloads\camard AI\camard-ai-frontend"
npm run dev
```

**Solution 4: Clear browser cache**
- Press Ctrl+Shift+Delete
- Clear all cache
- Refresh the page

---

## 📊 Default Dashboard Features

Once logged in, you'll have access to:

✅ Real-time camera monitoring  
✅ Live incident detection alerts  
✅ Incident management (acknowledge, view details)  
✅ Analytics & charts  
✅ Camera management  
✅ User management (Admin only)  
✅ Settings & configuration  
✅ Report generation  

---

## 🎉 Ready To Test!

**Use these credentials to get started:**

```
Email: admin@camardai.com
Password: Admin@123
```

**Frontend URL:** http://localhost:3000

The system is **LIVE and READY** for testing! 🚀

---

**Timestamp:** 2026-09-23  
**Status:** Both services running ✅
