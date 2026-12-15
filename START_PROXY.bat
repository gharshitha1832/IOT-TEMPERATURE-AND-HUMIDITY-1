@echo off
title ThingSpeak Safe Backend Proxy (Optional)
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0"
echo Starting ThingSpeak Safe Backend Proxy on http://localhost:5000 ...
node server/proxy.js
pause
