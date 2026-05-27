Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INICIANDO SERVIDOR DE DESENVOLVIMENTO" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependencias..." -ForegroundColor Yellow
    npm install
}

Write-Host "Iniciando servidor Vite..." -ForegroundColor Green
Write-Host "Aguarde alguns segundos..." -ForegroundColor Yellow
Write-Host ""

# Executar o servidor
npm run dev

