@echo off
title Backend - Spring Boot (Port 8093)
echo ========================================================
echo   Dang khoi dong Backend Spring Boot (Port 8093)...
echo ========================================================

cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\backend.ps1" -Action Dev
exit /b %errorlevel%

