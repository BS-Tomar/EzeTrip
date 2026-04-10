@echo off
cd /d "%~dp0"
if not exist ".env" (
  echo Creating travel-app\.env from .env.example ...
  copy /Y ".env.example" ".env" >nul
)
echo Starting EzeTrip (API waits for /health, then Vite)...
call npm run dev
pause
