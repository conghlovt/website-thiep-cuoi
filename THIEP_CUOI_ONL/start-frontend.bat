@echo off
title Frontend - React Vite (Port 5183)
echo ========================================================
echo   Dang khoi dong Frontend React + Vite (Port 5183)...
echo ========================================================
cd /d "%~dp0"
call npm run dev:web
exit /b %errorlevel%

