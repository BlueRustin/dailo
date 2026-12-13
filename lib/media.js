/* Media library, Windows SMTC daemon, and foreground app tracker for Dailo. */
const fs = require("fs");
const path = require("path");
const https = require("https");
const { spawn } = require("child_process");

function ensureUserDataAssets(rootDir, userDataDir, dirType) {
  const targetDir = path.join(userDataDir, dirType);
  const srcDir = path.join(rootDir, "renderer", "assets", dirType);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
    try {
      if (fs.existsSync(srcDir)) {
        fs.readdirSync(srcDir).forEach(f => {
          fs.copyFileSync(path.join(srcDir, f), path.join(targetDir, f));
        });
      }
    } catch (e) { console.error("Asset copy error:", e); }
  }
  return targetDir;
}

function isBrowserAppIcon(appName, base64Str) {
  if (!base64Str) return false;
  if (!/brave|chrome|msedge|edge|firefox|opera/i.test(appName || "")) return false;
  try {
    const raw = base64Str.replace(/^data:image\/[^;]+;base64,/, "");
    const buf = Buffer.from(raw.slice(0, 48), "base64");
    if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      if (w === h && w <= 256) return true;
    }
  } catch (_) { }
  return false;
}

function createMediaManager({ rootDir, userDataDir, app, state, persist, broadcast, logLife, today, isFocusing, onAppUsageTick }) {
  const MUSIC_DIR = ensureUserDataAssets(rootDir, userDataDir, "music");
  const COVERS_DIR = ensureUserDataAssets(rootDir, userDataDir, "covers");

  function scanMusic() {
    try {
      const files = fs.readdirSync(MUSIC_DIR).filter(f => /\.(mp3|m4a|mp4|ogg|wav|flac)$/i.test(f)).sort();
      state.player.tracks = files.map(f => {
        const base = f.replace(/\.[^.]+$/, "");
        const parts = base.split(" - ");
        return {
          file: f,
          artist: parts.length > 1 ? parts[0] : "Library",
          name: parts.length > 1 ? parts.slice(1).join(" - ") : base
        };
      });
      if (state.player.idx >= state.player.tracks.length) state.player.idx = 0;
    } catch (_) { state.player.tracks = []; }
  }

  function scanCovers() {
    try {
      fs.mkdirSync(COVERS_DIR, { recursive: true });
      const files = fs.readdirSync(COVERS_DIR).filter(f => /\.(jpg|jpeg|png|webp|gif)$/i.test(f)).sort();
      state.player.covers = files;
      if (!files.length) { state.player.coverIdx = 0; return; }
      if (!Number.isInteger(state.player.coverIdx) || state.player.coverIdx >= files.length || state.player.coverIdx < 0) {
        state.player.coverIdx = 0;
      }
    } catch (_) { state.player.covers = []; }
  }

  let mediaDaemonProc = null;
  let trackerProcess = null;
  const ytThumbCache = new Map();
  let fetchingYtTrack = null;

  function sendMediaCommand(cmd) {
    if (!cmd) return false;
    const cleanCmd = String(cmd).trim();
    const cmdFile = path.join(rootDir, "lib", ".media_cmd");
    try {
      fs.writeFileSync(cmdFile, cleanCmd, "utf8");
      logLife("sendMediaCommand: " + cleanCmd);
      return true;
    } catch (e) {
      logLife("sendMediaCommand file write error: " + e.message);
    }

    const scriptPath = path.join(rootDir, "lib", "get-media.ps1");
    if (fs.existsSync(scriptPath)) {
      try {
        spawn("powershell.exe", ["-ExecutionPolicy", "Bypass", "-NoProfile", "-File", scriptPath, "-action", cleanCmd], {
          windowsHide: true,
          detached: true,
          stdio: "ignore"
        }).unref();
        return true;
      } catch (err) {
        logLife("sendMediaCommand spawn fallback error: " + err.message);
      }
    }
    return false;
  }

  function resolveMissingThumbnail(media) {
    if (!media || !media.active || !media.title) return;
    const key = `${media.title}|${media.artist || ""}`.trim();

    if (media.thumbnail && isBrowserAppIcon(media.app, media.thumbnail)) {
      media.thumbnail = "";
    }

    if (media.thumbnail) {
      if (ytThumbCache.size > 200) ytThumbCache.clear();
      ytThumbCache.set(key, media.thumbnail);
      return;
    }

    if (ytThumbCache.has(key)) {
      const cached = ytThumbCache.get(key);
      if (cached) {
        media.thumbnail = cached;
        return;
      }
    }

    if (fetchingYtTrack === key) return;
    fetchingYtTrack = key;

    const searchTerm = `${media.title} ${media.artist || ""}`.trim();
    const query = encodeURIComponent(searchTerm);

    try {
      const req = https.get(`https://www.youtube.com/results?search_query=${query}`, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
      }, (res) => {
        let html = "";
        res.on("data", chunk => {
          html += chunk;
          const match = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
          if (match) {
            try { req.destroy(); } catch (_) { }
            const thumbUrl = `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg`;
            ytThumbCache.set(key, thumbUrl);
            fetchingYtTrack = null;
            if (state.systemMedia && `${state.systemMedia.title}|${state.systemMedia.artist || ""}`.trim() === key && (!state.systemMedia.thumbnail || isBrowserAppIcon(state.systemMedia.app, state.systemMedia.thumbnail))) {
              state.systemMedia.thumbnail = thumbUrl;
              broadcast();
            }
          }
        });
        res.on("end", () => { fetchingYtTrack = null; });
      });
      req.on("error", () => { fetchingYtTrack = null; });
    } catch (_) {
      fetchingYtTrack = null;
    }
  }

  function startMediaDaemon() {
    if (process.platform !== "win32") return;
    if (mediaDaemonProc) return;
    const scriptPath = path.join(rootDir, "lib", "media-daemon.ps1");
    if (!fs.existsSync(scriptPath)) {
      logLife("media-daemon.ps1 not found at: " + scriptPath);
      return;
    }

    try {
      logLife("Starting media-daemon.ps1...");
      mediaDaemonProc = spawn("powershell.exe", ["-ExecutionPolicy", "Bypass", "-NoProfile", "-File", scriptPath], {
        stdio: ["pipe", "pipe", "pipe"],
        windowsHide: true
      });

      let buffer = "";
      mediaDaemonProc.stdout.on("data", (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop();
        let updated = false;

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("{")) continue;
          try {
            const data = JSON.parse(trimmed);
            state.systemMedia = data;
            resolveMissingThumbnail(state.systemMedia);
            updated = true;
          } catch (_) { }
        }

        if (updated) broadcast();
      });

      mediaDaemonProc.stderr.on("data", (chunk) => {
        logLife("mediaDaemon stderr: " + chunk.toString().trim());
      });

      mediaDaemonProc.on("exit", (code) => {
        logLife("mediaDaemonProc exited with code: " + code);
        mediaDaemonProc = null;
        if (!app.isQuiting) {
          setTimeout(startMediaDaemon, 2500);
        }
      });
    } catch (err) {
      logLife("startMediaDaemon exception: " + err.message);
    }
  }

  function startAppTracker() {
    if (process.platform !== "win32") return;
    if (trackerProcess) return;
    try {
      const script = `
Add-Type @"
  using System;
  using System.Runtime.InteropServices;
  using System.Text;
  public class Win32 {
    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
  }
"@
while ($true) {
  $hwnd = [Win32]::GetForegroundWindow()
  if ($hwnd -ne [IntPtr]::Zero) {
    [uint]$pid = 0
    [Win32]::GetWindowThreadProcessId($hwnd, [ref]$pid) | Out-Null
    if ($pid -ne 0) {
      $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
      if ($process) { Write-Host $process.ProcessName }
    }
  }
  Start-Sleep -Milliseconds 2000
}
`;
      trackerProcess = spawn("powershell", ["-NoProfile", "-Command", script], { windowsHide: true });
      trackerProcess.on("error", (err) => logLife("trackerProcess error: " + err.message));

      let buffer = "";
      let lastAppUsagePersist = Date.now();
      let lastAppUsageBroadcast = 0;
      trackerProcess.stdout.on("data", (data) => {
        buffer += data.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop();
        // Record foreground app usage strictly while a focus session is actively running
        if (typeof isFocusing === "function" && !isFocusing()) return;
        let updated = false;
        for (const line of lines) {
          const appName = line.trim();
          if (appName) {
            const d = today();
            if (!state.appUsage) state.appUsage = {};
            if (!state.appUsage[d]) state.appUsage[d] = {};
            state.appUsage[d][appName] = (state.appUsage[d][appName] || 0) + 2;
            updated = true;
          }
        }
        const now = Date.now();
        if (updated && (now - lastAppUsageBroadcast >= 6000)) {
          lastAppUsageBroadcast = now;
          if (typeof onAppUsageTick === "function") onAppUsageTick();
        }
        if (updated && (now - lastAppUsagePersist >= 60000)) {
          lastAppUsagePersist = now;
          persist();
        }
      });
    } catch (err) {
      logLife("startAppTracker exception: " + err.message);
    }
  }

  function startWatchers() {
    let lastCoverRotate = Date.now();
    setInterval(() => {
      if (!state.player.covers || !state.player.covers.length) return;
      if (Date.now() - lastCoverRotate >= 60000) {
        const cur = Number.isInteger(state.player.coverIdx) ? state.player.coverIdx : 0;
        state.player.coverIdx = (cur + 1) % state.player.covers.length;
        lastCoverRotate = Date.now();
        broadcast();
      }
    }, 10000);

    let scanMusicT = null;
    let scanCoversT = null;
    try {
      fs.mkdirSync(MUSIC_DIR, { recursive: true });
      fs.watch(MUSIC_DIR, () => {
        clearTimeout(scanMusicT);
        scanMusicT = setTimeout(() => { scanMusic(); persist(); broadcast(); }, 300);
      });
    } catch (_) { }
    try {
      fs.mkdirSync(COVERS_DIR, { recursive: true });
      fs.watch(COVERS_DIR, () => {
        clearTimeout(scanCoversT);
        scanCoversT = setTimeout(() => { scanCovers(); persist(); broadcast(); }, 300);
      });
    } catch (_) { }
  }

  function stopAll() {
    if (trackerProcess) {
      try { trackerProcess.kill(); } catch (_) { }
      trackerProcess = null;
    }
    if (mediaDaemonProc) {
      try { mediaDaemonProc.kill(); } catch (_) { }
      mediaDaemonProc = null;
    }
  }

  return {
    MUSIC_DIR,
    COVERS_DIR,
    scanMusic,
    scanCovers,
    sendMediaCommand,
    startMediaDaemon,
    startAppTracker,
    startWatchers,
    stopAll
  };
}

module.exports = {
  createMediaManager
};
