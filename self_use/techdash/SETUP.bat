@echo off
cd /d "%~dp0"
echo ===== TechDash one-time setup =====
python --version >nul 2>&1
if errorlevel 1 goto nopython
python -m pip install -r requirements.txt
if errorlevel 1 goto pipfail
echo.
set "KEY="
set /p KEY=Paste your Gemini API key and press Enter (or just press Enter to skip for now): 
if "%KEY%"=="" goto skip
>API-KEY.txt echo %KEY%
echo Key saved in the file API-KEY.txt
:skip
echo.
echo Setup finished. Now double-click UPDATE.bat
pause
exit /b 0
:nopython
echo Python was not found. Install it from python.org/downloads and tick "Add python.exe to PATH", then run this again.
pause
exit /b 1
:pipfail
echo Could not install the helper library. Check your internet connection and run this again.
pause
exit /b 1
