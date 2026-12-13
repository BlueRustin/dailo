/* Self-healing persistence, schema migrations, rotating backups, and diagnostics for Dailo. */
const fs = require("fs");
const path = require("path");

const SCHEMA_VERSION = 2;
const MAX_DAILY_BACKUPS = 10;
const MAX_SNAPSHOTS = 6;
const MAX_CORRUPT_COPIES = 3;

function defaultUid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function migrateStorePayload(raw, { todayKey, uid = defaultUid } = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Invalid state payload: expected object");
  }

  const migratedFrom = Number.isFinite(raw.schemaVersion) ? raw.schemaVersion : 1;
  const out = { ...raw, schemaVersion: SCHEMA_VERSION };
  const dStr = typeof todayKey === "function" ? todayKey() : new Date().toISOString().slice(0, 10);

  if (!out.settings || typeof out.settings !== "object") out.settings = {};
  if (!["stable", "beta"].includes(out.settings.updateChannel)) {
    out.settings.updateChannel = "stable";
  }
  if (typeof out.settings.autoCheckUpdates !== "boolean") {
    out.settings.autoCheckUpdates = true;
  }

  if (!Array.isArray(out.notes)) out.notes = [];
  if (!Array.isArray(out.noteFolders)) out.noteFolders = [];
  if (!out.history || typeof out.history !== "object" || Array.isArray(out.history)) out.history = {};
  if (!out.appUsage || typeof out.appUsage !== "object" || Array.isArray(out.appUsage)) out.appUsage = {};
  if (!Array.isArray(out.sessionLogs)) out.sessionLogs = [];

  if (!Array.isArray(out.milestones)) {
    out.milestones = [];
    if (out.examDate) {
      out.milestones.push({
        id: "m_legacy",
        title: out.examLabel || "Deadline",
        date: out.examDate,
        targetHours: typeof out.examTargetHours === "number" && out.examTargetHours > 0 ? out.examTargetHours : 0,
        startDay: dStr,
        scopeType: "all",
        scopeId: "",
        done: false,
        createdAt: Date.now()
      });
    }
  }

  if (!Array.isArray(out.sessions) || out.sessions.length === 0) {
    const id = uid();
    out.sessions = [{
      id,
      name: "Focus session",
      task: typeof out.task === "string" ? out.task : "",
      subtasks: Array.isArray(out.subtasks) ? out.subtasks : [],
      pomos: 0,
      createdAt: Date.now()
    }];
    out.activeSession = id;
  }

  // Normalize legacy single-task sessions -> multi-task sessions
  out.sessions = out.sessions.map(sess => {
    const s = { ...sess };
    if (!s.history || typeof s.history !== "object") s.history = {};
    if (!Array.isArray(s.tasks)) {
      const subs = (Array.isArray(s.subtasks) ? s.subtasks : []).flatMap(st => {
        const flat = [{ t: st.t, done: !!st.done }];
        if (Array.isArray(st.kids)) {
          st.kids.forEach(k => flat.push({ t: k.t, done: !!k.done }));
        }
        return flat;
      });
      s.tasks = [{ id: uid(), name: s.task || "General", subtasks: subs }];
      s.activeTask = s.tasks[0].id;
      delete s.subtasks;
    }
    return s;
  });

  if (typeof out.loops !== "number" || out.loops < 2 || out.loops > 8) out.loops = 4;
  if (typeof out.goal !== "number" || out.goal < 0.5 || out.goal > 16) out.goal = 4;
  if (typeof out.breakBankSec !== "number" || out.breakBankSec < 0) out.breakBankSec = 0;
  out.breakBankSec = Math.min(3600, out.breakBankSec);

  return { data: out, migratedFrom };
}

function pruneMatchingFiles(dir, regex, keepCount) {
  try {
    const entries = fs.readdirSync(dir)
      .filter(name => regex.test(name))
      .map(name => {
        const fullPath = path.join(dir, name);
        let mtimeMs = 0;
        try { mtimeMs = fs.statSync(fullPath).mtimeMs; } catch (_) { }
        return { name, fullPath, mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);

    entries.slice(keepCount).forEach(entry => {
      try { fs.unlinkSync(entry.fullPath); } catch (_) { }
    });
  } catch (_) { }
}

function createStoreManager({ userDataDir, appVersion = "0.1.0", logLife = () => { }, todayKey }) {
  const storePath = path.join(userDataDir, "dailo-state.json");
  const bakPath = storePath + ".bak";
  const tmpPath = storePath + ".tmp";
  let lastDailySnapDay = "";

  const status = {
    healthy: true,
    schemaVersion: SCHEMA_VERSION,
    recoveredFrom: null,
    lastError: null,
    backupCount: 0,
    latestBackupName: null,
    latestBackupAt: null
  };

  function listBackups() {
    try {
      fs.mkdirSync(userDataDir, { recursive: true });
      const items = fs.readdirSync(userDataDir)
        .filter(name => (
          name === "dailo-state.json.bak" ||
          /^dailo-state\.daily-\d{4}-\d{1,2}-\d{1,2}\.bak$/.test(name) ||
          /^dailo-state\.pre-update-.+\.json$/.test(name) ||
          /^dailo-state\.snapshot-.+\.json$/.test(name)
        ))
        .map(name => {
          const fullPath = path.join(userDataDir, name);
          const stat = fs.statSync(fullPath);
          return {
            name,
            path: fullPath,
            size: stat.size,
            mtimeMs: stat.mtimeMs
          };
        })
        .filter(item => item.size > 0)
        .sort((a, b) => b.mtimeMs - a.mtimeMs);

      status.backupCount = items.length;
      status.latestBackupName = items[0] ? items[0].name : null;
      status.latestBackupAt = items[0] ? Math.round(items[0].mtimeMs) : null;
      return items;
    } catch (_) {
      return [];
    }
  }

  function writeAtomic(dataStr, { allowAnalyticsReset = false, hasTelemetry = false } = {}) {
    fs.mkdirSync(userDataDir, { recursive: true });
    try {
      if (!allowAnalyticsReset && fs.existsSync(storePath)) {
        const prevSize = fs.statSync(storePath).size;
        if (prevSize > 4096 && !hasTelemetry) {
          logLife(`writeAtomic BLOCKED empty overwrite of existing data (${prevSize} bytes)`);
          status.lastError = "Prevented accidental overwrite of non-empty save data.";
          return false;
        }
      }

      fs.writeFileSync(tmpPath, dataStr, "utf8");

      if (fs.existsSync(storePath)) {
        try { fs.copyFileSync(storePath, bakPath); } catch (_) { }
        const d = typeof todayKey === "function" ? todayKey() : new Date().toISOString().slice(0, 10);
        if (lastDailySnapDay !== d) {
          lastDailySnapDay = d;
          const dailyBak = path.join(userDataDir, `dailo-state.daily-${d}.bak`);
          if (!fs.existsSync(dailyBak)) {
            try {
              fs.copyFileSync(storePath, dailyBak);
              pruneMatchingFiles(userDataDir, /^dailo-state\.daily-\d{4}-\d{1,2}-\d{1,2}\.bak$/, MAX_DAILY_BACKUPS);
            } catch (_) { }
          }
        }
      }

      try {
        fs.renameSync(tmpPath, storePath);
      } catch (_) {
        fs.writeFileSync(storePath, dataStr, "utf8");
        try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch (__) { }
      }
      status.lastError = null;
      listBackups();
      return true;
    } catch (e) {
      status.lastError = e && e.message ? e.message : String(e);
      logLife("writeAtomic error: " + status.lastError);
      try {
        fs.writeFileSync(storePath, dataStr, "utf8");
        return true;
      } catch (_) {
        return false;
      }
    }
  }

  function createSnapshot(prefix, label = "") {
    try {
      if (!fs.existsSync(storePath)) return null;
      const safeLabel = String(label || appVersion || "manual")
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .slice(0, 32);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const fileName = `dailo-state.${prefix}-${safeLabel}-${stamp}.json`;
      const dest = path.join(userDataDir, fileName);
      fs.copyFileSync(storePath, dest);
      pruneMatchingFiles(userDataDir, new RegExp(`^dailo-state\\.${prefix}-.+\\.json$`), MAX_SNAPSHOTS);
      listBackups();
      logLife(`Created ${prefix} snapshot: ${fileName}`);
      return dest;
    } catch (e) {
      logLife(`createSnapshot(${prefix}) error: ${e.message}`);
      return null;
    }
  }

  function createPreUpdateSnapshot(targetVersion = "") {
    return createSnapshot("pre-update", targetVersion || appVersion);
  }

  function createManualSnapshot(label = "manual") {
    return createSnapshot("snapshot", label);
  }

  function parseCandidate(filePath) {
    const text = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    return JSON.parse(text);
  }

  function readWithRecovery() {
    listBackups();

    if (!fs.existsSync(storePath) && !fs.existsSync(bakPath) && status.backupCount === 0) {
      return { raw: null, isFirstRun: true, status: { ...status } };
    }

    if (fs.existsSync(storePath)) {
      try {
        const raw = parseCandidate(storePath);
        status.healthy = true;
        status.recoveredFrom = null;
        status.lastError = null;
        return { raw, isFirstRun: false, status: { ...status } };
      } catch (primaryErr) {
        status.healthy = false;
        status.lastError = `Primary save unreadable: ${primaryErr.message}`;
        logLife(status.lastError);
        try {
          const corruptCopy = path.join(userDataDir, `dailo-state.corrupt-${Date.now()}.json`);
          fs.copyFileSync(storePath, corruptCopy);
          pruneMatchingFiles(userDataDir, /^dailo-state\.corrupt-\d+\.json$/, MAX_CORRUPT_COPIES);
        } catch (_) { }
      }
    }

    // Fallback chain: newest valid backup (.bak, daily, snapshot, pre-update)
    const candidates = listBackups();
    for (const c of candidates) {
      try {
        const raw = parseCandidate(c.path);
        status.healthy = false;
        status.recoveredFrom = c.name;
        logLife(`Auto-recovered state from backup: ${c.name}`);
        return { raw, isFirstRun: false, status: { ...status } };
      } catch (_) { }
    }

    status.healthy = false;
    status.recoveredFrom = null;
    return { raw: null, isFirstRun: false, status: { ...status } };
  }

  function readNewestBackupPayload() {
    const backups = listBackups();
    for (const b of backups) {
      try {
        const raw = parseCandidate(b.path);
        return { name: b.name, mtimeMs: b.mtimeMs, raw };
      } catch (_) { }
    }
    return null;
  }

  function collectDiagnostics(state) {
    const readTail = (filePath, maxLines = 25) => {
      try {
        if (!fs.existsSync(filePath)) return [];
        return fs.readFileSync(filePath, "utf8").trim().split(/\r?\n/).slice(-maxLines);
      } catch (_) { return []; }
    };

    const logs = Array.isArray(state?.sessionLogs) ? state.sessionLogs.length : 0;
    const histDays = state?.history ? Object.keys(state.history).length : 0;
    const sessions = Array.isArray(state?.sessions) ? state.sessions.length : 0;
    const milestones = Array.isArray(state?.milestones) ? state.milestones.length : 0;

    return {
      appVersion,
      platform: process.platform,
      arch: process.arch,
      electronVersion: process.versions.electron,
      nodeVersion: process.versions.node,
      schemaVersion: SCHEMA_VERSION,
      storageStatus: { ...status },
      backups: listBackups().map(b => ({ name: b.name, size: b.size, modified: new Date(b.mtimeMs).toISOString() })),
      telemetryCounts: { sessions, historyDays: histDays, sessionLogs: logs, milestones },
      recentLifecycle: readTail(path.join(userDataDir, "lifecycle.log"), 25),
      recentCrash: readTail(path.join(userDataDir, "crash.log"), 20)
    };
  }

  return {
    SCHEMA_VERSION,
    storePath,
    bakPath,
    writeAtomic,
    readWithRecovery,
    listBackups,
    readNewestBackupPayload,
    createPreUpdateSnapshot,
    createManualSnapshot,
    collectDiagnostics,
    getStatus: () => ({ ...status })
  };
}

module.exports = {
  SCHEMA_VERSION,
  migrateStorePayload,
  createStoreManager
};
