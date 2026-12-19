@echo off
cd /d "%~dp0..\frontend"
if not exist node_modules (
  echo Installing frontend dependencies...
  call npm install
)
echo Starting CampusBridge React frontend...
call npm run dev
pause
