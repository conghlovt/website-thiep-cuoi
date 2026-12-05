@echo off
set "JAVA_HOME=C:\Program Files\Java\jdk-27.0.1.1"
set "PATH=D:\developer\tools\apache-maven-3.9.9\bin;%JAVA_HOME%\bin;%PATH%"
"D:\developer\tools\apache-maven-3.9.9\bin\mvn.cmd" %*
