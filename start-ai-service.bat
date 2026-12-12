@echo off
title VALOIR AI Service (port 8000)
cd /d "%~dp0ai-service"
if not exist venv (
  python -m venv venv
  venv\Scripts\python -m pip install -r requirements.txt
)
venv\Scripts\python main.py
pause
