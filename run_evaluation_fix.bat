@echo off
REM ============================================
REM Quick Setup Script for Evaluation User Tracking Fix
REM ============================================

echo.
echo ========================================
echo   EVALUATION USER TRACKING FIX
echo   Database Migration Script
echo ========================================
echo.

echo Step 1: Checking MySQL connection...
echo.

REM Prompt for MySQL password
set /p MYSQL_PASSWORD="Enter MySQL root password (default: scraper-dashboard12@#!@#): "
if "%MYSQL_PASSWORD%"=="" set MYSQL_PASSWORD=scraper-dashboard12@#!@#

echo.
echo Step 2: Running database migration...
echo.

REM Run the SQL migration
mysql -u root -p%MYSQL_PASSWORD% tender_ease < FIX_EVALUATION_USER_TRACKING.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   ✅ MIGRATION SUCCESSFUL!
    echo ========================================
    echo.
    echo The following columns have been added:
    echo   - user_id VARCHAR(36)
    echo   - user_email VARCHAR(255)
    echo.
    echo Step 3: Verifying changes...
    echo.
    
    REM Verify the changes
    mysql -u root -p%MYSQL_PASSWORD% tender_ease -e "DESCRIBE bid_evaluation_flows;"
    
    echo.
    echo ========================================
    echo   NEXT STEPS:
    echo ========================================
    echo.
    echo 1. Restart your backend server:
    echo    python backend_api.py
    echo.
    echo 2. Restart your frontend:
    echo    npm run dev
    echo.
    echo 3. Clear browser cache and localStorage
    echo.
    echo 4. Test the workflow:
    echo    - Login as user
    echo    - Complete evaluation
    echo    - Verify user_id is stored
    echo.
    echo ========================================
    
) else (
    echo.
    echo ========================================
    echo   ❌ MIGRATION FAILED!
    echo ========================================
    echo.
    echo Please check:
    echo   1. MySQL is running
    echo   2. Password is correct
    echo   3. Database 'tender_ease' exists
    echo.
    echo Manual migration:
    echo   mysql -u root -p tender_ease
    echo   source FIX_EVALUATION_USER_TRACKING.sql
    echo.
)

echo.
pause
