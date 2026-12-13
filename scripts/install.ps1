<#
.SYNOPSIS
  Zero-cost Windows setup for Dailo using officially signed Node.js + Electron runtimes.
.DESCRIPTION
  Installs Dailo into %LOCALAPPDATA%\DailoApp, restores dependencies cleanly via npm,
  and creates Desktop & Start Menu shortcuts using the official Dailo icon (no unsigned binary wrapper).
#>
param(
  [string]$InstallDir = (Join-Path $env:LOCALAPPDATA "DailoApp"),
  [switch]$NoLaunch
)

$ErrorActionPreference = "Stop"

Write-Host "==> Checking Node.js runtime..." -ForegroundColor Cyan
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host "==> Installing OpenJS Node.js LTS via winget..." -ForegroundColor Cyan
    winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
  }
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js is required. Install Node.js LTS from https://nodejs.org and re-run."
  }
}

$ZipUrl = "https://github.com/BlueRustin/dailo/archive/refs/heads/main.zip"
$TmpZip = Join-Path $env:TEMP "dailo-source-main.zip"
$TmpExtract = Join-Path $env:TEMP "dailo-source-extract"

if (Test-Path $TmpZip) { Remove-Item $TmpZip -Force }
if (Test-Path $TmpExtract) { Remove-Item $TmpExtract -Recurse -Force }

Write-Host "==> Downloading Dailo open-source package from GitHub..." -ForegroundColor Cyan
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Invoke-WebRequest -Uri $ZipUrl -OutFile $TmpZip -UseBasicParsing
Expand-Archive -Path $TmpZip -DestinationPath $TmpExtract -Force

$ExtractedRoot = Join-Path $TmpExtract "dailo-main"
if (-not (Test-Path $ExtractedRoot)) {
  throw "Unexpected archive structure in downloaded zip."
}

if (-not (Test-Path $InstallDir)) {
  New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
}

Write-Host "==> Copying files to $InstallDir..." -ForegroundColor Cyan
Copy-Item -Path (Join-Path $ExtractedRoot "*") -Destination $InstallDir -Recurse -Force

Push-Location $InstallDir
try {
  Write-Host "==> Installing Electron runtime & dependencies..." -ForegroundColor Cyan
  npm ci --omit=dev
  if ($LASTEXITCODE -ne 0) {
    npm install --omit=dev
    if ($LASTEXITCODE -ne 0) { throw "npm dependency installation failed." }
  }
} finally {
  Pop-Location
}

$ElectronExe = Join-Path $InstallDir "node_modules\electron\dist\electron.exe"
$IconIco = Join-Path $InstallDir "build\icon.ico"
if (-not (Test-Path $ElectronExe)) {
  throw "Electron runtime not found at $ElectronExe."
}

Write-Host "==> Creating Desktop and Start Menu shortcuts..." -ForegroundColor Cyan
$WshShell = New-Object -ComObject WScript.Shell
$DesktopLnk = Join-Path ([Environment]::GetFolderPath("Desktop")) "Dailo.lnk"
$StartMenuLnk = Join-Path ([Environment]::GetFolderPath("Programs")) "Dailo.lnk"

foreach ($LnkPath in @($DesktopLnk, $StartMenuLnk)) {
  $Shortcut = $WshShell.CreateShortcut($LnkPath)
  $Shortcut.TargetPath = $ElectronExe
  $Shortcut.Arguments = "`"$InstallDir`""
  $Shortcut.WorkingDirectory = $InstallDir
  if (Test-Path $IconIco) { $Shortcut.IconLocation = "$IconIco,0" }
  $Shortcut.Description = "Dailo — Calm Desktop Focus Companion"
  $Shortcut.Save()
}

Remove-Item $TmpZip -Force -ErrorAction SilentlyContinue
Remove-Item $TmpExtract -Recurse -Force -ErrorAction SilentlyContinue

Write-Host "==> Dailo installed cleanly!" -ForegroundColor Green
if (-not $NoLaunch) {
  Start-Process -FilePath $ElectronExe -ArgumentList "`"$InstallDir`"" -WorkingDirectory $InstallDir
}
