@echo off
setlocal
rem Removes AppHub only. Your groups are kept unless you pass /all.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Uninstall.ps1" %*
if errorlevel 1 (
  echo.
  echo Uninstall finished with errors - see the message above.
)
pause
