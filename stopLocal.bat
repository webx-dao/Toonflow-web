@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0deployLocal.ps1" stop
if errorlevel 1 (
  pause
  exit /b 1
)
