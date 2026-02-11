# Script PowerShell per avviare Dom Monitor

Write-Host "🚀 Avvio Dom Monitor..." -ForegroundColor Green

# Controlla se siamo nella directory giusta
if (-not (Test-Path "backend") -or -not (Test-Path "frontend")) {
    Write-Host "❌ Esegui questo script dalla root di dom-monitor" -ForegroundColor Red
    exit 1
}

# Avvia backend in background
Write-Host "📦 Avvio backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev" -WindowStyle Minimized

# Attendi 3 secondi
Start-Sleep -Seconds 3

# Avvia frontend
Write-Host "🎨 Avvio frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev" -WindowStyle Minimized

Write-Host ""
Write-Host "✅ Servizi avviati!" -ForegroundColor Green
Write-Host "   Backend:  http://localhost:3001" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "Premi un tasto per chiudere questo script (i servizi continueranno a girare)"
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

