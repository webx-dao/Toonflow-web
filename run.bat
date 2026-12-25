@echo off
setlocal
set "script=%~dp0run.ps1"
set "shell=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%shell%" set "shell=powershell.exe"
"%shell%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%script%" %*
set "code=%errorlevel%"
if not "%code%"=="0" (
  if "%~1"=="" pause
  exit /b %code%
)
exit /b 0
