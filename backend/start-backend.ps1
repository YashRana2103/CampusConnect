# CampusConnect Backend - Start Script (PowerShell)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CampusConnect Backend - Start Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if virtual environment exists
if (-not (Test-Path "venv\Scripts\Activate.ps1")) {
    Write-Host "[ERROR] Virtual environment not found!" -ForegroundColor Red
    Write-Host "Please run: python -m venv venv" -ForegroundColor Yellow
    pause
    exit 1
}

# Activate virtual environment
Write-Host "[1/4] Activating virtual environment..." -ForegroundColor Green
& ".\venv\Scripts\Activate.ps1"

# Check if Django is installed
$djangoInstalled = python -c "import django" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[2/4] Installing dependencies..." -ForegroundColor Green
    pip install -r requirements.txt
} else {
    Write-Host "[2/4] Dependencies already installed" -ForegroundColor Green
}

# Run migrations
Write-Host "[3/4] Running database migrations..." -ForegroundColor Green
python manage.py migrate

# Check for errors
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[ERROR] Migration failed! See error above." -ForegroundColor Red
    pause
    exit 1
}

Write-Host "[4/4] Starting Django development server..." -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Backend running on http://localhost:8000" -ForegroundColor Green
Write-Host "  Admin panel: http://localhost:8000/admin/" -ForegroundColor Green
Write-Host "  Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

python manage.py runserver