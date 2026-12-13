param(
  [string]$Message = "",
  [switch]$NoPull,
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Push-Location $RepoRoot

try {
  Write-Host "==> Running pre-flight checks (npm run check)..." -ForegroundColor Cyan
  & node (Join-Path $RepoRoot "scripts\check.js")
  if ($LASTEXITCODE -ne 0) {
    throw "Pre-flight check failed. Fix reported issues before syncing."
  }

  # Block accidental commit of secrets or oversized artifacts
  $blockedPatterns = @('^\.env', '\.pem$', '\.key$', '^crash\.log$', '^lifecycle\.log$')
  $statusLines = @(& git status --porcelain)
  foreach ($line in $statusLines) {
    if (-not $line) { continue }
    $relPath = $line.Substring(3).Trim().Trim('"')
    foreach ($pat in $blockedPatterns) {
      if ($relPath -match $pat) {
        throw "Blocked sensitive or log file from sync: $relPath"
      }
    }
    $fullPath = Join-Path $RepoRoot $relPath
    if ((Test-Path $fullPath -PathType Leaf) -and ((Get-Item $fullPath).Length -gt 10MB)) {
      throw "File exceeds 10 MB limit ($relPath). Move to release assets or .gitignore."
    }
  }

  if ($statusLines.Count -gt 0) {
    if (-not $Message) {
      $Message = Read-Host "Commit message (e.g. feat: refine analytics tooltips)"
    }
    if (-not $Message.Trim()) {
      throw "Commit message cannot be empty when changes exist."
    }

    if ($DryRun) {
      Write-Host "[DryRun] Would stage all changes and commit: $Message" -ForegroundColor Yellow
    } else {
      & git add -A
      & git commit -m $Message
      if ($LASTEXITCODE -ne 0) { throw "git commit failed." }
    }
  } else {
    Write-Host "==> Working tree clean; checking remote sync..." -ForegroundColor Green
  }

  $branch = (& git rev-parse --abbrev-ref HEAD).Trim()
  $remoteUrl = (& git remote get-url origin 2>$null)
  if (-not $remoteUrl) {
    Write-Host ""
    Write-Host "Local commit ready on branch '$branch', but no 'origin' remote is configured yet." -ForegroundColor Yellow
    Write-Host "Run once after creating your GitHub repo:" -ForegroundColor Yellow
    Write-Host "  git remote add origin https://github.com/<your-username>/dailo.git" -ForegroundColor White
    Write-Host "  git push -u origin $branch" -ForegroundColor White
    exit 0
  }

  if (-not $NoPull -and -not $DryRun) {
    $hasUpstream = (& git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>$null)
    if ($hasUpstream) {
      Write-Host "==> Pulling latest remote commits with rebase..." -ForegroundColor Cyan
      & git pull --rebase --autostash origin $branch
      if ($LASTEXITCODE -ne 0) { throw "git pull --rebase failed. Resolve conflicts cleanly and re-run." }
    }
  }

  if ($DryRun) {
    Write-Host "[DryRun] Would push branch '$branch' to origin ($remoteUrl)" -ForegroundColor Yellow
  } else {
    Write-Host "==> Pushing '$branch' to $remoteUrl..." -ForegroundColor Cyan
    & git push -u origin $branch
    if ($LASTEXITCODE -ne 0) { throw "git push failed." }
    Write-Host "==> Synced cleanly to GitHub!" -ForegroundColor Green
  }
} finally {
  Pop-Location
}
