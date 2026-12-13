@echo off
cd /d "%~dp0"
echo ===== TechDash update =====
echo This can take several minutes the first time. You can close this window any time, your progress is saved.
echo.
python pipeline\run_all.py
echo.
pause
