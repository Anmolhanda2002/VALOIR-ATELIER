@echo off
title VALOIR Backend (port 5000)
cd /d "%~dp0backend"
if not exist node_modules call npm install
if not exist .env (
  copy .env.example .env >nul
  echo Created backend\.env from .env.example - edit it to add your admin login and AI keys.
)
call npm run dev
pause
