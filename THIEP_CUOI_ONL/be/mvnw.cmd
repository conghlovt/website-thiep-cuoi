@echo off
setlocal
rem Keep Maven 3.9.9 on its compatible host JVM. The project toolchain runs Java 27.
if not defined LOVEA_JDK27_HOME set "LOVEA_JDK27_HOME=C:\Program Files\Java\jdk-27.0.1.1"
if not defined LOVEA_MAVEN_JAVA_HOME set "LOVEA_MAVEN_JAVA_HOME=%USERPROFILE%\.jdks\openjdk-21.0.1"
set "JAVA_HOME=%LOVEA_JDK27_HOME%"
if exist "%LOVEA_MAVEN_JAVA_HOME%\bin\java.exe" set "JAVA_HOME=%LOVEA_MAVEN_JAVA_HOME%"
set "PATH=D:\developer\tools\apache-maven-3.9.9\bin;%LOVEA_JDK27_HOME%\bin;%PATH%"
"D:\developer\tools\apache-maven-3.9.9\bin\mvn.cmd" --toolchains "%~dp0.mvn\toolchains.xml" %*
