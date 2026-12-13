param(
  [switch]$Portable,
  [switch]$Silent
)

$ErrorActionPreference = "Stop"
$Repo = "BlueRustin/dailo"
$ApiUrl = "https://api.github.com/repos/$Repo/releases/latest"

Write-Host "==> Fetching latest Dailo release from GitHub..." -ForegroundColor Cyan
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Release = Invoke-RestMethod -Uri $ApiUrl -Headers @{ "User-Agent" = "Dailo-Installer" }

$Pattern = if ($Portable) { "^Dailo-Portable-.*\.exe$" } else { "^Dailo-Setup-.*\.exe$" }
$Asset = $Release.assets | Where-Object { $_.name -match $Pattern } | Select-Object -First 1

if (-not $Asset) {
  throw "No matching release asset found for pattern '$Pattern' in $($Release.tag_name)."
}

$DestDir = if ($Portable) {
  Join-Path ([Environment]::GetFolderPath("Desktop")) "Dailo"
} else {
  $env:TEMP
}
if (-not (Test-Path $DestDir)) { New-Item -ItemType Directory -Path $DestDir -Force | Out-Null }

$OutFile = Join-Path $DestDir $Asset.name
Write-Host "==> Downloading $($Asset.name) ($($Release.tag_name))..." -ForegroundColor Cyan
Invoke-WebRequest -Uri $Asset.browser_download_url -OutFile $OutFile -UseBasicParsing

if (-not (Test-Path $OutFile) -or (Get-Item $OutFile).Length -lt 1MB) {
  throw "Download verification failed for $OutFile."
}

Write-Host "==> Verified! Launching $($Asset.name)..." -ForegroundColor Green
if (-not $Portable -and $Silent) {
  Start-Process -FilePath $OutFile -ArgumentList "/S" -Wait
  Write-Host "==> Dailo $($Release.tag_name) installed cleanly!" -ForegroundColor Green
} else {
  Start-Process -FilePath $OutFile
}
