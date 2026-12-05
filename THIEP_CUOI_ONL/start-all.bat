@echo off
cd /d "%~dp0"
title Khoi dong Website Thiep Cuoi Online (Fullstack)
echo ========================================================
echo   KHOI DONG HE THONG THIEP CUOI ONLINE (BE + FE)
echo ========================================================

echo 1. Kiem tra va bat co so du lieu PostgreSQL (Docker)...
docker compose up -d postgres
if errorlevel 1 exit /b 1

echo.
echo 2. Khoi dong Backend Spring Boot (Port 8093)...
start "Backend - Spring Boot" "%~dp0start-backend.bat"

echo.
echo 3. Khoi dong Frontend React Vite (Port 5183)...
start "Frontend - React Vite" "%~dp0start-frontend.bat"

echo.
echo ========================================================
echo   He thong dang khoi dong:
echo   - Frontend: http://localhost:5183
echo   - Admin:    http://localhost:5184 (chay rieng bang start-admin.bat)
echo   - Backend:  http://localhost:8093
echo   - Swagger:  http://localhost:8093/swagger-ui.html
echo   - Database: 127.0.0.1:15433
echo ========================================================
timeout /t 5

