# Dailo Data Access & Integration Guide (For Hermes Agent)

Dailo stores all focus telemetry, session logs, tasks, notes, and window usage locally in **human- and machine-readable files**. Hermes can read these files directly at any time—**even when the Dailo desktop app is closed** (such as a midnight or early-morning daily digest cron job).

---

## 1. Exact Data Locations (Windows)

Primary data directory (`%APPDATA%\rudi`):

```text
C:\Users\<USER>\AppData\Roaming\rudi\
├── dailo-state.json          # Master live state + daily history + tasks + streaks (atomic writes)
├── dailo-state.json.bak      # Automatic previous snapshot fallback
└── logs\
    ├── YYYY-MM-DD.jsonl      # Real-time append-only event stream (one JSON object per line)
    └── YYYY-MM-DD.log        # Human-readable daily audit log
```

Optional Obsidian / Markdown vault sync (if configured under Settings -> Daily Focus folder):

```text
<obsidianDir>\Daily Focus\YYYY-MM-DD.md
```

> **Read Safety:** `main.js` writes `dailo-state.json` via `writeStoreAtomic()` (`dailo-state.json.tmp` -> `renameSync`). Reading `dailo-state.json` (with `.bak` fallback on transient read error) never locks or corrupts Dailo.

---

## 2. Date Keys & Midnight Boundary Rules

Important distinction between the two stores when fetching **"yesterday from `00:00:00` to `23:59:59` local time"**:

| Store | Date Key / Filename Format | Example for Dec 5, 2026 | Timezone |
|---|---|---|---|
| `dailo-state.json` (`history`, `appUsage`, `sessionLogs[].dayKey`) | **Unpadded** `YYYY-M-D` | `"2026-12-5"` | Local OS clock |
| `logs/YYYY-MM-DD.jsonl` & `.log` | **Zero-padded** `YYYY-MM-DD` | `2026-12-05.jsonl` | Local OS clock |
| `Daily Focus/YYYY-MM-DD.md` | **Zero-padded** `YYYY-MM-DD` | `2026-12-05.md` | Local OS clock |

- Midnight rollover (`recordFocusTime`) splits elapsed seconds by local calendar day at `00:00:00`. Reading `history["YYYY-M-D"]` for yesterday gives everything recorded up to `23:59:59` yesterday.

---

## 3. Data Schema Reference

### A. `dailo-state.json` (Best for Morning Digest KPIs & Totals)

Key top-level fields:
- `goal` (`number`): Daily focus goal in hours (e.g. `4`).
- `activeSession` (`string`): Currently active workspace ID.
- `sessions` (`Array`): Workspaces (`id`, `name`, `tag`, `focusSec`, `pomos`, `subtasks`, `history`).
- `subtasks` (`Array`): Tasks in active workspace (`id`, `text`, `done`, `prio` `0..3`, `estRounds`, `actualSec`, `note`, `children`).
- `levelData` (`Object`): `{ streak, bestStreak, graceActive, level, xp, totalHours }`.
- `notes` (`Array`): Quick notes (`id`, `title`, `text`, `url`, `ts`, `folder`).

#### `history["YYYY-M-D"]`
```json
{
  "sec": 12600,
  "sessions": 5,
  "tasks": { "Mathematics": 7200, "Systems": 5400 },
  "items": { "Ch.4 Eigenvalues": 4500, "Async Refactor": 5400 },
  "hourly": { "9": 3000, "10": 4200, "15": 5400 },
  "modes": { "pomodoro": 10800, "stopwatch": 1800 },
  "bySession": { "default": 12600 }
}
```
> Note: Older historical entries may omit `items` or `modes` if created prior to v0.1 updates.

#### `sessionLogs[]` (Blocks >= 60s)
```json
{
  "id": "log_1797...",
  "dayKey": "2026-12-11",
  "tsStart": 1797001200000,
  "tsEnd": 1797004200000,
  "durSec": 3000,
  "mode": "pomodoro",
  "sessionId": "default",
  "sessionName": "Academics",
  "subject": "Mathematics",
  "taskTitle": "Ch.4 Eigenvalues",
  "completed": true,
  "rating": "deep"
}
```
- `rating`: `"deep" | "good" | "distracted"` (optional user tag from Session Log).

#### `appUsage["YYYY-M-D"]` (Windows Active Window Telemetry)
```json
{
  "Code": 6400,
  "Obsidian": 3100,
  "chrome": 1200
}
```

### B. `logs/YYYY-MM-DD.jsonl` (Best for Raw Chronological Audit)
Each line is valid JSON with:
- `timestamp`, `iso`, `event` (`TIMER_STARTED`, `TIMER_COMPLETED`, `TASK_CREATED`, `TASK_COMPLETED`, etc.), `project`, `activeTask`, and event-specific metadata.

---

## 4. Morning Digest Extractor Script (Python 3)

Hermes can execute this snippet to build yesterday's full `00:00 -> 23:59` structured summary (falls back to `.bak` automatically if `dailo-state.json` is busy):

```python
import json, os
from datetime import date, timedelta
from pathlib import Path

USER_DATA = Path(os.environ["APPDATA"]) / "rudi"
target = date.today() - timedelta(days=1)
unpadded_key = f"{target.year}-{target.month}-{target.day}"
padded_key = target.strftime("%Y-%m-%d")

def load_state():
    for name in ("dailo-state.json", "dailo-state.json.bak"):
        p = USER_DATA / name
        if p.exists():
            try:
                return json.loads(p.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                continue
    raise FileNotFoundError(f"No readable Dailo state in {USER_DATA}")

state = load_state()
day_hist = state.get("history", {}).get(unpadded_key, {})
logs = [x for x in state.get("sessionLogs", []) if x.get("dayKey") == unpadded_key]
apps = state.get("appUsage", {}).get(unpadded_key, {})

events_file = USER_DATA / "logs" / f"{padded_key}.jsonl"
events = []
if events_file.exists():
    events = [json.loads(line) for line in events_file.read_text(encoding="utf-8").splitlines() if line.strip()]

goal_hours = float(state.get("goal", 4) or 4)
total_sec = int(day_hist.get("sec", 0) or 0)

digest = {
    "date": padded_key,
    "focus_minutes": round(total_sec / 60, 1),
    "focus_hours": round(total_sec / 3600, 2),
    "goal_hours": goal_hours,
    "goal_completion_pct": round((total_sec / (goal_hours * 3600)) * 100),
    "completed_sessions": day_hist.get("sessions", 0),
    "streak": state.get("levelData", {}),
    "subjects_sec": day_hist.get("tasks", {}),
    "tasks_sec": day_hist.get("items", {}),
    "top_apps_sec": apps,
    "session_blocks": logs,
    "open_subtasks": [t for t in state.get("subtasks", []) if not t.get("done")],
    "event_count": len(events),
}
print(json.dumps(digest, indent=2, ensure_ascii=False))
```

---

## 5. Optional Live UI Pipe (When Dailo Is Running)

Dailo listens on the Windows named pipe `\\.\pipe\dailo-rudi-wake-pipe`:
- `openDashboard` — brings the main Dashboard to focus.
- `openQuickNote` — toggles the floating Quick Note window.
- Reading analytics data should **always use the disk files above** so scheduled morning digests succeed whether Dailo is open or closed.
