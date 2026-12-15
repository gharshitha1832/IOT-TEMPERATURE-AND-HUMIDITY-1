@echo off
title Virtual IoT Lab - ESP32, DHT11 & ThingSpeak
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
)
echo Starting Virtual IoT Laboratory at http://localhost:5173 ...
call npm run dev -- --open
pause
