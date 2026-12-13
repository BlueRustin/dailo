# Dailo

A calm, keyboard-first desktop focus OS and floating Pomodoro companion for students, engineers, and deep work.

## Install (Windows)

**Option A — One-line PowerShell quick install** (downloads & launches the latest signed installer automatically):

```powershell
irm https://raw.githubusercontent.com/BlueRustin/dailo/main/scripts/install.ps1 | iex
```

**Option B — Direct `.exe` download**:

1. Download the latest release from [GitHub Releases](https://github.com/BlueRustin/dailo/releases/latest):
   - **Recommended:** `Dailo-Setup-<version>.exe` — fast per-user installer with Desktop/Start Menu shortcuts and automatic in-app updates (**Stable** & **Beta** channels).
   - **No-install Portable:** `Dailo-Portable-<version>.exe` — single standalone executable you can run anywhere with zero install.
2. All tasks, analytics history, milestones, notes, and custom audio live safely inside `%APPDATA%\rudi` — **updates never overwrite your data**, and Dailo creates automatic pre-update snapshots before restarting.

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
