# Deploy frontend/dist to Tencent CloudBase Static Hosting
# Prereq: tcb login done once
# Usage: npm run deploy:cloudbase -- <envId>
# Example: npm run deploy:cloudbase -- paji-xxxx

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Frontend = Join-Path $Root 'frontend'
$Dist = Join-Path $Frontend 'dist'
$EnvId = $args[0]

if (-not $EnvId) {
  Write-Host 'Usage: npm run deploy:cloudbase -- <环境ID>'
  Write-Host '环境ID 在云开发控制台顶部可见，形如 paji-1gxxxx'
  exit 1
}

Write-Host '==> Building (base=/)'
Push-Location $Frontend
Remove-Item Env:VITE_BASE -ErrorAction SilentlyContinue
npm run build
Pop-Location

if (-not (Test-Path (Join-Path $Dist 'index.html'))) {
  throw 'Build failed'
}

Copy-Item (Join-Path $Dist 'index.html') (Join-Path $Dist '404.html') -Force

Write-Host "==> Deploying to CloudBase env: $EnvId"
npx --yes -p @cloudbase/cli tcb hosting deploy $Dist -e $EnvId

Write-Host ''
Write-Host '完成后到控制台查看默认域名：'
Write-Host 'https://console.cloud.tencent.com/tcb'
