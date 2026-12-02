@echo off
title Backend - Spring Boot (Port 8080)
echo ========================================================
echo   Dang khoi dong Backend Spring Boot (Port 8080)...
echo ========================================================

cd /d "%~dp0backend"
call mvnw.cmd spring-boot:run
pause

