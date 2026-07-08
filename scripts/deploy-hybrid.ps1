#Requires -Version 5.1
# PAJI 混合部署：Docker(MySQL+前端) + 本地 Java 微服务
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "==> 1/4 构建前端" -ForegroundColor Cyan
Push-Location "$Root\frontend"
if (-not (Test-Path node_modules)) { npm install }
npm run build
Pop-Location

Write-Host "==> 2/4 编译后端" -ForegroundColor Cyan
Push-Location "$Root\backend"
mvn clean package -DskipTests -q
Pop-Location

Write-Host "==> 3/4 启动 Docker (MySQL + Nginx)" -ForegroundColor Cyan
Push-Location $Root
docker compose -f docker-compose.hybrid.yml up -d
Pop-Location

Write-Host "==> 4/4 启动 Java 微服务 (新窗口)" -ForegroundColor Cyan
$env:MYSQL_PORT = "3307"
Start-Process cmd -ArgumentList "/k", "cd /d `"$Root\backend`" && start-all.bat"

Write-Host ""
Write-Host "部署完成!" -ForegroundColor Green
Write-Host "  前端:  http://localhost:9088"
Write-Host "  网关:  http://localhost:9080 (start-all.bat 启动后)"
Write-Host "  MySQL: localhost:3307"
