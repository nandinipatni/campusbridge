@echo off
cd /d "%~dp0..\backend-java"
echo Starting CampusBridge Java backend...
call mvn spring-boot:run
pause
