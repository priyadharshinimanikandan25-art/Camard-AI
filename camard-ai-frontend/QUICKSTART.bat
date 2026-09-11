@echo off
echo ================================
echo CAMARD AI Frontend - Quick Start
echo ================================
echo.

echo Step 1: Installing dependencies...
call npm install

echo.
echo Step 2: Starting development server...
echo.
echo Your app will open at: http://localhost:3000
echo Backend should be running at: http://localhost:8080
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

pause
