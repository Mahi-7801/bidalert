@echo off
echo ============================================================
echo RESTARTING BACKEND WITH ENHANCED DOCUMENT DETECTION
echo ============================================================
echo.
echo Stopping any existing backend processes...
taskkill /F /IM python.exe /FI "WINDOWTITLE eq backend*" 2>nul
timeout /t 2 /nobreak >nul
echo.
echo Starting enhanced backend...
echo.
start "Backend API Server" python backend_api.py
echo.
echo ============================================================
echo Backend restarted successfully!
echo ============================================================
echo.
echo Enhanced features:
echo   ✅ Improved filename-based document detection
echo   ✅ Better handling of OCR failures
echo   ✅ More descriptive extracted data messages
echo.
echo Now test your evaluation again!
echo ============================================================
pause
