@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [Dailo] Node.js not found. Opening official Node.js LTS installer or winget...
  where winget >nul 2>nul
  if not errorlevel 1 (
    winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
  ) else (
    echo Please install Node.js LTS from https://nodejs.org and double-click this launcher again.
    pause
    exit /b 1
  )
)

if not exist "%~dp0node_modules\electron\dist\electron.exe" (
  echo [Dailo] First-time setup: installing signed Electron runtime...
  call npm install --omit=dev
  if errorlevel 1 (
    echo [Dailo] Setup failed. Check internet connection and try again.
    pause
    exit /b 1
  )
)

start "" "%~dp0node_modules\electron\dist\electron.exe" "%~dp0"
exit /b 0
