@echo off
REM Opens the API server and the mobile app (Expo) in separate windows.
start "VALOIR Backend" cmd /c "%~dp0start-backend.bat"
start "VALOIR Mobile" cmd /c "%~dp0start-mobile.bat"
echo Started: API server (port 5000) and Expo.
echo   Admin console : http://localhost:5000/admin
echo   Health        : http://localhost:5000/health
