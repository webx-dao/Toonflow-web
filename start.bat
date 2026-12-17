@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0deployLocal.ps1" -action start -port 3200
if errorlevel 1 (
  pause
  exit /b 1
)
