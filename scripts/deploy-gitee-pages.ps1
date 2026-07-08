# Deploy frontend/dist to Gitee Pages (gh-pages branch)
# Usage (from repo root): npm run deploy:gitee

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Frontend = Join-Path $Root 'frontend'
$Dist = Join-Path $Frontend 'dist'
$Work = Join-Path $Root '.pages-deploy'

# Gitee 项目页默认路径 = /仓库名/
$RepoName = 'paji-demo'
$Base = "/$RepoName/"

Write-Host "==> Building with base $Base"
Push-Location $Frontend
$env:VITE_BASE = $Base
npm run build
Remove-Item Env:VITE_BASE -ErrorAction SilentlyContinue
Pop-Location

if (-not (Test-Path (Join-Path $Dist 'index.html'))) {
  throw 'Build failed: frontend/dist/index.html not found'
}

# SPA fallback：未知路径回落到 index，避免直进 /live2d 404
Copy-Item (Join-Path $Dist 'index.html') (Join-Path $Dist '404.html') -Force

if (Test-Path $Work) { Remove-Item $Work -Recurse -Force }
New-Item -ItemType Directory -Path $Work | Out-Null

Push-Location $Work
git init -q
git checkout -b gh-pages
Copy-Item -Path (Join-Path $Dist '*') -Destination $Work -Recurse -Force
# nojekyll: avoid GitHub/Gitee ignoring underscored assets
New-Item -ItemType File -Path (Join-Path $Work '.nojekyll') -Force | Out-Null

git add -A
git -c user.name='paji-deploy' -c user.email='deploy@local' commit -m "deploy: gitee pages $(Get-Date -Format 'yyyy-MM-dd HH:mm')" | Out-Null

Write-Host '==> Pushing to origin gh-pages (force)'
git remote add origin 'https://gitee.com/joeyan3/paji-demo.git'
git push -f origin gh-pages

Pop-Location
Remove-Item $Work -Recurse -Force

Write-Host ''
Write-Host 'Done. Open Gitee -> Services -> Gitee Pages'
Write-Host '  Branch: gh-pages   Directory: /'
Write-Host "Demo URL: https://joeyan3.gitee.io/$RepoName/"
