@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0deployLocal.ps1" -action restart -port 3200
if errorlevel 1 (
  pause
  exit /b 1
)
