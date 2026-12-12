@echo off
title VALOIR Mobile (Expo)
cd /d "%~dp0mobile"
if not exist node_modules call npm install --legacy-peer-deps
call npx expo start
pause
