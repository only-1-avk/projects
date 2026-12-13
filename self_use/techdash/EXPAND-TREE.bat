@echo off
cd /d "%~dp0"
echo ===== TechDash: grow the tech tree =====
echo Asks the free AI for new sub-topics. Safe to close any time. Run again to continue.
echo.
python pipeline\expand_tree_all.py
echo.
pause
