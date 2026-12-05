@echo off
title Lovea Admin (Port 5184)
cd /d "%~dp0"
call npm run dev:admin
exit /b %errorlevel%
