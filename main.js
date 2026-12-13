/* Dailo — floating Pomodoro desktop buddy. */
const fs = require("fs");
const path = require("path");

const { app, BrowserWindow, Tray, Menu, ipcMain, globalShortcut, nativeImage, Notification, screen, dialog, shell, clipboard, powerMonitor } = require("electron");
const zlib = require("zlib");
const net = require("net");
const {
  dayKey,
  getActiveItemLabel,
  recordFocusTime: engineRecordFocusTime,
  recordSessionCompleted: engineRecordSessionCompleted,
  recordBreakTime: engineRecordBreakTime,
  appendSessionLog: engineAppendSessionLog,
  tagSessionLog: engineTagSessionLog,
  addManualSessionLog: engineAddManualSessionLog,
  deleteSessionLog: engineDeleteSessionLog,
  calculateFocusSummary: engineCalculateFocusSummary,
  parseTaskInput,
  formatDailyFocusMarkdown,
  reorderListItem,
  computeMilestonesSummary
} = require("./lib/analytics-engine");
const { initProcessLogging, createActivityLogger } = require("./lib/logger");
const { createMediaManager } = require("./lib/media");
const { createStoreManager, migrateStorePayload, SCHEMA_VERSION } = require("./lib/store-manager");
const { createUpdateManager, RELEASES_URL } = require("./lib/updater");

// Preserve existing APPDATA\rudi storage path while allowing isolated test directories via DAILO_USER_DATA_DIR
const USER_DATA_DIR = process.env.DAILO_USER_DATA_DIR
  ? path.resolve(process.env.DAILO_USER_DATA_DIR)
  : path.join(app.getPath("appData"), "rudi");
app.setPath("userData", USER_DATA_DIR);
app.name = "Dailo";
app.setAppUserModelId("com.dailo.app");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");

const { logCrash, logLife } = initProcessLogging(USER_DATA_DIR);

let widgetWin = null;
let dashWin = null;
let quickNoteWin = null;
let tray = null;

let dashNormalBounds = null;
let dashIsMaxed = false;

function toggleDashMax() {
  if (!dashWin || dashWin.isDestroyed()) return;
  if (dashIsMaxed || dashWin.isMaximized()) {
    dashIsMaxed = false;
    try {
      if (dashWin.isMaximized()) dashWin.unmaximize();
    } catch (e) { }
    if (dashNormalBounds) {
      dashWin.setBounds(dashNormalBounds);
    } else {
      const wa = screen.getDisplayMatching(dashWin.getBounds()).workArea;
      const dw = Math.min(1280, wa.width - 30);
      const dh = Math.min(840, wa.height - 30);
      dashWin.setBounds({
        x: wa.x + Math.floor((wa.width - dw) / 2),
        y: wa.y + Math.floor((wa.height - dh) / 2),
        width: dw,
        height: dh
      });
    }
    try { dashWin.webContents.send("view", { dashMax: false }); } catch (e) { }
  } else {
    dashNormalBounds = dashWin.getBounds();
    dashIsMaxed = true;
    const wa = screen.getDisplayMatching(dashNormalBounds).workArea;
    dashWin.setBounds(wa);
    try { dashWin.webContents.send("view", { dashMax: true }); } catch (e) { }
  }
}

/* ---------------- state ---------------- */
const state = {
  theme: "dark",                       // dark | light
  mode: "pomodoro",                    // pomodoro | countdown | tracking
  phase: "focus",                      // focus | short | long
  running: false,
  remaining: 25 * 60,
  durations: { focus: 25 * 60, short: 5 * 60, long: 15 * 60, countdown: 10 * 60 },
  session: 1,
  loops: 4,
  task: "",
  subtasks: [],
  tasks: [],                           // active session's tasks: [{id,name,subtasks:[{t,done}]}]
  activeTask: null,
  activeSubtaskId: null,
  stats: { day: today(), sessionsToday: 0, focusSecToday: 0 },
  musicPlaying: false,
  clockStyle: "dots",                  // dots | flip | text | seg
  settings: {
    notify: true,
    sound: true,
    tick: false,
    autoFlow: false,
    obsidianDir: "",
    soundProfile: "zen",
    soundProfileFocus: "zen",
    soundProfileBreak: "chime",
    customSounds: { focus: null, break: null },
    autoBacklog: true,
    updateChannel: "stable",
    autoCheckUpdates: true,
    notifyFocusTitle: "Focus complete",
    notifyFocusBody: "Nice work — break time.",
    notifyBreakTitle: "Break over",
    notifyBreakBody: "Back to it."
  },
  notes: [],
  noteFolders: [],                     // [{ id, name, createdAt }]
  history: {},                         // "YYYY-M-D" -> { sec, sessions }
  player: { tracks: [], idx: 0, playing: false, pos: 0, dur: 0, shuffle: false, repeat: false, vol: 0.85, seekN: 0, seekPos: 0 },
  sessions: [],                        // [{ id, name, task, subtasks, pomos, createdAt }]
  activeSession: null,
  appUsage: {},                        // "YYYY-M-D" -> { "Code": 300, "chrome": 500 }
  goal: 4,                             // daily focus goal, hours
  examDate: null,                      // legacy mirror of nearest active milestone
  examTargetHours: 40,
  examLabel: "",
  milestones: [],                      // [{ id, title, date, targetHours, startDay, scopeType, scopeId, done }]
  breakBankSec: 0,
  pendingCheckin: null,
  sessionLogs: [],                     // [{ id, tsStart, tsEnd, durSec, mode, sessionId, sessionName, subject, taskTitle, completed }]
  systemMedia: {
    active: false,
    app: "",
    rawApp: "",
    title: "",
    artist: "",
    album: "",
    status: "Stopped",
    canPlay: false,
    canPause: false,
    canNext: false,
    canPrev: false,
    thumbnail: ""
  }
};

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function sanitizeActiveSubtask() {
  if (!state.activeSubtaskId) return;
  const subs = Array.isArray(state.subtasks) ? state.subtasks : [];
  const match = subs.find(st => st && st.id === state.activeSubtaskId && !st.done);
  if (!match) state.activeSubtaskId = null;
}

function syncActiveTask() {
  if (!Array.isArray(state.tasks)) state.tasks = [];
  let t = state.tasks.find(x => x.id === state.activeTask) || state.tasks[0];
  if (!t) { t = { id: uid(), name: "General", subtasks: [] }; state.tasks.push(t); }
  state.activeTask = t.id;
  state.task = t.name;
  state.subtasks = t.subtasks || (t.subtasks = []); // working set IS the task's array
  sanitizeActiveSubtask();
}

function snapshotActive() {
  const s = state.sessions.find(x => x.id === state.activeSession);
  if (s) {
    const at = state.tasks.find(x => x.id === state.activeTask);
    s.tasks = state.tasks;
    s.activeTask = state.activeTask;
    s.task = at ? at.name : ""; // legacy display field for session lists
  }
}

function today() {
  return dayKey(new Date());
}

/* ---------------- daily activity, obsidian & media managers ---------------- */
function getActiveSessionName() {
  const as = Array.isArray(state.sessions) ? state.sessions.find(x => x.id === state.activeSession) : null;
  return as ? as.name : "Default Session";
}

function getActiveTaskName() {
  const at = Array.isArray(state.tasks) ? state.tasks.find(x => x.id === state.activeTask) : null;
  return at ? at.name : (state.task || "General");
}

const {
  logsDir: USERDATA_LOGS_DIR,
  getFormattedDate,
  getFormattedTime,
  logActivity,
  syncNoteToObsidian,
  syncFocusLogToMarkdown,
  fetchNoteTitle
} = createActivityLogger({
  userDataDir: USER_DATA_DIR,
  state,
  getActiveSessionName,
  getActiveTaskName,
  formatDailyFocusMarkdown,
  persist: () => persist(),
  broadcast: () => broadcast()
});

const {
  MUSIC_DIR,
  COVERS_DIR,
  scanMusic,
  scanCovers,
  sendMediaCommand,
  startMediaDaemon,
  startAppTracker,
  startWatchers,
  stopAll: stopMediaServices
} = createMediaManager({
  rootDir: __dirname,
  userDataDir: USER_DATA_DIR,
  app,
  state,
  persist: () => persist(),
  broadcast: () => broadcast(),
  logLife,
  today,
  isFocusing: () => Boolean(state.running && (state.mode !== "pomodoro" || state.phase === "focus")),
  onAppUsageTick: () => {
    if (dashWin && !dashWin.isDestroyed() && dashWin.isVisible()) {
      dashWin.webContents.send("state", buildBroadcastPayload());
    }
  }
});

/* ---------------- persistence & self-healing store ---------------- */
let registeredShortcuts = { widget: [], toggle: [], quickNote: [] };
let saveT = null;
let widgetPos = null;
let widgetSize = null;
let allowAnalyticsReset = false;

const storeManager = createStoreManager({
  userDataDir: USER_DATA_DIR,
  appVersion: app.getVersion(),
  logLife,
  todayKey: today
});

const updateManager = createUpdateManager({
  app,
  state,
  persist: () => persist(),
  flushPersist: () => flushPersist(),
  broadcast: () => broadcast(),
  logLife,
  storeManager,
  onBeforeInstall: () => {
    app.isQuiting = true;
    try { flushActiveBlock(false); } catch (_) { }
  }
});

let storageStatus = storeManager.getStatus();

function statePayload() {
  snapshotActive();
  return JSON.stringify({
    schemaVersion: SCHEMA_VERSION,
    theme: state.theme,
    clockStyle: state.clockStyle,
    task: state.task,
    subtasks: state.subtasks,
    durations: state.durations,
    stats: state.stats,
    settings: state.settings,
    loops: state.loops,
    notes: state.notes,
    noteFolders: state.noteFolders,
    history: state.history,
    sessions: state.sessions,
    activeSession: state.activeSession,
    activeSubtaskId: state.activeSubtaskId || null,
    goal: state.goal,
    examDate: state.examDate,
    examTargetHours: state.examTargetHours || 40,
    examLabel: state.examLabel || "",
    milestones: state.milestones || [],
    milestoneSummary: buildMilestonesView(),
    breakBankSec: state.breakBankSec || 0,
    pendingCheckin: (state.pendingCheckin && (Date.now() - state.pendingCheckin.createdAt < 600000)) ? state.pendingCheckin : null,
    shortcuts: registeredShortcuts,
    appUsage: state.appUsage,
    musicDir: MUSIC_DIR,
    coversDir: COVERS_DIR,
    playerPrefs: { idx: state.player.idx, coverIdx: state.player.coverIdx, shuffle: state.player.shuffle, repeat: state.player.repeat, vol: state.player.vol },
    widgetPos,
    widgetSize,
    dock: { docked: dock.docked, y: dock.y, freeSize: dock.freeSize },
    sessionLogs: state.sessionLogs || [],
    streakData: getFocusSummary()
  });
}

function writeStoreAtomic(dataStr) {
  const hasHist = Object.keys(state.history || {}).length > 0;
  const hasLogs = Array.isArray(state.sessionLogs) && state.sessionLogs.length > 0;
  storeManager.writeAtomic(dataStr, {
    allowAnalyticsReset,
    hasTelemetry: hasHist || hasLogs
  });
  allowAnalyticsReset = false;
  storageStatus = storeManager.getStatus();
}

function persist() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { writeStoreAtomic(statePayload()); } catch (e) { /* non-fatal */ }
  }, 400);
}
function flushPersist() {
  clearTimeout(saveT);
  try { writeStoreAtomic(statePayload()); } catch (e) { /* non-fatal */ }
}

function applyRecoveredPayload(rawInput) {
  const { data: raw } = migrateStorePayload(rawInput, { todayKey: today, uid });
  if (raw.theme) state.theme = raw.theme;
  if (typeof raw.task === "string") state.task = raw.task;
  if (Array.isArray(raw.subtasks)) state.subtasks = raw.subtasks;
  if (raw.durations) Object.assign(state.durations, raw.durations);
  if (raw.stats && raw.stats.day === today()) state.stats = raw.stats;
  if (raw.widgetPos) widgetPos = raw.widgetPos;
  if (raw.widgetSize) {
    widgetSize = raw.widgetSize;
    if (!widgetSize.w || widgetSize.w < 160 || widgetSize.w > 650) widgetSize.w = WIDGET_W;
    if (!widgetSize.h || widgetSize.h < 90 || widgetSize.h > 1000) widgetSize.h = WIDGET_H;
  }
  const ALLOWED_CLOCKS = ["dots", "flip", "text", "seg", "ticks"];
  state.clockStyle = (raw.clockStyle && ALLOWED_CLOCKS.includes(raw.clockStyle)) ? raw.clockStyle : "dots";
  if (raw.dock) {
    Object.assign(dock, raw.dock);
    if (dock.freeSize) {
      if (!dock.freeSize.w || dock.freeSize.w < 160 || dock.freeSize.w > 650) dock.freeSize.w = WIDGET_W;
      if (!dock.freeSize.h || dock.freeSize.h < 90 || dock.freeSize.h > 1000) dock.freeSize.h = WIDGET_H;
    }
  }
  if (raw.settings) {
    Object.assign(state.settings, raw.settings);
    delete state.settings.customIcon;
  }
  if (raw.loops >= 2 && raw.loops <= 8) state.loops = raw.loops;
  if (Array.isArray(raw.notes)) state.notes = raw.notes;
  if (Array.isArray(raw.noteFolders)) state.noteFolders = raw.noteFolders;
  if (raw.history) state.history = raw.history;
  if (Array.isArray(raw.sessions)) state.sessions = raw.sessions;
  if (typeof raw.activeSession === "string") state.activeSession = raw.activeSession;
  if (typeof raw.activeSubtaskId === "string") state.activeSubtaskId = raw.activeSubtaskId;
  if (raw.goal) state.goal = raw.goal;
  if (raw.examDate) state.examDate = raw.examDate;
  if (typeof raw.examTargetHours === "number" && raw.examTargetHours > 0) state.examTargetHours = raw.examTargetHours;
  if (typeof raw.examLabel === "string") state.examLabel = raw.examLabel;
  if (Array.isArray(raw.milestones)) state.milestones = raw.milestones;
  syncLegacyExamFromMilestones();
  if (typeof raw.breakBankSec === "number" && raw.breakBankSec >= 0) state.breakBankSec = Math.min(3600, raw.breakBankSec);
  if (raw.appUsage) state.appUsage = raw.appUsage;
  if (raw.playerPrefs) Object.assign(state.player, raw.playerPrefs);
  if (Array.isArray(raw.sessionLogs)) state.sessionLogs = raw.sessionLogs;
  if (!["pomodoro", "countdown", "tracking"].includes(state.mode)) state.mode = "pomodoro";
  state.remaining = state.durations.focus;
}

function restore() {
  try {
    const rec = storeManager.readWithRecovery();
    storageStatus = rec.status;
    if (rec.raw) applyRecoveredPayload(rec.raw);
  } catch (e) {
    logLife("restore warning: " + (e && e.message ? e.message : e));
    storageStatus = { ...storeManager.getStatus(), healthy: false, lastError: e && e.message ? e.message : String(e) };
  }
  // sessions bootstrap / consistency
  if (!state.sessions.length) {
    const id = uid();
    state.sessions = [{ id, name: "Focus session", task: state.task, subtasks: state.subtasks, pomos: 0, createdAt: Date.now() }];
    state.activeSession = id;
  }
  const a = state.sessions.find(x => x.id === state.activeSession) || state.sessions[0];
  state.activeSession = a.id;
  state.tasks = a.tasks || [];
  state.activeTask = a.activeTask;
  syncActiveTask();
  if (process.env.DAILO_THEME) state.theme = process.env.DAILO_THEME;
  if (process.env.DAILO_CLOCK) state.clockStyle = process.env.DAILO_CLOCK;
  if (process.env.DAILO_DOCK || process.env.DAILO_PEEK) dock.docked = true;
}

/* ---------------- timer engine ---------------- */
let lastT = 0;

setInterval(() => {
  if (!state.running) return;
  const now = Date.now();
  const elapsed = Math.floor((now - lastT) / 1000);
  if (elapsed < 1) return;
  // Guard against OS sleep / hibernate / timer freeze so sleep time is never logged as focus
  if (elapsed > 20) {
    lastT = now;
    if (state.mode === "tracking" || elapsed > 90) {
      state.running = false;
      if (activeBlock && (state.mode !== "pomodoro" || state.phase === "focus")) {
        activeBlock.pauseCount = (activeBlock.pauseCount || 0) + 1;
        activeBlock.pausedAt = now;
      }
      logLife(`sleep/gap guard paused timer after ${elapsed}s jump`);
      persist();
      broadcast();
      return;
    }
  }
  lastT += elapsed * 1000;
  applySeconds(elapsed);
}, 250);

let activeBlock = null;
let breakBankRem = 0;
function formatNotifyTemplate(str, vars = {}) {
  return String(str || "")
    .replace(/\{task\}/gi, vars.task || state.task || "Focus")
    .replace(/\{mins\}/gi, String(vars.mins ?? Math.round((state.durations?.focus || 1500) / 60)));
}
function flushActiveBlock(completed = false) {
  const minDur = completed ? 15 : 60;
  if (!activeBlock || activeBlock.elapsedSec < minDur) {
    activeBlock = null;
    return null;
  }
  let pausedSec = activeBlock.pausedSec || 0;
  if (activeBlock.pausedAt) {
    pausedSec += Math.max(0, Math.round((Date.now() - activeBlock.pausedAt) / 1000));
  }
  const logged = engineAppendSessionLog(state, {
    tsStart: activeBlock.tsStart,
    tsEnd: Date.now(),
    durSec: activeBlock.elapsedSec,
    mode: activeBlock.mode,
    sessionId: activeBlock.sessionId,
    sessionName: activeBlock.sessionName,
    subject: activeBlock.subject,
    taskTitle: activeBlock.taskTitle,
    completed: !!completed,
    pauseCount: activeBlock.pauseCount || 0,
    pausedSec
  });
  activeBlock = null;
  if (logged) syncFocusLogToMarkdown(logged);
  return logged;
}

function recordFocusTime(eff, taskName) {
  if (eff > 0) {
    const curSubj = taskName || state.task || "General";
    const curItem = getActiveItemLabel(state);
    if (state.mode === "tracking") {
      breakBankRem += eff;
      while (breakBankRem >= 5) {
        breakBankRem -= 5;
        state.breakBankSec = Math.min(3600, (state.breakBankSec || 0) + 1);
      }
    }
    if (!activeBlock || activeBlock.mode !== state.mode || activeBlock.sessionId !== state.activeSession || activeBlock.subject !== curSubj) {
      flushActiveBlock(false);
      activeBlock = {
        tsStart: Date.now() - eff * 1000,
        elapsedSec: 0,
        pauseCount: 0,
        pausedSec: 0,
        pausedAt: null,
        mode: state.mode,
        sessionId: state.activeSession,
        sessionName: getActiveSessionName(),
        subject: curSubj,
        taskTitle: curItem
      };
    }
    if (curItem) activeBlock.taskTitle = curItem;
    activeBlock.elapsedSec += eff;
  }
  engineRecordFocusTime(state, eff, taskName, new Date());
}

function recordSessionCompleted(taskName) {
  engineRecordSessionCompleted(state, taskName, new Date());
}

let persistAcc = 0;
function applySeconds(n) {
  // midnight rollover for the long-running app
  if (state.stats.day !== today()) state.stats = { day: today(), sessionsToday: 0, focusSecToday: 0 };
  if (state.mode === "tracking") {
    state.remaining += n;
    recordFocusTime(n, state.task);
  } else {
    // cap credited time at what was actually left if not in Deep Flow, or if gap is huge
    let eff = n;
    if (n > 10) eff = Math.min(n, Math.max(0, state.remaining));

    state.remaining -= n;
    if (((state.mode === "pomodoro" && state.phase === "focus") || state.mode === "countdown") && eff > 0) {
      recordFocusTime(eff, state.task);
    } else if (state.mode === "pomodoro" && state.phase !== "focus" && eff > 0) {
      engineRecordBreakTime(state, eff, new Date());
    }

    if (state.remaining <= 0) {
      state.remaining = 0; complete(true); persist(); broadcast(); return;
    }
  }
  // throttle disk writes while ticking — commands still save instantly
  persistAcc += n;
  if (persistAcc >= 15) { persistAcc = 0; persist(); }
  broadcast();
}

let autoFlowTimer = null;
function clearAutoFlowTimer() {
  if (autoFlowTimer) {
    clearTimeout(autoFlowTimer);
    autoFlowTimer = null;
  }
}

function complete(isNatural = false) {
  clearAutoFlowTimer();
  sendEvt({ type: "chime", kind: state.mode === "tracking" ? "focus" : (state.mode !== "pomodoro" ? "countdown" : (state.phase === "focus" ? "focus" : "break")) });
  if (state.mode === "pomodoro") {
    if (state.phase === "focus") {
      const logged = flushActiveBlock(!!isNatural);
      if (isNatural) {
        const curTask = state.task || "General";
        recordSessionCompleted(curTask);
        logActivity("FOCUS_SESSION_COMPLETED", {
          mode: "Pomodoro Focus",
          durationMinutes: Math.round(state.durations.focus / 60),
          task: curTask,
          project: getActiveSessionName(),
          pomoCountToday: state.stats.sessionsToday
        });
      }
      if (logged) {
        const checkin = {
          type: "sessionCompletedCheckin",
          logId: logged.id,
          subject: logged.subject,
          taskTitle: logged.taskTitle,
          durSec: logged.durSec,
          activeSubtaskId: state.activeSubtaskId || null,
          createdAt: Date.now()
        };
        state.pendingCheckin = checkin;
        sendEvt(checkin);
      }
      const focusTitle = formatNotifyTemplate((state.settings && state.settings.notifyFocusTitle) || "Focus complete", { mins: Math.round((state.durations?.focus || 1500) / 60) });
      const focusBody = (state.settings && state.settings.autoFlow)
        ? "Auto-starting break in 5s."
        : formatNotifyTemplate((state.settings && state.settings.notifyFocusBody) || "Nice work — break time.", { mins: Math.round((state.durations?.focus || 1500) / 60) });
      notify(focusTitle, focusBody);
      if (widgetWin && !widgetWin.isDestroyed()) widgetWin.webContents.send("evt", { type: "sound", event: "focus_end" });
      if (state.session < state.loops) {
        state.session += 1;
        state.phase = "short";
      } else {
        state.session = 1;
        state.phase = "long";
      }
    } else {
      const brkTitle = formatNotifyTemplate((state.settings && state.settings.notifyBreakTitle) || "Break over");
      const brkBody = (state.settings && state.settings.autoFlow)
        ? "Auto-starting focus in 5s."
        : formatNotifyTemplate((state.settings && state.settings.notifyBreakBody) || "Back to it.");
      notify(brkTitle, brkBody);
      if (widgetWin && !widgetWin.isDestroyed()) widgetWin.webContents.send("evt", { type: "sound", event: "break_end" });
      state.phase = "focus";
    }
    state.remaining = state.durations[state.phase];
    state.running = false;
    if (state.settings && state.settings.autoFlow) {
      autoFlowTimer = setTimeout(() => {
        autoFlowTimer = null;
        if (!state.running && state.mode === "pomodoro") {
          state.running = true;
          lastT = Date.now();
          broadcast();
        }
      }, 5000);
    }
  } else if (state.mode === "tracking") {
    const trackedSec = state.remaining;
    const logged = flushActiveBlock(trackedSec >= 60);
    state.running = false;
    state.remaining = 0;
    if (trackedSec >= 60) {
      const curTask = state.task || "General";
      recordSessionCompleted(curTask);
      logActivity("TRACKING_SESSION_COMPLETED", {
        mode: "Freeform Focus Tracking",
        durationMinutes: Math.round(trackedSec / 60),
        task: curTask,
        project: getActiveSessionName(),
        totalSessionsToday: state.stats.sessionsToday
      });
      if (logged) {
        const checkin = {
          type: "sessionCompletedCheckin",
          logId: logged.id,
          subject: logged.subject,
          taskTitle: logged.taskTitle,
          durSec: logged.durSec,
          activeSubtaskId: state.activeSubtaskId || null,
          createdAt: Date.now()
        };
        state.pendingCheckin = checkin;
        sendEvt(checkin);
      }
    }
    const mins = Math.round(trackedSec / 60);
    notify("Tracking session ended", mins > 0 ? `Tracked ${mins} min of focus.` : "Tracking session ended.");
    if (widgetWin && !widgetWin.isDestroyed()) widgetWin.webContents.send("evt", { type: "sound", event: "focus_end" });
  } else { // countdown
    const logged = flushActiveBlock(!!isNatural);
    const cdMin = Math.round((state.durations?.countdown || 0) / 60);
    if (isNatural && (state.durations?.countdown || 0) >= 60) {
      recordSessionCompleted(state.task || "General");
    }
    if (logged) {
      const checkin = {
        type: "sessionCompletedCheckin",
        logId: logged.id,
        subject: logged.subject,
        taskTitle: logged.taskTitle,
        durSec: logged.durSec,
        activeSubtaskId: state.activeSubtaskId || null,
        createdAt: Date.now()
      };
      state.pendingCheckin = checkin;
      sendEvt(checkin);
    }
    state.running = false;
    state.remaining = state.durations.countdown;
    logActivity("COUNTDOWN_COMPLETED", {
      durationMinutes: cdMin,
      task: state.task || "General",
      project: getActiveSessionName()
    });
    notify("Countdown finished", "Time's up.");
    if (widgetWin && !widgetWin.isDestroyed()) widgetWin.webContents.send("evt", { type: "sound", event: "countdown_end" });
  }
}

function notify(title, body) {
  try {
    if (!state.settings.notify) return;
    if (!Notification.isSupported()) return;
    const n = new Notification({ title, body, silent: true });
    n.on("click", () => { if (widgetWin && !widgetWin.isDestroyed()) { widgetWin.show(); widgetWin.focus(); } });
    n.show();
  } catch (e) { /* ignore */ }
}

/* ---------------- commands from renderers ---------------- */
const cmds = {
  toggle() {
    clearAutoFlowTimer();
    state.running = !state.running;
    if (state.running) {
      lastT = Date.now();
      if (state.mode !== "pomodoro" || state.phase === "focus") state.pendingCheckin = null;
      if (activeBlock && activeBlock.pausedAt) {
        activeBlock.pausedSec = (activeBlock.pausedSec || 0) + Math.max(0, Math.round((Date.now() - activeBlock.pausedAt) / 1000));
        activeBlock.pausedAt = null;
      }
    } else if (activeBlock && (state.mode !== "pomodoro" || state.phase === "focus")) {
      activeBlock.pauseCount = (activeBlock.pauseCount || 0) + 1;
      activeBlock.pausedAt = Date.now();
    }
  },
  addNoteFolder: (p) => {
    const name = (p && typeof p === "object" && p.name) ? String(p.name).trim().slice(0, 60) : (typeof p === "string" ? String(p).trim().slice(0, 60) : "New Folder");
    const id = (p && typeof p === "object" && p.id) ? p.id : uid();
    state.noteFolders.unshift({ id, name: name || "New Folder", createdAt: Date.now() });
  },
  delNoteFolder: (id) => {
    state.noteFolders = state.noteFolders.filter(f => f.id !== id);
    state.notes.forEach(n => { if (n.folderId === id) delete n.folderId; });
  },
  renameNoteFolder: ({ id, name }) => {
    const f = state.noteFolders.find(x => x.id === id);
    if (f) f.name = name;
  },
  moveNote: ({ noteId, folderId }) => {
    const n = state.notes.find(x => x.id === noteId);
    if (n) {
      if (folderId) n.folderId = folderId;
      else delete n.folderId;
    }
  },
  setNoteFolderColor: ({ id, color }) => {
    const f = state.noteFolders.find(x => x.id === id);
    if (f) f.color = color;
  },
  nextCover: () => {
    if (state.player.covers && state.player.covers.length) {
      const cur = Number.isInteger(state.player.coverIdx) ? state.player.coverIdx : 0;
      state.player.coverIdx = (cur + 1) % state.player.covers.length;
      lastCoverRotate = Date.now();
      broadcast();
    }
  },
  setRemaining: (sec) => {
    if (typeof sec === 'number' && sec >= 0) {
      state.remaining = sec;
      if (state.mode === "pomodoro") state.durations[state.phase] = sec;
      else if (state.mode === "countdown") state.durations.countdown = sec;
      persist(); broadcast();
    }
  },
  nudgeTime: (delta) => {
    if (typeof delta === 'number') {
      state.remaining = Math.max(0, state.remaining + delta);
      persist(); broadcast();
    }
  },
  toggleAutoFlow: () => {
    if (!state.settings) state.settings = {};
    state.settings.autoFlow = !state.settings.autoFlow;
    persist(); broadcast();
  },
  toggleNotify: () => { state.settings.notify = !state.settings.notify; persist(); broadcast(); },
  openAnalytics: () => openAnalytics(),
  reset() {
    clearAutoFlowTimer();
    flushActiveBlock(false);
    state.running = false;
    state.remaining = state.mode === "pomodoro" ? state.durations[state.phase]
      : state.mode === "countdown" ? state.durations.countdown
        : 0;
    persist(); broadcast();
  },
  nextPhase() {
    clearAutoFlowTimer();
    if (state.mode === "tracking") {
      if (state.remaining <= 0 && !state.running) return;
      complete(true);
      persist(); broadcast();
      return;
    }
    if (state.mode !== "pomodoro") return;
    complete(false);
    persist(); broadcast();
  },
  setPhase(p) {
    if (!["focus", "short", "long"].includes(p)) return;
    clearAutoFlowTimer();
    flushActiveBlock(false);
    state.phase = p;
    state.running = false;
    state.remaining = state.durations[p];
  },
  toggleLoopFocus() {
    if (state.mode === "pomodoro" || state.mode === "countdown") {
      const initDur = state.mode === "pomodoro"
        ? ((state.durations && state.durations.focus) || 1500)
        : ((state.durations && state.durations.countdown) || 600);
      const elapsed = Math.max(0, initDur - ((state.mode === "pomodoro" && state.phase !== "focus") ? 0 : state.remaining));
      state.mode = "tracking";
      state.remaining = elapsed;
      lastT = Date.now();
      persist();
      broadcast();
      logActivity("FLOW_LOOP_ACTIVATED", {
        task: state.task || "General",
        project: getActiveSessionName(),
        fromElapsedMin: Math.round(elapsed / 60),
        note: "Continuous focus loop enabled (exceeding timer without breaks)"
      });
      notify("Continuous Focus Loop", "Break disabled — continuing focus without stopping until you click End.");
    } else if (state.mode === "tracking") {
      state.mode = "pomodoro";
      state.phase = "focus";
      const focusDur = (state.durations && state.durations.focus) || 1500;
      state.remaining = state.remaining < focusDur ? (focusDur - state.remaining) : focusDur;
      lastT = Date.now();
      persist();
      broadcast();
      logActivity("FLOW_LOOP_DEACTIVATED", {
        task: state.task || "General",
        project: getActiveSessionName(),
        note: "Returned to standard Pomodoro intervals"
      });
      notify("Pomodoro Mode", "Returned to standard Pomodoro intervals with breaks.");
    }
  },
  setMode(m) {
    if (!["pomodoro", "countdown", "tracking"].includes(m)) return;
    clearAutoFlowTimer();
    flushActiveBlock(false);
    state.mode = m;
    state.running = false;
    state.phase = "focus";
    state.remaining = m === "pomodoro" ? state.durations.focus
      : m === "countdown" ? state.durations.countdown
        : 0;
  },
  setTask(t) {
    state.task = String(t || "").slice(0, 120);
    const at = state.tasks.find(x => x.id === state.activeTask);
    if (at) at.name = state.task || "General";
  },
  addTask(name) {
    const n = String(name || "").trim().slice(0, 120);
    if (!n) return;
    flushActiveBlock(false);
    const t = { id: uid(), name: n, subtasks: [] };
    state.tasks.push(t);
    state.activeTask = t.id;
    syncActiveTask();
    logActivity("TASK_CREATED", {
      task: n,
      type: "Task Project",
      project: getActiveSessionName()
    });
  },
  switchTask(id) {
    if (id === state.activeTask) return;
    if (state.tasks.find(x => x.id === id)) {
      flushActiveBlock(false);
      state.activeTask = id;
      syncActiveTask();
      snapshotActive();
    }
  },
  renameTask(p) {
    if (!p || !p.id) return;
    const t = state.tasks.find(x => x.id === p.id);
    const nextName = String(p.name || "").trim().slice(0, 120);
    if (!t || !nextName) return;
    t.name = nextName;
    if (state.activeTask === t.id) state.task = nextName;
    snapshotActive();
  },
  delTask(id) {
    if (!Array.isArray(state.tasks) || state.tasks.length <= 1) return;
    const i = state.tasks.findIndex(x => x.id === id);
    if (i < 0) return;
    const deletedName = state.tasks[i] ? state.tasks[i].name : id;
    state.tasks.splice(i, 1);
    if (state.activeTask === id) {
      flushActiveBlock(false);
      state.activeTask = state.tasks[0] ? state.tasks[0].id : null;
    }
    syncActiveTask();
    logActivity("PROJECT_DELETED", {
      project: deletedName
    });
  },
  addSub(t) {
    if (typeof t === "object" && t !== null && t.parentIndex !== undefined) {
      const parent = state.subtasks[t.parentIndex];
      if (parent) {
        if (!Array.isArray(parent.subtasks)) parent.subtasks = [];
        const text = String(t.t || "").trim().slice(0, 120);
        if (text) {
          const prio = (Number(t.priority) || 0) % 4;
          parent.subtasks.push({
            id: uid(),
            t: text,
            done: false,
            priority: prio
          });
          logActivity("SUBTASK_CREATED", {
            task: text,
            parentTask: parent.t,
            priority: prio === 3 ? "P1 (Urgent)" : prio === 2 ? "P2 (High)" : prio === 1 ? "P3 (Medium)" : "P0 (Normal)",
            project: getActiveSessionName()
          });
        }
      }
      return;
    }
    let rawText = "";
    let priority = 0;
    if (typeof t === "object" && t !== null) {
      rawText = String(t.t || "");
      priority = Number(t.priority) || 0;
    } else {
      rawText = String(t || "");
    }
    const parsed = parseTaskInput(rawText, state.durations && state.durations.focus);
    if (parsed.title) {
      const prio = priority % 4;
      const item = {
        id: uid(),
        t: parsed.title,
        done: false,
        priority: prio,
        focusSec: 0,
        updatedAt: Date.now(),
        subtasks: []
      };
      if (parsed.estPomos) item.estPomos = parsed.estPomos;
      if (parsed.estSec) item.estSec = parsed.estSec;
      state.subtasks.push(item);
      logActivity("TASK_CREATED", {
        task: parsed.title,
        type: "Main Task",
        priority: prio === 3 ? "P1 (Urgent)" : prio === 2 ? "P2 (High)" : prio === 1 ? "P3 (Medium)" : "P0 (Normal)",
        project: getActiveSessionName()
      });
    }
  },
  toggleSub(p) {
    if (typeof p === "object" && p !== null && p.parentIndex !== undefined && p.childIndex !== undefined) {
      const parent = state.subtasks[p.parentIndex];
      if (parent && parent.subtasks && parent.subtasks[p.childIndex]) {
        const c = parent.subtasks[p.childIndex];
        c.done = !c.done;
        if (parent.subtasks.length > 0) {
          parent.done = parent.subtasks.every(x => x.done);
          sanitizeActiveSubtask();
        }
        logActivity(c.done ? "TASK_COMPLETED" : "TASK_UNCHECKED", {
          task: c.t,
          parentTask: parent.t,
          type: "Subtask",
          status: c.done ? "Completed ✓" : "Incomplete",
          priority: c.priority === 3 ? "P1 (Urgent)" : c.priority === 2 ? "P2 (High)" : c.priority === 1 ? "P3 (Medium)" : "P0 (Normal)",
          project: getActiveSessionName()
        });
      }
      return;
    }
    const i = typeof p === "object" && p !== null ? p.i : p;
    if (state.subtasks[i]) {
      const sub = state.subtasks[i];
      sub.done = !sub.done;
      if (sub.done && sub.id && state.activeSubtaskId === sub.id) {
        state.activeSubtaskId = null;
      }
      if (Array.isArray(sub.subtasks) && sub.subtasks.length > 0) {
        sub.subtasks.forEach(c => { c.done = sub.done; });
      }
      logActivity(sub.done ? "TASK_COMPLETED" : "TASK_UNCHECKED", {
        task: sub.t,
        type: "Main Task",
        status: sub.done ? "Completed ✓" : "Incomplete",
        subtasksCount: Array.isArray(sub.subtasks) ? sub.subtasks.length : 0,
        priority: sub.priority === 3 ? "P1 (Urgent)" : sub.priority === 2 ? "P2 (High)" : sub.priority === 1 ? "P3 (Medium)" : "P0 (Normal)",
        project: getActiveSessionName()
      });
    }
  },
  delSub(p) {
    if (typeof p === "object" && p !== null && p.parentIndex !== undefined && p.childIndex !== undefined) {
      const parent = state.subtasks[p.parentIndex];
      if (parent && parent.subtasks && parent.subtasks[p.childIndex]) {
        const deletedText = parent.subtasks[p.childIndex].t;
        parent.subtasks.splice(p.childIndex, 1);
        if (parent.subtasks.length > 0) {
          parent.done = parent.subtasks.every(x => x.done);
          sanitizeActiveSubtask();
        }
        logActivity("TASK_DELETED", {
          task: deletedText,
          parentTask: parent.t,
          type: "Subtask",
          project: getActiveSessionName()
        });
      }
      return;
    }
    const i = typeof p === "object" && p !== null ? p.i : p;
    if (state.subtasks[i]) {
      const deletedId = state.subtasks[i].id;
      const deletedText = state.subtasks[i].t;
      state.subtasks.splice(i, 1);
      if (deletedId && state.activeSubtaskId === deletedId) {
        state.activeSubtaskId = null;
      }
      logActivity("TASK_DELETED", {
        task: deletedText,
        type: "Main Task",
        project: getActiveSessionName()
      });
    }
  },
  renameSub(p) {
    if (!p) return;
    const text = String(p.t || "").trim().slice(0, 120);
    if (!text) return;
    if (p.parentIndex !== undefined && p.childIndex !== undefined) {
      const parent = state.subtasks[p.parentIndex];
      if (parent && parent.subtasks && parent.subtasks[p.childIndex]) {
        const oldText = parent.subtasks[p.childIndex].t;
        parent.subtasks[p.childIndex].t = text;
        logActivity("TASK_RENAMED", {
          from: oldText,
          to: text,
          parentTask: parent.t,
          type: "Subtask",
          project: getActiveSessionName()
        });
      }
      return;
    }
    if (p.i !== undefined && state.subtasks[p.i]) {
      const oldText = state.subtasks[p.i].t;
      const parsed = parseTaskInput(text, state.durations && state.durations.focus);
      if (!parsed.title) return;
      state.subtasks[p.i].t = parsed.title;
      state.subtasks[p.i].updatedAt = Date.now();
      if (parsed.estPomos) state.subtasks[p.i].estPomos = parsed.estPomos;
      if (parsed.estSec) state.subtasks[p.i].estSec = parsed.estSec;
      logActivity("TASK_RENAMED", {
        from: oldText,
        to: parsed.title,
        type: "Main Task",
        project: getActiveSessionName()
      });
    }
  },
  setSubPriority(p) {
    if (!p) return;
    const prio = (Number(p.priority) || 0) % 4;
    if (p.parentIndex !== undefined && p.childIndex !== undefined) {
      const parent = state.subtasks[p.parentIndex];
      if (parent && parent.subtasks && parent.subtasks[p.childIndex]) {
        parent.subtasks[p.childIndex].priority = prio;
      }
      return;
    }
    if (p.i !== undefined && state.subtasks[p.i] !== undefined) {
      state.subtasks[p.i].priority = prio;
    }
  },
  setSubNote(p) {
    if (!p || typeof p.i !== "number" || !state.subtasks[p.i]) return;
    const note = String(p.note || "").trim().slice(0, 140);
    if (note) state.subtasks[p.i].note = note;
    else delete state.subtasks[p.i].note;
    state.subtasks[p.i].updatedAt = Date.now();
  },
  setSubNoteById(p) {
    if (!p || !p.id || !Array.isArray(state.subtasks)) return;
    const item = state.subtasks.find(x => x && x.id === p.id);
    if (!item) return;
    const note = String(p.note || "").trim().slice(0, 140);
    if (note) item.note = note;
    else delete item.note;
    item.updatedAt = Date.now();
  },
  touchSub(i) {
    if (typeof i === "number" && state.subtasks && state.subtasks[i]) {
      state.subtasks[i].updatedAt = Date.now();
    }
  },
  setSubEstimate(p) {
    if (!p || typeof p.i !== "number" || !state.subtasks[p.i]) return;
    const item = state.subtasks[p.i];
    const focusDur = (state.durations && state.durations.focus) || 1500;
    if (p.estMin !== undefined) {
      const mins = Number(p.estMin);
      if (!mins || mins <= 0) {
        delete item.estPomos;
        delete item.estSec;
      } else {
        const clampedMin = Math.min(600, Math.round(mins));
        item.estSec = clampedMin * 60;
        item.estPomos = Math.max(1, Math.round(item.estSec / focusDur));
      }
      return;
    }
    const pomos = Number(p.estPomos);
    if (!pomos || pomos <= 0) {
      delete item.estPomos;
      delete item.estSec;
    } else {
      item.estPomos = Math.min(24, Math.round(pomos));
      item.estSec = item.estPomos * focusDur;
    }
  },
  toggleSubCollapsed(i) {
    if (typeof i === "number" && state.subtasks[i]) {
      state.subtasks[i].collapsed = !state.subtasks[i].collapsed;
    }
  },
  reorderSub(p) {
    if (!p || !Array.isArray(state.subtasks)) return;
    if (reorderListItem(state.subtasks, Number(p.from), Number(p.to))) {
      snapshotActive();
    }
  },
  setActiveSubtask(id) {
    const cleanId = (typeof id === "string" && id.trim()) ? id.trim() : null;
    state.activeSubtaskId = (cleanId && state.activeSubtaskId === cleanId) ? null : cleanId;
    if (state.activeSubtaskId && Array.isArray(state.subtasks)) {
      const m = state.subtasks.find(x => x && x.id === state.activeSubtaskId);
      if (m) m.updatedAt = Date.now();
    }
    sanitizeActiveSubtask();
  },
  toggleSubById(id) {
    if (!id || !Array.isArray(state.subtasks)) return;
    const idx = state.subtasks.findIndex(st => st && st.id === id);
    if (idx >= 0) cmds.toggleSub(idx);
  },
  tagLastSession(p) {
    const updated = engineTagSessionLog(state, p);
    state.pendingCheckin = null;
    if (updated) { persist(); broadcast(); }
  },
  addManualLog(p) {
    const added = engineAddManualSessionLog(state, p, new Date());
    if (added) {
      logActivity("MANUAL_FOCUS_LOGGED", { id: added.id, durSec: added.durSec, subject: added.subject, dayKey: added.dayKey });
      persist();
      broadcast();
    }
  },
  deleteSessionLog(id) {
    const removed = engineDeleteSessionLog(state, id, new Date());
    if (removed) {
      const hasRemaining = (Array.isArray(state.sessionLogs) && state.sessionLogs.length > 0) ||
        Object.values(state.history || {}).some(r => r && r.sec > 0);
      if (!hasRemaining) allowAnalyticsReset = true;
      logActivity("SESSION_LOG_DELETED", { id: removed.id, durSec: removed.durSec, dayKey: removed.dayKey });
      persist();
      broadcast();
    }
  },
  dismissCheckin() {
    state.pendingCheckin = null;
    broadcast();
  },
  toggleTick() {
    if (!state.settings) state.settings = {};
    state.settings.tick = !state.settings.tick;
  },
  music() {
    if (state.systemMedia && state.systemMedia.active) {
      sendMediaCommand("toggle");
    } else {
      state.musicPlaying = !state.musicPlaying;
    }
  },
  setTheme() { state.theme = "dark"; },
  setClockStyle(v) { if (["dots", "flip", "text", "seg", "ticks"].includes(v)) state.clockStyle = v; },
  setSettings(o) {
    if (!o) return;
    if (!state.settings) state.settings = {};
    for (const k of ["notify", "sound", "tick", "autoFlow", "autoBacklog", "autoCheckUpdates"]) {
      if (k in o) state.settings[k] = !!o[k];
    }
    if (typeof o.updateChannel === "string") {
      updateManager.setChannel(o.updateChannel);
    }
    if (typeof o.obsidianDir === "string") {
      state.settings.obsidianDir = o.obsidianDir.trim().slice(0, 320);
    }
    for (const nk of ["notifyFocusTitle", "notifyFocusBody", "notifyBreakTitle", "notifyBreakBody"]) {
      if (typeof o[nk] === "string") state.settings[nk] = o[nk].trim().slice(0, 140);
    }
    if (typeof o.themeBg === "string" && ["black", "aurora", "ascii"].includes(o.themeBg)) {
      state.settings.themeBg = o.themeBg;
    }
    if (typeof o.auroraPreset === "string" && ["cyber", "arctic", "amethyst", "ember"].includes(o.auroraPreset)) {
      state.settings.auroraPreset = o.auroraPreset;
    }
    if (o.bgIntensity !== undefined) {
      const iv = Number(o.bgIntensity);
      if (Number.isFinite(iv)) state.settings.bgIntensity = Math.max(0.15, Math.min(1, iv));
    }
    if (o.bgSpeed !== undefined) {
      const sv = Number(o.bgSpeed);
      if (Number.isFinite(sv)) state.settings.bgSpeed = Math.max(0.2, Math.min(2.2, sv));
    }
  },
  checkForUpdates() {
    updateManager.checkForUpdates(true).catch(() => { });
  },
  installUpdate() {
    if (!updateManager.installUpdate()) {
      const url = updateManager.getState().downloadUrl || RELEASES_URL;
      if (/^https:\/\//i.test(url)) shell.openExternal(url).catch(() => { });
    }
  },
  setUpdateChannel(ch) {
    updateManager.setChannel(ch);
  },
  openReleaseNotes() {
    const url = updateManager.getState().downloadUrl || RELEASES_URL;
    if (/^https:\/\//i.test(url)) shell.openExternal(url).catch(() => { });
  },
  createBackupSnapshot() {
    flushPersist();
    const dest = storeManager.createManualSnapshot("manual");
    storageStatus = storeManager.getStatus();
    if (dest) notify("Snapshot Saved", path.basename(dest));
    broadcast();
  },
  restoreLatestBackup() {
    const picked = storeManager.readNewestBackupPayload();
    if (!picked || !picked.raw) {
      notify("No Backup Found", "No backup files are available to restore yet.");
      return;
    }
    allowAnalyticsReset = true;
    applyRecoveredPayload(picked.raw);
    const activeS = state.sessions.find(x => x.id === state.activeSession) || state.sessions[0];
    if (activeS) {
      state.activeSession = activeS.id;
      state.tasks = activeS.tasks || [];
      state.activeTask = activeS.activeTask;
      syncActiveTask();
    }
    flushPersist();
    storageStatus = { ...storeManager.getStatus(), healthy: true, recoveredFrom: picked.name };
    broadcast();
    notify("Backup Restored", `Restored state from ${picked.name}.`);
  },
  dismissStorageNotice() {
    storageStatus = { ...storeManager.getStatus(), healthy: true, recoveredFrom: null, lastError: null };
    broadcast();
  },
  copyDiagnostics() {
    try {
      const bundle = storeManager.collectDiagnostics(state);
      clipboard.writeText(JSON.stringify(bundle, null, 2));
      notify("Diagnostics Copied", "Sanitized diagnostic report copied to clipboard.");
    } catch (_) { }
  },
  pickObsidianDir() {
    const win = BrowserWindow.getFocusedWindow() || dashWin || widgetWin;
    dialog.showOpenDialog(win, {
      title: "Select Obsidian Notes Folder",
      properties: ["openDirectory"]
    }).then(({ canceled, filePaths }) => {
      if (canceled || !filePaths || !filePaths.length) return;
      if (!state.settings) state.settings = {};
      state.settings.obsidianDir = filePaths[0];
      persist(); broadcast();
      notify("Obsidian Folder Linked", path.basename(filePaths[0]));
    }).catch(() => { });
  },
  setSoundProfile(payload) {
    if (typeof payload === "string") {
      if (["zen", "chime", "digital", "pluck", "custom"].includes(payload)) {
        state.settings.soundProfile = payload;
        state.settings.soundProfileFocus = payload;
        state.settings.soundProfileBreak = payload;
        persist(); broadcast();
      }
    } else if (payload && typeof payload === "object") {
      if (payload.focus && ["zen", "chime", "digital", "pluck", "custom"].includes(payload.focus)) {
        state.settings.soundProfileFocus = payload.focus;
      }
      if (payload.break && ["zen", "chime", "digital", "pluck", "custom"].includes(payload.break)) {
        state.settings.soundProfileBreak = payload.break;
      }
      persist(); broadcast();
    }
  },
  uploadCustomSound(payload) {
    const type = (payload && payload.type) === "break" ? "break" : "focus";
    const win = BrowserWindow.getFocusedWindow() || dashWin || widgetWin;
    dialog.showOpenDialog(win, {
      title: `Select Custom Audio for ${type === "focus" ? "Focus End (Pomodoro)" : "Break End"} (max 15s)`,
      filters: [{ name: "Audio Files", extensions: ["mp3", "wav", "ogg", "m4a", "aac"] }],
      properties: ["openFile"]
    }).then(({ canceled, filePaths }) => {
      if (canceled || !filePaths || !filePaths.length) return;
      const srcPath = filePaths[0];
      const ext = path.extname(srcPath).toLowerCase() || ".mp3";
      const soundsDir = path.join(app.getPath("userData"), "sounds");
      if (!fs.existsSync(soundsDir)) fs.mkdirSync(soundsDir, { recursive: true });
      const destFile = path.join(soundsDir, `custom_${type}${ext}`);
      try {
        fs.copyFileSync(srcPath, destFile);
      } catch (err) {
        logLife("Error copying custom sound: " + err.message);
        return;
      }

      const origName = path.basename(srcPath);
      let dataUrl = "";
      try {
        const fileBuf = fs.readFileSync(destFile);
        const mime = ext === ".wav" ? "audio/wav" : ext === ".ogg" ? "audio/ogg" : (ext === ".m4a" || ext === ".aac") ? "audio/mp4" : "audio/mpeg";
        dataUrl = `data:${mime};base64,${fileBuf.toString("base64")}`;
      } catch (e) {
        dataUrl = `file://${destFile.replace(/\\/g, "/")}`;
      }

      if (!state.settings.customSounds) state.settings.customSounds = {};
      state.settings.customSounds[type] = {
        name: origName,
        path: destFile,
        dataUrl: dataUrl,
        updatedAt: Date.now()
      };
      if (type === "focus") state.settings.soundProfileFocus = "custom";
      if (type === "break") state.settings.soundProfileBreak = "custom";

      persist();
      broadcast();
      logActivity("CUSTOM_SOUND_SET", {
        type: type === "focus" ? "Focus End (Pomodoro)" : "Break End",
        filename: origName
      });
      notify("Sound Updated", `Custom ${type === "focus" ? "Focus" : "Break"} sound set to "${origName}".`);
    }).catch(err => {
      logLife("uploadCustomSound error: " + err.message);
    });
  },
  clearCustomSound(payload) {
    const type = (payload && payload.type) === "break" ? "break" : "focus";
    if (state.settings && state.settings.customSounds) {
      delete state.settings.customSounds[type];
    }
    if (type === "focus") state.settings.soundProfileFocus = "zen";
    if (type === "break") state.settings.soundProfileBreak = "chime";
    persist();
    broadcast();
    notify("Sound Reset", `${type === "focus" ? "Focus" : "Break"} sound reset to default preset.`);
  },
  setLoops(n) {
    const v = Math.round(Number(n));
    if (v >= 2 && v <= 8) { state.loops = v; if (state.session > v) state.session = 1; }
  },
  resetSessionCount() {
    state.session = 1;
    logActivity("SESSION_COUNT_RESET", {
      session: 1,
      loops: state.loops,
      mode: state.mode
    });
    persist();
    broadcast();
    notify("Session Reset", `Session progress reset to 1 / ${state.loops}.`);
  },
  setSession(n) {
    const v = Math.round(Number(n));
    if (v >= 1 && v <= (state.loops || 8)) {
      state.session = v;
      persist();
      broadcast();
    }
  },
  addNote(p) {
    let text = "";
    let explicitTitle = "";
    let folderId = null;
    let customId = null;
    if (typeof p === "object" && p !== null) {
      text = String(p.text || "").slice(0, 8000);
      explicitTitle = typeof p.title === "string" ? p.title.trim().slice(0, 200) : "";
      folderId = p.folderId || null;
      if (typeof p.id === "string" && /^[a-zA-Z0-9_-]{4,48}$/.test(p.id)) {
        customId = p.id;
      }
    } else {
      text = String(p || "").trim().slice(0, 8000);
    }
    if (!text.trim() && !explicitTitle) return;
    const first = text.trim().split(/\r?\n/)[0].trim();
    const urlM = (text || "").match(/https?:\/\/[^\s"'<>]+/);
    const derivedTitle = explicitTitle || (first.length > 64 ? first.slice(0, 64) + "…" : first) || "Untitled";
    const note = {
      id: customId || (Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      title: derivedTitle,
      text: text.trim(),
      url: urlM ? urlM[0] : null,
      folderId: folderId || null,
      ts: Date.now()
    };
    state.notes.unshift(note);
    if (state.notes.length > 500) state.notes.length = 500;
    if (note.url) fetchNoteTitle(note.id, note.url);
    // Obsidian vault sync
    syncNoteToObsidian(note);
    logActivity("NOTE_CREATED", {
      title: note.title,
      folderId: note.folderId,
      hasUrl: !!note.url,
      charCount: note.text.length
    });
  },
  delNote(id) { const i = state.notes.findIndex(x => x.id === id); if (i >= 0) state.notes.splice(i, 1); },
  updateNote(p) {
    if (!p || !p.id) return;
    const n = state.notes.find(x => x.id === p.id);
    if (!n) return;
    if (typeof p.title === "string") n.title = p.title.trim().slice(0, 200) || "Untitled";
    if (typeof p.text === "string") n.text = p.text.slice(0, 8000);
  },
  rescanMusic() { scanMusic(); },
  mediaToggle() {
    if (state.systemMedia && state.systemMedia.active) {
      sendMediaCommand("toggle");
    } else {
      cmds.music();
    }
  },
  mediaNext() {
    if (state.systemMedia && state.systemMedia.active) {
      sendMediaCommand("next");
    } else {
      cmds.playerCtl({ action: "next" });
    }
  },
  mediaPrev() {
    if (state.systemMedia && state.systemMedia.active) {
      sendMediaCommand("prev");
    } else {
      cmds.playerCtl({ action: "prev" });
    }
  },
  playerCtl(p) {
    if (state.systemMedia && state.systemMedia.active) {
      if (!p) return;
      if (p.action === "toggle") sendMediaCommand("toggle");
      else if (p.action === "play") sendMediaCommand("play");
      else if (p.action === "pause") sendMediaCommand("pause");
      else if (p.action === "next") sendMediaCommand("next");
      else if (p.action === "prev") sendMediaCommand("prev");
      else if (p.action === "seek" && Number.isFinite(p.pos)) sendMediaCommand("seek " + Math.round(p.pos));
      else if (p.action === "volume" && Number.isFinite(p.v)) {
        state.player.vol = Math.min(1, Math.max(0, +p.v));
        persist(); broadcast();
      }
      return;
    }
    const pl = state.player, n = pl.tracks.length;
    if (!p || !n) { if (p && p.action === "pause") state.player.playing = false; return; }
    switch (p.action) {
      case "toggle": pl.playing = !pl.playing; break;
      case "play": pl.playing = true; break;
      case "pause": pl.playing = false; break;
      case "next": pl.idx = pl.shuffle ? Math.floor(Math.random() * n) : (pl.idx + 1) % n; pl.pos = 0; if (pl.covers && pl.covers.length) { pl.coverIdx = ((Number.isInteger(pl.coverIdx) ? pl.coverIdx : 0) + 1) % pl.covers.length; lastCoverRotate = Date.now(); } break;
      case "prev": pl.idx = (pl.idx - 1 + n) % n; pl.pos = 0; if (pl.covers && pl.covers.length) { pl.coverIdx = ((Number.isInteger(pl.coverIdx) ? pl.coverIdx : 0) + 1) % pl.covers.length; lastCoverRotate = Date.now(); } break;
      case "select": if (Number.isInteger(p.idx) && p.idx >= 0 && p.idx < n) { pl.idx = p.idx; pl.playing = true; pl.pos = 0; if (pl.covers && pl.covers.length) { pl.coverIdx = ((Number.isInteger(pl.coverIdx) ? pl.coverIdx : 0) + 1) % pl.covers.length; lastCoverRotate = Date.now(); } } break;
      case "shuffle": pl.shuffle = !pl.shuffle; break;
      case "repeat": pl.repeat = !pl.repeat; break;
      case "seek": if (Number.isFinite(p.pos)) { pl.seekPos = Math.max(0, p.pos | 0); pl.pos = pl.seekPos; pl.seekN = (pl.seekN | 0) + 1; } break;
      case "volume": if (Number.isFinite(p.v)) { pl.vol = Math.min(1, Math.max(0, +p.v)); persist(); broadcast(); } break;
    }
  },
  newSession(p) {
    flushActiveBlock(false);
    snapshotActive();
    const id = uid(), tid = uid();
    const firstTask = String((p && p.task) || "General").slice(0, 120) || "General";
    state.sessions.unshift({
      id,
      name: String((p && p.name) || "Focus session").slice(0, 60),
      task: firstTask,
      tag: String((p && p.tag) || "").trim().slice(0, 24),
      tasks: [{ id: tid, name: firstTask, subtasks: [] }],
      activeTask: tid,
      pomos: 0, createdAt: Date.now()
    });
    if (state.sessions.length > 50) state.sessions.length = 50;
    state.activeSession = id;
    state.tasks = state.sessions[0].tasks;
    state.activeTask = tid;
    syncActiveTask();
    state.session = 1;
    cmds.reset();
  },
  switchSession(id) {
    const t = state.sessions.find(x => x.id === id);
    if (!t || id === state.activeSession) return;
    flushActiveBlock(false);
    snapshotActive();
    state.activeSession = id;
    state.tasks = t.tasks || (t.tasks = []);
    state.activeTask = t.activeTask;
    syncActiveTask();
    const isIdle = !state.running && state.mode === "pomodoro" && state.phase === "focus" && state.remaining === state.durations.focus;
    if (isIdle) {
      state.session = 1;
    }
    logActivity("SESSION_SWITCHED", {
      session: t.name,
      tag: t.tag || "None",
      id: t.id
    });
  },
  renameSession(p) {
    if (!p || !p.id) return;
    const s = state.sessions.find(x => x.id === p.id);
    if (!s) return;
    const oldName = s.name;
    const oldTag = s.tag;
    if (p.name !== undefined) s.name = String(p.name).trim().slice(0, 60) || "Focus session";
    if (p.tag !== undefined) s.tag = String(p.tag).trim().slice(0, 24);
    logActivity("SESSION_RENAMED", {
      id: s.id,
      oldName,
      newName: s.name,
      oldTag,
      newTag: s.tag
    });
    persist();
    broadcast();
  },
  deleteSession(id) {
    const i = state.sessions.findIndex(x => x.id === id);
    if (i < 0 || state.sessions.length <= 1) return; // always keep one
    const s = state.sessions[i];
    const wasActive = state.activeSession === id;
    state.sessions.splice(i, 1);
    if (wasActive) {
      const nxt = state.sessions[0];
      state.activeSession = nxt.id;
      state.tasks = nxt.tasks || (nxt.tasks = []);
      state.activeTask = nxt.activeTask;
      syncActiveTask();
      state.session = 1;
      cmds.reset();
    }
    logActivity("SESSION_DELETED", {
      id,
      name: s ? s.name : "Unknown",
      remainingCount: state.sessions.length
    });
    persist();
    broadcast();
  },
  setGoal(h) { const v = Number(h); if (Number.isFinite(v) && v >= 1 && v <= 16) { state.goal = Math.round(v * 2) / 2; persist(); broadcast(); } },
  setExamDate(d) { state.examDate = d ? String(d).trim().slice(0, 10) : null; persist(); broadcast(); },
  setExamGoal(p) {
    if (!p || typeof p !== "object") return;
    if ("date" in p) state.examDate = p.date ? String(p.date).trim().slice(0, 10) : null;
    if ("targetHours" in p) {
      const h = Number(p.targetHours);
      if (h === 0) state.examTargetHours = 40;
      else if (Number.isFinite(h) && h >= 1 && h <= 2000) state.examTargetHours = Math.round(h);
    }
    if ("label" in p) state.examLabel = String(p.label || "").trim().slice(0, 60);
    persist(); broadcast();
  },
  addMilestone(p) {
    if (!p || typeof p !== "object" || !p.date) return;
    const date = String(p.date).trim().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    if (!Array.isArray(state.milestones)) state.milestones = [];
    const hrs = Number(p.targetHours);
    const targetHours = Number.isFinite(hrs) && hrs > 0 ? Math.min(2000, Math.round(hrs)) : 0;
    const scopeType = (p.scopeType === "workspace" || p.scopeType === "subject") ? p.scopeType : "all";
    const scopeId = scopeType === "all" ? "" : String(p.scopeId || "").trim().slice(0, 80);
    state.milestones.push({
      id: "ms_" + uid(),
      title: String(p.title || "Milestone").trim().slice(0, 60) || "Milestone",
      date,
      targetHours,
      startDay: today(),
      scopeType,
      scopeId,
      done: false,
      createdAt: Date.now()
    });
    if (state.milestones.length > 16) state.milestones = state.milestones.slice(-16);
    syncLegacyExamFromMilestones();
    persist(); broadcast();
  },
  toggleMilestoneDone(id) {
    const m = (state.milestones || []).find(x => x.id === id);
    if (!m) return;
    m.done = !m.done;
    syncLegacyExamFromMilestones();
    persist(); broadcast();
  },
  deleteMilestone(id) {
    if (!Array.isArray(state.milestones)) return;
    state.milestones = state.milestones.filter(x => x.id !== id);
    syncLegacyExamFromMilestones();
    persist(); broadcast();
  },
  extendFlow(mins = 5) {
    const addSec = Math.max(60, Math.min(3600, Math.round(Number(mins) || 5) * 60));
    clearAutoFlowTimer();
    state.pendingCheckin = null;
    if (state.mode === "pomodoro") {
      if (state.phase !== "focus") {
        // Reclaim focus phase seamlessly after natural finish
        state.phase = "focus";
        state.remaining = addSec;
      } else {
        state.remaining = (state.remaining || 0) + addSec;
      }
      state.running = true;
      lastT = Date.now();
      state.breakBankSec = Math.min(3600, (state.breakBankSec || 0) + Math.floor(addSec / 5));
      persist(); broadcast();
    }
  },
  useEarnedBreak() {
    const bank = Math.max(0, state.breakBankSec || 0);
    if (bank < 60) return;
    clearAutoFlowTimer();
    flushActiveBlock(false);
    state.mode = "pomodoro";
    state.phase = "short";
    state.remaining = Math.min(3600, ((state.durations && state.durations.short) || 300) + bank);
    state.breakBankSec = 0;
    state.running = true;
    lastT = Date.now();
    persist(); broadcast();
  },
  testNotification(kind = "focus") {
    const st = state.settings || {};
    const isBreak = kind === "break";
    const tplTitle = isBreak ? (st.notifyBreakTitle || "Break finished") : (st.notifyFocusTitle || "Focus session complete");
    const tplBody = isBreak ? (st.notifyBreakBody || "Ready for {task}?") : (st.notifyFocusBody || "Time for a break! ({mins}m · {task})");
    const mins = isBreak ? Math.round((state.durations?.short || 300) / 60) : Math.round((state.durations?.focus || 1500) / 60);
    notify(formatNotifyTemplate(tplTitle, { mins }), formatNotifyTemplate(tplBody, { mins }));
  },
  playerPos(p) { if (p) { state.player.pos = Math.max(0, p.pos | 0); state.player.dur = Math.max(0, p.dur | 0); } },
  setDurations(d) {
    if (!d) return;
    for (const k of ["focus", "short", "long", "countdown"]) {
      const min = Number(d[k]);
      if (Number.isFinite(min) && min >= 1 && min <= 180) state.durations[k] = Math.round(min) * 60;
    }
    if (!state.running) cmds.reset();
  },
  openAnalytics() { openAnalytics(); },
  openLogsFolder() {
    try {
      if (!fs.existsSync(USERDATA_LOGS_DIR)) fs.mkdirSync(USERDATA_LOGS_DIR, { recursive: true });
      shell.openPath(USERDATA_LOGS_DIR);
    } catch (e) { }
  },
  resetAnalytics() {
    allowAnalyticsReset = true;
    activeBlock = null;
    state.stats = { day: today(), sessionsToday: 0, focusSecToday: 0 };
    state.history = {};
    state.appUsage = {};
    state.sessionLogs = [];
    if (Array.isArray(state.sessions)) {
      state.sessions.forEach(s => {
        s.pomos = 0;
        delete s.focusSec;
        s.history = {};
        if (Array.isArray(s.tasks)) {
          s.tasks.forEach(t => {
            delete t.focusSec;
            if (Array.isArray(t.subtasks)) t.subtasks.forEach(st => delete st.focusSec);
          });
        }
      });
    }
    if (Array.isArray(state.tasks)) {
      state.tasks.forEach(t => {
        delete t.focusSec;
        if (Array.isArray(t.subtasks)) t.subtasks.forEach(st => delete st.focusSec);
      });
    }
    logActivity("ANALYTICS_RESET", {
      reason: "User manually reset all analytics to 0",
      stats: { sessionsToday: 0, focusSecToday: 0 }
    });
    persist();
    broadcast();
  }
};

ipcMain.on("cmd", (_e, { type, payload }) => {
  if (cmds[type]) {
    cmds[type](payload);
    if (type !== "playerPos") persist(); // progress ticks shouldn't hit disk
    broadcast();
  }
});

startWatchers();

ipcMain.handle("getState", () => buildBroadcastPayload());

ipcMain.on("ui", (_e, { type, payload }) => {
  switch (type) {
    case "hide": if (widgetWin) widgetWin.hide(); break;
    case "resize": {
      if (dock.docked) break;
      if (widgetWin && !widgetWin.isDestroyed() && payload && payload.h) {
        const curSize = widgetWin.getContentSize();
        const b = widgetWin.getBounds();
        const wa = screen.getDisplayMatching(b).workArea;
        const maxH = Math.min(850, wa.height - 40);
        const h = Math.max(90, Math.min(maxH, Math.round(payload.h)));
        const reqW = payload.w || curSize[0];
        const w = Math.max(160, Math.min(wa.width - 40, Math.round(reqW)));
        if (Math.abs(curSize[1] - h) > 2 || Math.abs(curSize[0] - w) > 2) {
          logLife(`resize applied: w=${w}, h=${h}`);
          let newX = b.x;
          let newY = b.y;
          if (newY + h > wa.y + wa.height - 10) {
            newY = Math.max(wa.y + 10, wa.y + wa.height - h - 10);
          }
          if (newX + w > wa.x + wa.width - 10) {
            newX = Math.max(wa.x + 10, wa.x + wa.width - w - 10);
          }
          if (newX !== b.x || newY !== b.y) {
            widgetWin.setBounds({ x: newX, y: newY, width: w, height: h });
          } else {
            widgetWin.setContentSize(w, h);
          }
        }
      }
      break;
    }
    case "openDashboard": openDashboard(); break;
    case "openAnalytics": openAnalytics(); break;
    case "openAnalyticsFolder": {
      try {
        if (!fs.existsSync(USER_DATA_DIR)) fs.mkdirSync(USER_DATA_DIR, { recursive: true });
        shell.openPath(USER_DATA_DIR);
      } catch (_) { }
      break;
    }
    case "manageLibrary": {
      const { shell } = require("electron");
      shell.openPath(MUSIC_DIR);
      break;
    }
    case "showWidget": if (widgetWin) { widgetWin.show(); widgetWin.focus(); } break;
    case "toggleWidget": toggleWidget(); break;
    case "openQuickNote": toggleQuickNote(); break;
    case "hideQuickNote": if (quickNoteWin && !quickNoteWin.isDestroyed()) quickNoteWin.hide(); break;
    case "openExternalUrl": {
      if (typeof payload === "string" && /^https?:\/\//i.test(payload.trim())) {
        shell.openExternal(payload.trim()).catch(() => { });
      }
      break;
    }
    case "dashMin": if (dashWin && !dashWin.isDestroyed()) dashWin.minimize(); break;
    case "dashMax": toggleDashMax(); break;
    case "dashClose": if (dashWin && !dashWin.isDestroyed()) dashWin.close(); break;

    case "exportData": {
      snapshotActive();
      const defaultPath = path.join(app.getPath("documents"), `dailo-export-${getFormattedDate()}.json`);
      dialog.showSaveDialog(dashWin || widgetWin, {
        title: "Export Dailo Backup (JSON)",
        defaultPath,
        filters: [{ name: "JSON", extensions: ["json"] }]
      }).then(({ canceled, filePath }) => {
        if (canceled || !filePath) return;
        fs.writeFileSync(filePath, statePayload(), "utf8");
        notify("Data exported", `Saved backup to ${path.basename(filePath)}.`);
      }).catch((e) => {
        notify("Export failed", String(e && e.message || e));
      });
      break;
    }
    case "importData": {
      dialog.showOpenDialog(dashWin || widgetWin, {
        title: "Restore Dailo Backup (JSON)",
        filters: [{ name: "JSON Backup", extensions: ["json", "bak"] }],
        properties: ["openFile"]
      }).then(({ canceled, filePaths }) => {
        if (canceled || !filePaths || !filePaths.length) return;
        const raw = JSON.parse(fs.readFileSync(filePaths[0], "utf8").replace(/^\uFEFF/, ""));
        if (!raw || (typeof raw.history !== "object" && !Array.isArray(raw.sessions))) {
          notify("Import failed", "Selected file is not a valid Dailo backup.");
          return;
        }
        allowAnalyticsReset = true;
        if (raw.theme) state.theme = raw.theme;
        if (raw.clockStyle) state.clockStyle = raw.clockStyle;
        if (raw.durations) Object.assign(state.durations, raw.durations);
        if (raw.settings) Object.assign(state.settings, raw.settings);
        if (Array.isArray(raw.notes)) state.notes = raw.notes;
        if (Array.isArray(raw.noteFolders)) state.noteFolders = raw.noteFolders;
        if (raw.history) state.history = raw.history;
        if (Array.isArray(raw.sessions) && raw.sessions.length) {
          state.sessions = raw.sessions;
          state.activeSession = raw.activeSession || raw.sessions[0].id;
        }
        if (raw.appUsage) state.appUsage = raw.appUsage;
        if (Array.isArray(raw.sessionLogs)) state.sessionLogs = raw.sessionLogs;
        if (raw.goal) state.goal = raw.goal;
        if (raw.examDate !== undefined) state.examDate = raw.examDate;
        if (raw.examTargetHours) state.examTargetHours = raw.examTargetHours;
        if (typeof raw.examLabel === "string") state.examLabel = raw.examLabel;
        if (Array.isArray(raw.milestones)) state.milestones = raw.milestones;
        syncLegacyExamFromMilestones();
        const activeS = state.sessions.find(x => x.id === state.activeSession) || state.sessions[0];
        if (activeS) {
          state.activeSession = activeS.id;
          state.tasks = activeS.tasks || [];
          state.activeTask = activeS.activeTask;
          syncActiveTask();
        }
        flushPersist();
        broadcast();
        notify("Backup restored", `Imported data from ${path.basename(filePaths[0])}.`);
      }).catch((e) => {
        notify("Import failed", String(e && e.message || e));
      });
      break;
    }
    case "exportAnalyticsCsv": {
      snapshotActive();
      const defaultPath = path.join(app.getPath("documents"), `dailo-analytics-${getFormattedDate()}.csv`);
      const csvEsc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
      const rows = [["Date", "Start", "End", "Workspace", "Subject", "Task", "Mode", "DurationMin", "Completed", "Rating"].join(",")];
      const logs = Array.isArray(state.sessionLogs) ? state.sessionLogs : [];
      if (logs.length > 0) {
        logs.forEach(l => {
          rows.push([
            l.dayKey || "",
            l.tsStart ? new Date(l.tsStart).toISOString() : "",
            l.tsEnd ? new Date(l.tsEnd).toISOString() : "",
            l.sessionName || "",
            l.subject || "",
            l.taskTitle || "",
            l.mode || "",
            Math.round(((l.durSec || 0) / 60) * 10) / 10,
            l.completed ? "Yes" : "No",
            l.rating || ""
          ].map(csvEsc).join(","));
        });
      } else {
        for (const [k, h] of Object.entries(state.history || {})) {
          if (!h) continue;
          rows.push([k, "", "", getActiveSessionName(), "All", "", "summary", Math.round(((h.sec || 0) / 60) * 10) / 10, h.sessions || 0, ""].map(csvEsc).join(","));
        }
      }
      dialog.showSaveDialog(dashWin || widgetWin, {
        title: "Export Analytics CSV",
        defaultPath,
        filters: [{ name: "CSV", extensions: ["csv"] }]
      }).then(({ canceled, filePath }) => {
        if (canceled || !filePath) return;
        fs.writeFileSync(filePath, rows.join("\r\n"), "utf8");
        notify("CSV Exported", `Saved ${rows.length - 1} rows to ${path.basename(filePath)}.`);
      }).catch((e) => {
        notify("Export failed", String(e && e.message || e));
      });
      break;
    }
    case "quit": app.isQuiting = true; app.quit(); break;
    case "loadSongs": {
      dialog.showOpenDialog(dashWin || widgetWin, {
        title: "Add songs to library",
        filters: [{ name: "Audio", extensions: ["mp3", "m4a", "mp4", "ogg", "wav", "flac"] }],
        properties: ["openFile", "multiSelections"]
      }).then(({ canceled, filePaths }) => {
        if (canceled || !filePaths.length) return;
        try { fs.mkdirSync(MUSIC_DIR, { recursive: true }); } catch (e) { }
        let added = 0;
        filePaths.forEach(src => {
          const dest = path.join(MUSIC_DIR, path.basename(src));
          try { fs.copyFileSync(src, dest); added++; } catch (e) { }
        });
        scanMusic(); persist(); broadcast();
        notify("Songs added", `${added} file${added !== 1 ? "s" : ""} added to library.`);
      }).catch(() => { });
      break;
    }
    case "addCovers": {
      dialog.showOpenDialog(dashWin || widgetWin, {
        title: "Add cover art images",
        filters: [{ name: "Images", extensions: ["jpg", "jpeg", "png", "webp", "gif"] }],
        properties: ["openFile", "multiSelections"]
      }).then(({ canceled, filePaths }) => {
        if (canceled || !filePaths.length) return;
        try { fs.mkdirSync(COVERS_DIR, { recursive: true }); } catch (e) { }
        let added = 0;
        filePaths.forEach(src => {
          const dest = path.join(COVERS_DIR, path.basename(src));
          try { fs.copyFileSync(src, dest); added++; } catch (e) { }
        });
        scanCovers(); persist(); broadcast();
        notify("Covers added", `${added} image${added !== 1 ? "s" : ""} added.`);
      }).catch(() => { });
      break;
    }
  }
});

/* ---------------- broadcast ---------------- */
function buildMilestonesView() {
  try {
    return computeMilestonesSummary(state.milestones || [], state, new Date());
  } catch (e) {
    return { items: [], active: [], nearest: null, combinedReqDaily: 0, actualDailyAvg: 0, onTrack: true };
  }
}

function syncLegacyExamFromMilestones() {
  const sum = buildMilestonesView();
  if (sum.nearest) {
    state.examDate = sum.nearest.date;
    state.examLabel = sum.nearest.title;
    state.examTargetHours = sum.nearest.targetHours || 0;
  } else {
    state.examDate = null;
    state.examLabel = "";
    state.examTargetHours = 0;
  }
}

function buildBroadcastPayload() {
  return {
    ...state,
    appVersion: app.getVersion(),
    storageStatus,
    updateInfo: updateManager.getState(),
    milestoneSummary: buildMilestonesView(),
    streakData: getFocusSummary(),
    musicDir: MUSIC_DIR,
    coversDir: COVERS_DIR
  };
}

function broadcast() {
  const payload = buildBroadcastPayload();
  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) w.webContents.send("state", payload);
  }
  updateTray();
}

/* live tray: tooltip every tick, progress-arc icon every ~10s */
let trayIconTick = 0, lastTrayRunning = null;
function updateTray() {
  if (!tray) return;
  try {
    const mm = String(Math.min(99, Math.floor(Math.max(0, state.remaining) / 60))).padStart(2, "0");
    const ss = String(Math.max(0, state.remaining) % 60).padStart(2, "0");
    const label = state.mode !== "pomodoro" ? (state.mode === "countdown" ? "Countdown" : "Tracking")
      : (state.phase === "focus" ? "Focus" : "Break");
    tray.setToolTip(state.running ? `${mm}:${ss} · ${label} — Dailo` : "Dailo — Focus workspace");
    const total = state.mode === "pomodoro" ? state.durations[state.phase]
      : state.mode === "countdown" ? state.durations.countdown : 0;
    const prog = state.running && total ? Math.min(1, 1 - state.remaining / total) : 0;
    if (++trayIconTick % 10 === 0 || lastTrayRunning !== state.running) {
      lastTrayRunning = state.running;
      tray.setImage(nativeImage.createFromBuffer(trayPng(prog)));
    }
  } catch (e) { /* tray gone */ }
}
function getWindowIconPath() {
  const icoBuild = path.join(__dirname, "build", "icon.ico");
  const icoAsset = path.join(__dirname, "renderer", "assets", "icon.ico");
  const png = path.join(__dirname, "renderer", "assets", "icon.png");
  if (process.platform === "win32") {
    if (fs.existsSync(icoBuild)) return icoBuild;
    if (fs.existsSync(icoAsset)) return icoAsset;
  }
  if (fs.existsSync(png)) return png;
  return undefined;
}
function applyAppIcon() {
  logLife("applyAppIcon called");
  try {
    const iconPath = getWindowIconPath();
    if (!iconPath) return;
    const img = nativeImage.createFromPath(iconPath);
    if (img.isEmpty()) return;
    if (dashWin && !dashWin.isDestroyed()) dashWin.setIcon(img);
    if (widgetWin && !widgetWin.isDestroyed()) widgetWin.setIcon(img);
    if (quickNoteWin && !quickNoteWin.isDestroyed()) quickNoteWin.setIcon(img);
    logLife("applyAppIcon completed successfully");
  } catch (e) { logLife("applyAppIcon error: " + e.message); }
}
function sendEvt(v) {
  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) w.webContents.send("evt", v);
  }
}

/* ---------------- windows ---------------- */
const WIDGET_W = 394;
const WIDGET_H = 340;

/* ---------------- edge dock (floating pill) ---------------- */
const DOCK_W = 22, DOCK_H = 92, PEEK_W = 168;
const SNAP_AT = 10;     // px from right edge that triggers docking
const UNDOCK_AT = 70;   // px dragged away that releases it
let dock = { docked: false, y: null, freeSize: { w: WIDGET_W, h: WIDGET_H } };
let programMove = 0, hoverTimer = null, peeking = false;

function waFor(b) { return screen.getDisplayMatching(b).workArea; }
function moveQuiet(bounds) {
  programMove++; // counter, not flag — overlapping quiet moves must not unmask each other
  widgetWin.setBounds(bounds);
  setTimeout(() => { programMove = Math.max(0, programMove - 1); }, 260);
}
function sendView() {
  if (widgetWin && !widgetWin.isDestroyed())
    widgetWin.webContents.send("view", { docked: dock.docked, peek: peeking });
}
function clampY(y, wa, h) {
  return Math.min(Math.max(y, wa.y + 6), wa.y + wa.height - h - 6);
}
function enterDock() {
  const b = widgetWin.getBounds(), wa = waFor(b);
  dock.docked = true; peeking = false;
  const freeW = (b.width >= 160) ? b.width : WIDGET_W;
  const freeH = (b.height >= 90) ? b.height : WIDGET_H;
  dock.freeSize = { w: freeW, h: freeH };
  dock.y = clampY(b.y, wa, DOCK_H);
  sendView(); // tell the renderer FIRST so its resize handler ignores the dock geometry
  moveQuiet({ x: wa.x + wa.width - DOCK_W, y: dock.y, width: DOCK_W, height: DOCK_H });
  persist(); startHoverWatch();
}
function exitDock(atBounds) {
  const b = atBounds || widgetWin.getBounds(), wa = waFor(b);
  dock.docked = false; peeking = false; stopHoverWatch();
  const w = (dock.freeSize && dock.freeSize.w >= 220) ? dock.freeSize.w : WIDGET_W;
  const h = (dock.freeSize && dock.freeSize.h >= 140) ? dock.freeSize.h : WIDGET_H;
  let x = Math.min(Math.max(b.x + b.width - w, wa.x + 12), wa.x + wa.width - w - UNDOCK_AT - 16);
  const y = clampY(b.y, wa, h);
  moveQuiet({ x, y, width: w, height: h });
  widgetPos = { x, y };
  sendView(); persist();
}
let collapseT = null;
function startHoverWatch() {
  stopHoverWatch();
  hoverTimer = setInterval(() => {
    if (!dock.docked || !widgetWin || widgetWin.isDestroyed() || !widgetWin.isVisible()) return;
    const p = screen.getCursorScreenPoint();
    const b = widgetWin.getBounds();
    const inside = p.x >= b.x - 6 && p.x <= b.x + b.width &&
      p.y >= b.y - 6 && p.y <= b.y + b.height + 6;
    if (inside && !peeking) {
      clearTimeout(collapseT); collapseT = null;
      peeking = true;
      const wa = waFor(b);
      // grow the (transparent) window first, then the panel slides out via CSS
      moveQuiet({ x: wa.x + wa.width - PEEK_W, y: b.y, width: PEEK_W, height: DOCK_H });
      sendView();
    } else if (!inside && peeking && !collapseT) {
      // play the slide-back first, shrink the window after it finishes
      peeking = false;
      sendView();
      collapseT = setTimeout(() => {
        collapseT = null;
        if (!dock.docked || peeking || !widgetWin || widgetWin.isDestroyed()) return;
        const b2 = widgetWin.getBounds(), wa = waFor(b2);
        moveQuiet({ x: wa.x + wa.width - DOCK_W, y: b2.y, width: DOCK_W, height: DOCK_H });
      }, 230);
    }
  }, 60);
}
function stopHoverWatch() {
  clearInterval(hoverTimer); hoverTimer = null;
  clearTimeout(collapseT); collapseT = null;
}

/* ---------------- zoom (Ctrl +/−/0) ---------------- */
function enableZoom(win) {
  win.webContents.on("before-input-event", (e, input) => {
    if (input.control && input.type === "keyDown") {
      const zf = win.webContents.getZoomFactor();
      if (input.key === "=" || input.key === "+") { win.webContents.setZoomFactor(Math.min(3, zf + 0.1)); e.preventDefault(); }
      else if (input.key === "-") { win.webContents.setZoomFactor(Math.max(0.3, zf - 0.1)); e.preventDefault(); }
      else if (input.key === "0") { win.webContents.setZoomFactor(1); e.preventDefault(); }
    }
  });
}

/* ---------------- quick note window ---------------- */
let lastQuickNoteShownAt = 0;
function toggleQuickNote() {
  if (quickNoteWin && !quickNoteWin.isDestroyed()) {
    if (quickNoteWin.isVisible()) {
      quickNoteWin.hide();
    } else {
      lastQuickNoteShownAt = Date.now();
      quickNoteWin.setAlwaysOnTop(true, "screen-saver");
      quickNoteWin.show();
      quickNoteWin.moveTop();
      quickNoteWin.focus();
      quickNoteWin.webContents.send("view", { focus: true });
    }
    return;
  }
  quickNoteWin = new BrowserWindow({
    width: 500, height: 350,
    icon: getWindowIconPath(),
    frame: false, transparent: true, resizable: false,
    alwaysOnTop: true, skipTaskbar: true, hasShadow: false,
    show: false, center: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true, sandbox: true, webSecurity: true
    }
  });
  quickNoteWin.loadFile(path.join(__dirname, "renderer", "quicknote.html"));
  quickNoteWin.once("ready-to-show", () => {
    lastQuickNoteShownAt = Date.now();
    quickNoteWin.setAlwaysOnTop(true, "screen-saver");
    quickNoteWin.show();
    quickNoteWin.moveTop();
    quickNoteWin.focus();
    quickNoteWin.webContents.send("view", { focus: true });
    if (process.env.DAILO_SHOTS) {
      setTimeout(() => {
        if (quickNoteWin && !quickNoteWin.isDestroyed()) {
          quickNoteWin.webContents.capturePage()
            .then(img => fs.writeFile(path.join(SHOT_DIR, "quicknote.png"), img.toPNG(), () => { }))
            .catch(() => { });
        }
      }, 500);
    }
  });
  quickNoteWin.on("blur", () => {
    if (Date.now() - lastQuickNoteShownAt < 700) return;
    setTimeout(() => {
      if (quickNoteWin && !quickNoteWin.isDestroyed() && (Date.now() - lastQuickNoteShownAt >= 700) && !quickNoteWin.isFocused() && !quickNoteWin.webContents.isFocused()) {
        quickNoteWin.hide();
      }
    }, 240);
  });
}

function createWidget() {
  const initW = (widgetSize && widgetSize.w >= 160 && widgetSize.w <= 650) ? widgetSize.w : WIDGET_W;
  const initH = (widgetSize && widgetSize.h >= 90 && widgetSize.h <= 1000) ? widgetSize.h : WIDGET_H;
  widgetWin = new BrowserWindow({
    width: initW,
    height: initH,
    icon: getWindowIconPath(),
    useContentSize: true,
    frame: false,
    transparent: true,
    resizable: true,
    minWidth: 20,   // must not block the 22px dock sliver — undocked minimum
    minHeight: 90,  // is enforced by the resize IPC clamp instead
    maxWidth: 550,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      sandbox: true,
      webSecurity: true
    }
  });
  try {
    widgetWin.setAlwaysOnTop(true);
  } catch (e) { logLife("setAlwaysOnTop error: " + e.message); }

  widgetWin.loadFile(path.join(__dirname, "renderer", "widget.html"));
  widgetWin.webContents.setZoomFactor(1.0);
  widgetWin.webContents.setVisualZoomLevelLimits(1, 1);
  widgetWin.once("ready-to-show", applyAppIcon);

  const wa = screen.getPrimaryDisplay().workArea;
  const pos = widgetPos || { x: wa.x + wa.width - WIDGET_W - 24, y: wa.y + wa.height - WIDGET_H - 40 };
  // never restore off-screen (monitor unplugged / resolution changed)
  const da = screen.getDisplayMatching({ x: pos.x, y: pos.y, width: WIDGET_W, height: WIDGET_H }).workArea;
  pos.x = Math.min(Math.max(pos.x, da.x - WIDGET_W + 80), da.x + da.width - 80);
  pos.y = Math.min(Math.max(pos.y, da.y), da.y + da.height - 80);
  widgetWin.setPosition(pos.x, pos.y);

  widgetWin.on("moved", () => {
    if (programMove) return;
    const b = widgetWin.getBounds();
    const wa = waFor(b);
    if (!dock.docked) {
      if (b.x + b.width >= wa.x + wa.width - SNAP_AT) { enterDock(); return; }
      const cs = widgetWin.getContentSize();
      widgetPos = { x: b.x, y: b.y };
      if (cs[0] >= 160) {
        widgetSize = { w: cs[0], h: cs[1] };
      }
      persist();
    } else {
      if (b.x + b.width <= wa.x + wa.width - UNDOCK_AT) { exitDock(b); return; }
      // slid along the edge - stay pinned at the new height
      dock.y = clampY(b.y, wa, DOCK_H);
      moveQuiet({
        x: wa.x + wa.width - (peeking ? PEEK_W : DOCK_W),
        y: dock.y,
        width: peeking ? PEEK_W : DOCK_W,
        height: DOCK_H
      });
      persist();
    }
  });

  widgetWin.on("resize", () => {
    if (programMove || dock.docked) return;
    const cs = widgetWin.getContentSize();
    if (cs[0] >= 160) {
      widgetSize = { w: cs[0], h: cs[1] };
      persist();
    }
  });

  widgetWin.webContents.on("did-finish-load", () => {
    logLife("widgetWin did-finish-load");
    widgetWin.webContents.setZoomFactor(1.0);
    sendView();
  });
  widgetWin.webContents.on("did-fail-load", (_e, code, desc) => {
    logLife(`widgetWin did-fail-load: ${code} - ${desc}`);
  });
  widgetWin.webContents.on("render-process-gone", (_e, details) => {
    logLife(`widgetWin render-process-gone: ${details.reason} (exitCode: ${details.exitCode})`);
  });

  widgetWin.once("ready-to-show", () => {
    logLife("widgetWin ready-to-show event fired");
    widgetWin.show();
    if (dock.docked) {
      const wa = screen.getPrimaryDisplay().workArea;
      if (dock.y == null) dock.y = wa.y + Math.round(wa.height / 3);
      moveQuiet({ x: wa.x + wa.width - DOCK_W, y: dock.y, width: DOCK_W, height: DOCK_H });
      startHoverWatch();
    }
  });
  widgetWin.webContents.on("did-finish-load", sendView);
  if (process.env.DAILO_PEEK) {
    setTimeout(() => {
      stopHoverWatch();
      peeking = true;
      const wa = screen.getPrimaryDisplay().workArea;
      moveQuiet({ x: wa.x + wa.width - PEEK_W, y: dock.y || wa.y + 200, width: PEEK_W, height: DOCK_H });
      sendView();
    }, 2500);
  }
  widgetWin.on("close", (e) => {
    if (!app.isQuiting) { e.preventDefault(); widgetWin.hide(); }
  });
}

function openDashboard() {
  if (dashWin && !dashWin.isDestroyed()) {
    if (dashWin.isMinimized()) dashWin.restore();
    dashWin.show();
    dashWin.setAlwaysOnTop(true);
    dashWin.focus();
    dashWin.moveTop();
    dashWin.flashFrame(true);
    const clearTop = () => {
      try { if (dashWin && !dashWin.isDestroyed()) dashWin.setAlwaysOnTop(false); } catch (e) { }
    };
    dashWin.once("blur", clearTop);
    setTimeout(clearTop, 3500);
    return;
  }
  const wa = screen.getPrimaryDisplay().workArea;
  const dw = Math.min(1280, wa.width - 30);
  const dh = Math.min(840, wa.height - 30);
  dashWin = new BrowserWindow({
    width: dw,
    height: dh,
    icon: getWindowIconPath(),
    minWidth: Math.min(1080, wa.width - 30),
    minHeight: Math.min(680, wa.height - 30),
    frame: false,
    transparent: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      sandbox: true,
      webSecurity: true
    }
  });
  dashWin.loadFile(path.join(__dirname, "renderer", "dashboard.html"));
  enableZoom(dashWin);

  dashWin.webContents.on("did-finish-load", () => {
    logLife("dashWin did-finish-load");
  });
  dashWin.webContents.on("did-fail-load", (_e, code, desc) => {
    logLife(`dashWin did-fail-load: ${code} - ${desc}`);
  });
  dashWin.webContents.on("render-process-gone", (_e, details) => {
    logLife(`dashWin render-process-gone: ${details.reason} (exitCode: ${details.exitCode})`);
  });
  dashWin.webContents.on("console-message", (_e, level, message, line, sourceId) => {
    if (level >= 2) logLife(`dashWin console [L${level}]: ${message} (${sourceId}:${line})`);
  });

  dashWin.once("ready-to-show", () => {
    logLife("dashWin ready-to-show fired");
    dashWin.show();
    dashWin.setAlwaysOnTop(true);
    dashWin.focus();
    dashWin.moveTop();
    dashWin.flashFrame(true);
    const clearTop = () => {
      try { if (dashWin && !dashWin.isDestroyed()) dashWin.setAlwaysOnTop(false); } catch (e) { }
    };
    dashWin.once("blur", clearTop);
    setTimeout(clearTop, 3500);
    applyAppIcon();
  });

  setTimeout(() => {
    if (dashWin && !dashWin.isDestroyed() && !dashWin.isVisible()) {
      logLife("dashWin ready-to-show fallback triggered: showing window");
      dashWin.show();
      dashWin.focus();
      applyAppIcon();
    }
  }, 1200);

  dashWin.on("maximize", () => {
    dashIsMaxed = true;
    if (dashWin && !dashWin.isDestroyed()) dashWin.webContents.send("view", { dashMax: true });
  });
  dashWin.on("unmaximize", () => {
    dashIsMaxed = false;
    if (dashWin && !dashWin.isDestroyed()) dashWin.webContents.send("view", { dashMax: false });
  });
  dashWin.on("closed", () => {
    dashWin = null;
    dashIsMaxed = false;
    dashNormalBounds = null;
  });
}

function openAnalytics() {
  openDashboard();
  setTimeout(() => {
    if (dashWin && !dashWin.isDestroyed()) {
      dashWin.webContents.send("view", { switchTab: "analytics" });
    }
  }, 160);
}

function getFocusSummary() {
  return engineCalculateFocusSummary(state, new Date());
}

function toggleWidget() {
  if (!widgetWin) return;
  if (widgetWin.isVisible()) widgetWin.hide();
  else { widgetWin.show(); widgetWin.focus(); }
}

/* ---------------- dev: periodic self-capture for design review ---------------- */
const SHOT_DIR = path.join(__dirname, ".shots");
function snap() {
  try { fs.mkdirSync(SHOT_DIR, { recursive: true }); } catch (e) { /* ignore */ }
  if (widgetWin && !widgetWin.isDestroyed() && widgetWin.isVisible()) {
    widgetWin.webContents.capturePage()
      .then(img => fs.writeFile(path.join(SHOT_DIR, "widget.png"), img.toPNG(), () => { }))
      .catch(() => { });
  }
  if (dashWin && !dashWin.isDestroyed() && dashWin.isVisible()) {
    dashWin.webContents.capturePage()
      .then(img => fs.writeFile(path.join(SHOT_DIR, "dashboard.png"), img.toPNG(), () => { }))
      .catch(() => { });
  }
  if (quickNoteWin && !quickNoteWin.isDestroyed() && quickNoteWin.isVisible()) {
    quickNoteWin.webContents.capturePage()
      .then(img => fs.writeFile(path.join(SHOT_DIR, "quicknote.png"), img.toPNG(), () => { }))
      .catch(() => { });
  }
}
if (process.env.DAILO_SHOTS) setInterval(snap, 3000); // dev-only: costs compositor readbacks
if (process.env.DAILO_DEV_OPEN) {
  setTimeout(() => {
    openDashboard();
    openAnalytics();
  }, 800);
}

/* ---------------- tray icon (generated, no assets) ---------------- */
function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function pngChunk(type, data) {
  const t = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function trayPng(progress) {
  const S = 32;
  const raw = Buffer.alloc(S * (S * 4 + 1)); // filter byte + RGBA per row
  const put = (x, y, r, g, b, a) => {
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const o = y * (S * 4 + 1) + 1 + x * 4;
    if (a >= raw[o + 3]) { raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a; }
  };
  const hasRing = typeof progress === "number" && progress > 0;
  const cx = 16, cy = 16;
  const hexR = hasRing ? 8.2 : 11.4;
  // Crisp isometric Dailo cube mark inside system tray
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (x + 0.5) - cx, dy = (y + 0.5) - cy;
    const kx = -0.8660254, ky = 0.5, kz = 0.5773503;
    let hx = Math.abs(dy), hy = Math.abs(dx);
    const dot = 2 * Math.min(kx * hx + ky * hy, 0);
    hx -= dot * kx; hy -= dot * ky;
    hx -= Math.max(-kz * hexR, Math.min(kz * hexR, hx));
    hy -= hexR;
    const dHex = Math.hypot(hx, hy) * Math.sign(hy) - (hasRing ? 1.4 : 1.9);
    const hexA = Math.max(0, Math.min(1, 0.55 - dHex));
    if (hexA > 0) {
      const cut = dx >= -hexR * 0.85 && dx <= -hexR * 0.14 && dy >= -hexR * 0.35 + dx * 0.55 && dy <= hexR * 0.45 + dx * 0.55;
      if (!cut) {
        const cr = Math.round(236 - (dx / hexR) * 14);
        const cg = Math.round(234 + (dy / hexR) * 6);
        const cb = Math.round(248 + (dx / hexR) * 7);
        put(x, y, cr, cg, cb, Math.round(hexA * 255));
      }
    }
  }
  if (hasRing) {
    const lim = progress * Math.PI * 2;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = (x + 0.5) - cx, dy = (y + 0.5) - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= 12.2 && d <= 14.8) {
        let ang = Math.atan2(dx, -dy);
        if (ang < 0) ang += Math.PI * 2;
        const edge = Math.min(1, Math.min(d - 12.2, 14.8 - d) / 0.85);
        const a = Math.round(edge * 255);
        if (ang <= lim) put(x, y, 0xC7, 0xD7, 0xEE, a);
        else put(x, y, 0x88, 0x8C, 0x99, Math.round(a * 0.35));
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(S, 0);
  ihdr.writeUInt32BE(S, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}

function createTray() {
  tray = new Tray(nativeImage.createFromBuffer(trayPng()));
  tray.setToolTip("Dailo — Focus workspace");
  tray.on("click", toggleWidget);
  tray.on("double-click", openDashboard);
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Show / hide widget   (Alt+Shift+D)", click: toggleWidget },
    { label: "Quick Note           (Ctrl+Alt+N)", click: toggleQuickNote },
    { label: "Open dashboard", click: openDashboard },

    { type: "separator" },
    { label: "Start / pause timer  (Alt+Shift+Space)", click: () => { cmds.toggle(); broadcast(); } },
    { label: "Reset timer", click: () => { cmds.reset(); broadcast(); } },
    { type: "separator" },
    { label: "Quit Dailo", click: () => { app.isQuiting = true; app.quit(); } }
  ]));
}

/* ---------------- app lifecycle ---------------- */
function wakeAndShow() {
  if (!app.isReady()) return;
  logLife("wakeAndShow triggered");
  try {
    if (widgetWin && !widgetWin.isDestroyed()) {
      if (dock && dock.docked && typeof exitDock === "function") {
        exitDock();
      }
      if (widgetWin.isMinimized()) widgetWin.restore();
      widgetWin.show();
    }
    if (dashWin && !dashWin.isDestroyed()) {
      if (dashWin.isMinimized()) dashWin.restore();
      dashWin.show();
      dashWin.setAlwaysOnTop(true);
      dashWin.focus();
      dashWin.moveTop();
      dashWin.flashFrame(true);
      const clearTop = () => {
        try { if (dashWin && !dashWin.isDestroyed()) dashWin.setAlwaysOnTop(false); } catch (e) { }
      };
      dashWin.once("blur", clearTop);
      setTimeout(clearTop, 3500);
    } else {
      openDashboard();
    }
  } catch (e) {
    logLife("wakeAndShow error: " + (e && e.message ? e.message : e));
  }
}

const PIPE_NAME = process.env.DAILO_USER_DATA_DIR
  ? `\\\\.\\pipe\\dailo-isolated-${process.pid}`
  : "\\\\.\\pipe\\dailo-rudi-wake-pipe";
const WAKE_FILE = path.join(app.getPath("userData"), "wake.ping");

app.on("second-instance", (event, commandLine, workingDirectory) => {
  logLife("app second-instance received: " + (Array.isArray(commandLine) ? commandLine.join(" ") : commandLine));
  wakeAndShow();
});

function startPrimaryInstance() {
  // Start pipe listener on primary instance
  try {
    const pipeServer = net.createServer((socket) => {
      socket.on("data", (chunk) => {
        const msg = chunk.toString().trim();
        logLife("pipe received: " + msg);
        if (!app.isPackaged && msg === "dev-takeover") {
          logLife("pipe received dev-takeover — flushing state and closing previous instance");
          app.isQuiting = true;
          try { flushActiveBlock(false); flushPersist(); } catch (e) { }
          try { pipeServer.close(); } catch (e) { }
          app.quit();
          setTimeout(() => process.exit(0), 120);
          return;
        } else if (msg === "openDashboard") {
          openDashboard();
        } else if (msg === "openQuickNote") {
          toggleQuickNote();
        } else if (!app.isPackaged && msg.startsWith("capture:")) {
          const target = msg.slice(8).trim();
          const win = target === "widget" ? widgetWin : (target === "quicknote" ? quickNoteWin : dashWin);
          if (win && !win.isDestroyed()) {
            win.webContents.capturePage().then(img => {
              const buf = img.toPNG();
              try { fs.mkdirSync(SHOT_DIR, { recursive: true }); } catch (e) { }
              const out = path.join(SHOT_DIR, `${target}.png`);
              try { fs.writeFileSync(out, buf); } catch (e) { }
              logLife(`captured ${target} to ${out}`);
            }).catch(e => logLife(`capturePage error: ${e.message}`));
          }
        } else if (!app.isPackaged && msg.startsWith("evalWidget:")) {
          const code = msg.slice(11);
          if (widgetWin && !widgetWin.isDestroyed()) {
            widgetWin.webContents.executeJavaScript(code).then(r => logLife("evalWidget result: " + JSON.stringify(r))).catch(e => logLife("evalWidget error: " + e.message));
          }
        } else if (!app.isPackaged && msg.startsWith("evalDash:")) {
          const code = msg.slice(9);
          if (dashWin && !dashWin.isDestroyed()) {
            dashWin.webContents.executeJavaScript(code).then(r => logLife("evalDash result: " + JSON.stringify(r))).catch(e => logLife("evalDash error: " + e.message));
          }
        } else if (!app.isPackaged && msg.startsWith("cmd:")) {
          try {
            const { type, payload } = JSON.parse(msg.slice(4));
            if (cmds[type]) { cmds[type](payload); persist(); broadcast(); }
          } catch (e) { }
        } else {
          wakeAndShow();
        }
      });
    });
    pipeServer.on("error", (e) => logLife("pipe server error: " + e.message));
    pipeServer.listen(PIPE_NAME);
    app.on("will-quit", () => { try { pipeServer.close(); } catch (e) { } });
  } catch (e) { logLife("pipe server init exception: " + e.message); }

  // Watch ping file as secondary fallback
  try {
    let lastWake = 0;
    fs.watchFile(WAKE_FILE, { interval: 350 }, () => {
      const now = Date.now();
      if (now - lastWake > 400) {
        lastWake = now;
        logLife("wake received via file watch");
        wakeAndShow();
      }
    });
  } catch (e) { }


  app.on("will-quit", () => {
    logLife("app will-quit");
    stopMediaServices();
    globalShortcut.unregisterAll();
  });

  function registerHotkeyGroup(accList, handler, label) {
    const okList = [];
    for (const acc of accList) {
      try {
        if (globalShortcut.register(acc, handler)) okList.push(acc);
        else logLife(`shortcut skipped (${label}): ${acc}`);
      } catch (e) {
        logLife(`shortcut err (${label} ${acc}): ${e.message}`);
      }
    }
    return okList;
  }

  app.whenReady().then(() => {
    logLife("app whenReady start");
    try {
      restore();
      logLife("restore completed");
      scanMusic();
      scanCovers();
      Menu.setApplicationMenu(null);
      createWidget();
      logLife("createWidget completed");
      createTray();
      logLife("createTray completed");
      openDashboard();
      logLife("openDashboard completed");
      startAppTracker();
      startMediaDaemon();
      registeredShortcuts = {
        widget: registerHotkeyGroup(["Alt+Shift+D", "CommandOrControl+Alt+D"], toggleWidget, "widget"),
        toggle: registerHotkeyGroup(["Alt+Shift+Space", "Alt+Shift+P", "CommandOrControl+Alt+P"], () => { cmds.toggle(); persist(); broadcast(); }, "toggle"),
        quickNote: registerHotkeyGroup(["CommandOrControl+Alt+N", "Alt+Shift+Q", "Alt+Shift+W"], toggleQuickNote, "quickNote")
      };
      logLife("shortcuts registered: " + JSON.stringify(registeredShortcuts));
      broadcast();
      applyAppIcon();
      updateManager.startSchedule();
      try {
        powerMonitor.on("suspend", () => {
          if (state.running) {
            state.running = false;
            lastT = Date.now();
            if (activeBlock && (state.mode !== "pomodoro" || state.phase === "focus")) {
              activeBlock.pauseCount = (activeBlock.pauseCount || 0) + 1;
              activeBlock.pausedAt = Date.now();
            }
            logLife("powerMonitor suspend: paused active timer");
            flushPersist();
            broadcast();
          }
        });
      } catch (e) { logLife("powerMonitor bind warning: " + e.message); }
      logLife("whenReady fully finished");
    } catch (err) {
      logLife("whenReady ERROR: " + (err && err.stack ? err.stack : err));
    }
  }).catch(err => {
    logLife("whenReady promise REJECTION: " + (err && err.stack ? err.stack : err));
  });

  app.on("before-quit", () => {
    logLife("app before-quit");
    flushActiveBlock(false);
    flushPersist();
  });
  app.on("window-all-closed", () => {
    logLife("app window-all-closed");
  });
}

const gotLock = app.requestSingleInstanceLock();
logLife("requestSingleInstanceLock: " + gotLock);

if (!gotLock) {
  logLife("Did not get lock — signalling primary instance or taking over in dev");
  if (!app.isPackaged) {
    console.log("\n[Dailo] Existing instance detected in development mode. Taking over...\n");
    try {
      const client = net.connect(PIPE_NAME, () => {
        client.write("dev-takeover");
        client.end();
      });
      client.on("error", () => { });
    } catch (e) { }

    setTimeout(() => {
      const retryLock = app.requestSingleInstanceLock();
      logLife("dev retry requestSingleInstanceLock: " + retryLock);
      if (retryLock) {
        console.log("[Dailo] Acquired lock. Starting dev instance...\n");
        startPrimaryInstance();
      } else {
        console.log("[Dailo] Active instance did not yield. Waking existing window...\n");
        try {
          const client = net.connect(PIPE_NAME, () => { client.write("wake"); client.end(); });
          client.on("error", () => { });
        } catch (e) { }
        try { fs.writeFileSync(WAKE_FILE, Date.now().toString()); } catch (e) { }
        setTimeout(() => app.quit(), 300);
      }
    }, 400);
  } else {
    console.log("\n[Dailo] An active instance of Dailo is already running. Focusing window...\n");
    try {
      const client = net.connect(PIPE_NAME, () => { client.write("wake"); client.end(); });
      client.on("error", () => { });
    } catch (e) { }
    try { fs.writeFileSync(WAKE_FILE, Date.now().toString()); } catch (e) { }
    setTimeout(() => app.quit(), 250);
  }
} else {
  startPrimaryInstance();
}
