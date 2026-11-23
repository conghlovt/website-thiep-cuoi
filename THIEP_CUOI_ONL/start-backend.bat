@echo off
title Backend - Spring Boot (Port 8080)
echo ========================================================
echo   Dang khoi dong Backend Spring Boot (Port 8080)...
echo ========================================================
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-25.0.5.8-hotspot"
set "PATH=D:\developer\tools\apache-maven-3.9.9\bin;%JAVA_HOME%\bin;%PATH%"

cd /d "%~dp0backend"
mvn spring-boot:run
pause

