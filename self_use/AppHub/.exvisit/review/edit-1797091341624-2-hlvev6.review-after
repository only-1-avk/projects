@echo off
setlocal
rem AppHub is installed for the current user only - no admin rights needed.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install.ps1" %*
if errorlevel 1 (
  echo.
  echo Install failed - see the message above.
)
pause
