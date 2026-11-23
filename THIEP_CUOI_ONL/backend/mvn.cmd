@echo off
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-25.0.5.8-hotspot"
set "PATH=D:\developer\tools\apache-maven-3.9.9\bin;%JAVA_HOME%\bin;%PATH%"
"D:\developer\tools\apache-maven-3.9.9\bin\mvn.cmd" %*
