# Dailo

A calm, keyboard-first desktop focus OS and floating Pomodoro companion for students, engineers, and deep work.

## Install (Windows — 100% Free)

### Option A — Zero-SmartScreen Source Launch (Recommended on Fresh PCs)
Uses officially signed **Node.js (OpenJS)** and signed **Electron** directly — no unsigned `.exe` wrapper warning:

1. Download the repository ZIP (`Code -> Download ZIP`) or clone it:
   ```powershell
   git clone https://github.com/BlueRustin/dailo.git
   ```
2. Double-click **`Launch-Dailo.cmd`** inside the folder (installs dependencies on first run automatically and launches cleanly), or run the transparent setup script locally to create Desktop & Start Menu shortcuts:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1
   ```

### Option B — Pre-Built Windows Release (`.exe` / `.zip`)
1. Download `Dailo-Setup-<version>.exe` or `Dailo-<version>-win.zip` from [GitHub Releases](https://github.com/BlueRustin/dailo/releases/latest).
2. Because open-source `.exe` builds without a commercial Authenticode certificate show Windows SmartScreen ("Unknown publisher"), verify the hash against `SHA256SUMS.txt` and choose **More info → Run anyway** (Note: Windows 11 with strict *Smart App Control* enabled blocks all unsigned `.exe` installers — use **Option A** there).
3. All tasks, analytics history, milestones, notes, and custom audio live safely inside `%APPDATA%\rudi` — updates never overwrite your data.

### Free Code Signing Roadmap ($0 for Open Source)
Maintain zero SmartScreen friction on future `.exe` builds for free by applying for open-source signing via [SignPath Foundation](https://about.signpath.io/product/open-source) (free for MIT GitHub projects) or adding `CSC_LINK` / `CSC_KEY_PASSWORD` secrets to `.github/workflows/release.yml`.

## Highlights

- **Timer & Floating Pill**: Edge-dockable always-on-top mini widget with Pomodoro, Countdown, Continuous Loop (`∞`), and Break Banking (`5:1` flow credit).
- **Analytics Engine**: Daily Goal ring, Activity Heatmap, Trend & Trajectory vs Required Pace, Multi-Milestone deadline tracking, Cognitive Insights, and Export (JSON / CSV).
- **Quick Note & Obsidian Sync**: Instant hotkey Quick Note (`Ctrl+Alt+N` / `Alt+Shift+Q` / `N`) with colored folders and optional Obsidian Markdown export.
- **Command Palette**: `Ctrl+K` to start/pause, switch workspaces, pin tasks, jump views, check updates, or copy diagnostics.
- **Update Channel & Self-Healing Persistence**: `Stable` / `Beta` release channel picker in Settings, schema-versioned saves, rotating daily backups, and 1-click safety snapshot recovery.

## Run from Source

```bash
npm install
npm start
```

## Verification & Releasing

```bash
npm run check          # JS syntax, HTML script compiles, duplicate-ID audit, hygiene, unit tests
npm run test           # Unit tests only
npm run release:win    # Verify + build local Windows NSIS & Portable installers in dist/
npm run ship           # Pre-flight check + commit + sync cleanly to GitHub
```

To publish a GitHub Release automatically via CI:

```bash
npm version patch      # bumps version & creates vX.Y.Z tag (use vX.Y.Z-beta.1 for Beta channel)
git push origin main --follow-tags
```

## Storage & Data

- Runtime state, logs, and rolling backups live cleanly in `userData` (`%APPDATA%\rudi`).
- See [HERMES_INTEGRATION.md](HERMES_INTEGRATION.md) for local agent/digest consumption of Dailo's daily logs.
