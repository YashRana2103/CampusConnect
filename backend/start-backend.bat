@echo off
echo ========================================
echo   CampusConnect Backend - Start Script
echo ========================================
echo.

REM Check if virtual environment exists
if not exist "venv\Scripts\activate.bat" (
    echo [ERROR] Virtual environment not found!
    echo Please run: python -m venv venv
    pause
    exit /b 1
)

REM Activate virtual environment
echo [1/4] Activating virtual environment...
call venv\Scripts\activate.bat

REM Check if Django is installed
python -c "import django" 2>nul
if errorlevel 1 (
    echo [2/4] Installing dependencies...
    pip install -r requirements.txt
) else (
    echo [2/4] Dependencies already installed
)

REM Run migrations
echo [3/4] Running database migrations...
python manage.py migrate

REM Check for errors
if errorlevel 1 (
    echo.
    echo [ERROR] Migration failed! See error above.
    pause
    exit /b 1
)

echo [4/4] Starting Django development server...
echo.
echo ========================================
echo   Backend running on http://localhost:8000
echo   Admin panel: http://localhost:8000/admin/
echo   Press Ctrl+C to stop
echo ========================================
echo.

python manage.py runserver

pause