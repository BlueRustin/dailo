/* Pure analytics, telemetry recording, and narrative briefing engine for Dailo (UMD). */
(function (root) {
"use strict";

const ONE_DAY_MS = 86400000;

/**
 * Format a Date as local unpadded "YYYY-M-D" (canonical history key).
 * @param {Date} [d]
 * @returns {string}
 */
function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/**
 * Parse a "YYYY-M-D" or "YYYY-MM-DD" key into a local midnight Date.
 * @param {string} key
 * @returns {Date|null}
 */
function parseDayKey(key) {
  if (typeof key !== "string") return null;
  const parts = key.split("-").map(Number);
  if (parts.length !== 3) return null;
  const [y, m, d] = parts;
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d) || m < 1 || m > 12 || d < 1 || d > 31) {
    return null;
  }
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/**
 * Ensure a history day bucket has normalized structure.
 * @param {object} container
 * @param {string} key
 * @returns {object}
 */
function ensureDayBucket(container, key) {
  if (!container[key] || typeof container[key] !== "object") {
    container[key] = { sec: 0, sessions: 0, hourly: {}, tasks: {}, items: {}, modes: {} };
  }
  const b = container[key];
  if (typeof b.sec !== "number") b.sec = 0;
  if (typeof b.sessions !== "number") b.sessions = 0;
  if (!b.hourly || typeof b.hourly !== "object") b.hourly = {};
  if (!b.tasks || typeof b.tasks !== "object") b.tasks = {};
  if (!b.items || typeof b.items !== "object") b.items = {};
  if (!b.modes || typeof b.modes !== "object") b.modes = {};
  return b;
}

/**
 * Resolve the currently focused main task label (explicitly pinned or active unchecked item), if any.
 * @param {object} state
 * @returns {string|null}
 */
function getActiveItemLabel(state) {
  if (!state || !Array.isArray(state.subtasks) || state.subtasks.length === 0) return null;
  if (state.activeSubtaskId) {
    const pinned = state.subtasks.find((st) => st && st.id === state.activeSubtaskId && !st.done);
    if (pinned && pinned.t) return String(pinned.t).trim() || null;
  }
  const firstOpen = state.subtasks.find((st) => st && !st.done && st.t);
  return firstOpen ? String(firstOpen.t).trim() || null : null;
}

/**
 * Attribute focused seconds across daily stats, subject, granular task item, mode, hour, and active session.
 * @param {object} state
 * @param {number} eff
 * @param {string} [subjectName]
 * @param {Date} [now]
 */
function recordFocusTime(state, eff, subjectName, now = new Date()) {
  if (!state || typeof eff !== "number" || eff <= 0) return;

  const k = dayKey(now);
  if (!state.stats || state.stats.day !== k) {
    state.stats = { day: k, sessionsToday: 0, focusSecToday: 0 };
  }
  state.stats.focusSecToday += eff;

  if (!state.history || typeof state.history !== "object") state.history = {};
  const h = ensureDayBucket(state.history, k);
  h.sec += eff;

  const curSubject = subjectName || state.task || "General";
  h.tasks[curSubject] = (h.tasks[curSubject] || 0) + eff;

  const curHour = now.getHours();
  h.hourly[curHour] = (h.hourly[curHour] || 0) + eff;

  const modeKey = state.mode || "pomodoro";
  h.modes[modeKey] = (h.modes[modeKey] || 0) + eff;

  const curItem = getActiveItemLabel(state);
  if (curItem) {
    h.items[curItem] = (h.items[curItem] || 0) + eff;
  }

  if (state.activeTask && Array.isArray(state.tasks)) {
    const at = state.tasks.find((x) => x.id === state.activeTask);
    if (at) at.focusSec = (at.focusSec || 0) + eff;
  }

  if (Array.isArray(state.subtasks)) {
    const pinned = state.activeSubtaskId
      ? state.subtasks.find((x) => x && x.id === state.activeSubtaskId && !x.done)
      : null;
    const st = pinned || (curItem ? state.subtasks.find((x) => x && !x.done && x.t && String(x.t).trim() === curItem) : null);
    if (st) st.focusSec = (st.focusSec || 0) + eff;
  }

  const sid = state.activeSession;
  if (sid) {
    if (!h.bySession) h.bySession = {};
    const hs = ensureDayBucket(h.bySession, sid);
    hs.sec += eff;
    hs.hourly[curHour] = (hs.hourly[curHour] || 0) + eff;
    hs.tasks[curSubject] = (hs.tasks[curSubject] || 0) + eff;
    hs.modes[modeKey] = (hs.modes[modeKey] || 0) + eff;
    if (curItem) hs.items[curItem] = (hs.items[curItem] || 0) + eff;

    const as = Array.isArray(state.sessions) ? state.sessions.find((x) => x.id === sid) : null;
    if (as) {
      as.focusSec = (as.focusSec || 0) + eff;
      if (!as.history || typeof as.history !== "object") as.history = {};
      const ash = ensureDayBucket(as.history, k);
      ash.sec += eff;
      ash.hourly[curHour] = (ash.hourly[curHour] || 0) + eff;
      ash.tasks[curSubject] = (ash.tasks[curSubject] || 0) + eff;
      ash.modes[modeKey] = (ash.modes[modeKey] || 0) + eff;
      if (curItem) ash.items[curItem] = (ash.items[curItem] || 0) + eff;
    }
  }
}

/**
 * Record a completed focus session across daily stats, global history, and active session history.
 * @param {object} state
 * @param {string} [subjectName]
 * @param {Date} [now]
 */
function recordSessionCompleted(state, subjectName, now = new Date()) {
  if (!state) return;
  const k = dayKey(now);
  if (!state.stats || state.stats.day !== k) {
    state.stats = { day: k, sessionsToday: 0, focusSecToday: 0 };
  }
  state.stats.sessionsToday += 1;

  if (!state.history || typeof state.history !== "object") state.history = {};
  const hk = ensureDayBucket(state.history, k);
  hk.sessions += 1;

  if (!hk.taskSessions) hk.taskSessions = {};
  const curSubject = subjectName || state.task || "General";
  hk.taskSessions[curSubject] = (hk.taskSessions[curSubject] || 0) + 1;

  const sid = state.activeSession;
  if (sid) {
    if (!hk.bySession) hk.bySession = {};
    const hs = ensureDayBucket(hk.bySession, sid);
    hs.sessions += 1;

    const as = Array.isArray(state.sessions) ? state.sessions.find((x) => x.id === sid) : null;
    if (as) {
      as.pomos = (as.pomos || 0) + 1;
      if (!as.history || typeof as.history !== "object") as.history = {};
      const ash = ensureDayBucket(as.history, k);
      ash.sessions += 1;
    }
  }
}

/**
 * Record break seconds completed during Pomodoro breaks across global and workspace history.
 * @param {object} state
 * @param {number} sec
 * @param {Date} [now]
 */
function recordBreakTime(state, sec, now = new Date()) {
  if (!state || typeof sec !== "number" || sec <= 0) return;
  const k = dayKey(now);
  if (!state.history || typeof state.history !== "object") state.history = {};
  const hk = ensureDayBucket(state.history, k);
  hk.breakSec = (hk.breakSec || 0) + sec;

  const sid = state.activeSession;
  if (sid) {
    if (!hk.bySession) hk.bySession = {};
    const hs = ensureDayBucket(hk.bySession, sid);
    hs.breakSec = (hs.breakSec || 0) + sec;

    const as = Array.isArray(state.sessions) ? state.sessions.find((x) => x.id === sid) : null;
    if (as) {
      if (!as.history || typeof as.history !== "object") as.history = {};
      const ash = ensureDayBucket(as.history, k);
      ash.breakSec = (ash.breakSec || 0) + sec;
    }
  }
}

/**
 * Compute streak, best streak, and grace-day status from any history map.
 * A day qualifies when sessions >= 1 or sec >= 1200 (20 min). Up to 1 missed day preserves streak (grace).
 * @param {object} historyMap
 * @param {Date} [now]
 * @param {{sessionsToday?: number, focusSecToday?: number}|null} [todayStats]
 * @returns {{streak: number, bestStreak: number, graceActive: boolean}}
 */
function computeStreakFromHistory(historyMap, now = new Date(), todayStats = null) {
  const todayStr = dayKey(now);
  const todayParsed = parseDayKey(todayStr);
  const activeDatesMap = new Map();

  for (const [d, entry] of Object.entries(historyMap || {})) {
    if (!entry) continue;
    const sessions = entry.sessions || 0;
    const sec = entry.sec || 0;
    if (sessions >= 1 || sec >= 1200) {
      const parsed = parseDayKey(d);
      if (parsed) activeDatesMap.set(d, parsed);
    }
  }

  if (todayStats) {
    const todaySessions = todayStats.sessionsToday || 0;
    const todaySec = todayStats.focusSecToday || 0;
    if (todaySessions >= 1 || todaySec >= 1200) {
      activeDatesMap.set(todayStr, todayParsed);
    }
  }

  const sortedDates = Array.from(activeDatesMap.keys()).sort(
    (a, b) => activeDatesMap.get(a) - activeDatesMap.get(b)
  );

  let currentStreak = 0;
  let bestStreak = 0;
  let lastDate = null;

  for (const d of sortedDates) {
    const curDate = activeDatesMap.get(d);
    if (!lastDate) {
      currentStreak = 1;
    } else {
      const diff = Math.round((curDate - lastDate) / ONE_DAY_MS);
      if (diff === 1 || diff === 2) {
        currentStreak++;
      } else {
        currentStreak = 1;
      }
    }
    if (currentStreak > bestStreak) bestStreak = currentStreak;
    lastDate = curDate;
  }

  let graceActive = false;
  if (lastDate && todayParsed) {
    const diffFromToday = Math.round((todayParsed - lastDate) / ONE_DAY_MS);
    if (diffFromToday <= 1) {
      graceActive = false;
    } else if (diffFromToday === 2) {
      graceActive = true;
    } else {
      currentStreak = 0;
      graceActive = false;
    }
  } else {
    currentStreak = 0;
    graceActive = false;
  }

  return { streak: currentStreak, bestStreak, graceActive };
}

/**
 * Compute genuine streak metrics and lifetime/today focus totals without gamified XP.
 * @param {object} state
 * @param {Date} [now]
 * @returns {object}
 */
function calculateFocusSummary(state, now = new Date()) {
  const todayStr = dayKey(now);
  const { streak: currentStreak, bestStreak, graceActive } = computeStreakFromHistory(
    state && state.history,
    now,
    state && state.stats && state.stats.day === todayStr ? state.stats : null
  );

  let totalFocusSec = 0;
  let totalSessions = 0;
  for (const entry of Object.values((state && state.history) || {})) {
    if (!entry) continue;
    totalFocusSec += entry.sec || 0;
    totalSessions += entry.sessions || 0;
  }

  const todayBucket = state && state.history ? state.history[todayStr] : null;
  const focusSecToday = (state && state.stats && state.stats.day === todayStr)
    ? (state.stats.focusSecToday || 0)
    : (todayBucket ? (todayBucket.sec || 0) : 0);
  const sessionsToday = (state && state.stats && state.stats.day === todayStr)
    ? (state.stats.sessionsToday || 0)
    : (todayBucket ? (todayBucket.sessions || 0) : 0);

  return {
    streak: currentStreak,
    bestStreak,
    totalFocusSec,
    totalSessions,
    focusSecToday,
    sessionsToday,
    todayStr,
    graceActive
  };
}

/**
 * Append a completed or partial focus block (>= 60s) to state.sessionLogs.
 * @param {object} state
 * @param {{durSec: number, mode?: string, completed?: boolean, tsStart?: number, tsEnd?: number, subject?: string, taskTitle?: string|null, sessionId?: string|null, sessionName?: string|null}} entry
 * @param {Date} [now]
 * @returns {object|null}
 */
function appendSessionLog(state, entry, now = new Date()) {
  const minDur = (entry && entry.completed) ? 15 : 60;
  if (!state || !entry || typeof entry.durSec !== "number" || entry.durSec < minDur) return null;
  if (!Array.isArray(state.sessionLogs)) state.sessionLogs = [];

  const tsEnd = entry.tsEnd || now.getTime();
  const durSec = Math.round(entry.durSec);
  const tsStart = entry.tsStart || (tsEnd - durSec * 1000);
  const sessObj = Array.isArray(state.sessions)
    ? state.sessions.find((s) => s.id === (entry.sessionId || state.activeSession))
    : null;

  const logEntry = {
    id: `${tsEnd.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    dayKey: dayKey(new Date(tsEnd)),
    tsStart,
    tsEnd,
    durSec,
    mode: entry.mode || state.mode || "pomodoro",
    sessionId: entry.sessionId || state.activeSession || null,
    sessionName: entry.sessionName || (sessObj ? sessObj.name : "Focus session"),
    subject: entry.subject || state.task || "General",
    taskTitle: entry.taskTitle !== undefined ? entry.taskTitle : getActiveItemLabel(state),
    completed: !!entry.completed,
    pauseCount: Math.max(0, Math.round(Number(entry.pauseCount) || 0)),
    pausedSec: Math.max(0, Math.round(Number(entry.pausedSec) || 0))
  };

  state.sessionLogs.unshift(logEntry);
  if (state.sessionLogs.length > 2000) state.sessionLogs.length = 2000;
  return logEntry;
}

/**
 * Tag a recorded focus log entry with self-reported focus quality.
 * @param {object} state
 * @param {{id?: string, rating: string}} payload
 * @returns {object|null}
 */
function tagSessionLog(state, payload) {
  if (!state || !Array.isArray(state.sessionLogs) || !state.sessionLogs.length || !payload) return null;
  const target = payload.id
    ? state.sessionLogs.find((x) => x && x.id === payload.id)
    : state.sessionLogs[0];
  if (!target) return null;
  if (payload.rating === "" || payload.rating === null) {
    delete target.rating;
    return target;
  }
  const valid = ["deep", "good", "distracted"];
  const rating = valid.includes(payload.rating) ? payload.rating : null;
  if (!rating) return null;
  target.rating = rating;
  return target;
}

/**
 * Shared bucket delta mutator for adding or removing focus logs safely (>= 0 clamped).
 */
function applyHistoryDelta(bucket, { secDelta = 0, sessDelta = 0, hour, subject, taskTitle, mode }) {
  if (!bucket || typeof bucket !== "object") return;
  if (secDelta) bucket.sec = Math.max(0, (bucket.sec || 0) + secDelta);
  if (sessDelta) bucket.sessions = Math.max(0, (bucket.sessions || 0) + sessDelta);
  const bump = (map, key, val) => {
    if (!map || key == null || !val) return;
    const next = Math.max(0, (map[key] || 0) + val);
    if (next > 0) map[key] = next;
    else delete map[key];
  };
  if (secDelta) {
    if (typeof hour === "number" && hour >= 0 && hour < 24) bump(bucket.hourly, hour, secDelta);
    if (subject) bump(bucket.tasks, subject, secDelta);
    if (taskTitle) bump(bucket.items, taskTitle, secDelta);
    if (mode) bump(bucket.modes, mode, secDelta);
  }
  if (sessDelta && subject && bucket.taskSessions) {
    bump(bucket.taskSessions, subject, sessDelta);
  }
}

/**
 * Retroactively record a focus session (e.g. offline reading or missed timer) into state history & sessionLogs.
 * @param {object} state
 * @param {object} payload
 * @param {Date} [now]
 * @returns {object|null}
 */
function addManualSessionLog(state, payload, now = new Date()) {
  if (!state || !payload || typeof payload !== "object") return null;
  const durMin = Number(payload.durationMin);
  if (!Number.isFinite(durMin) || durMin < 1 || durMin > 480) return null;
  const durSec = Math.round(durMin) * 60;

  let baseDate = now;
  if (payload.date && /^\d{4}-\d{2}-\d{2}$/.test(String(payload.date).trim())) {
    const [yy, mm, dd] = String(payload.date).trim().split("-").map(Number);
    baseDate = new Date(yy, mm - 1, dd);
  }
  let hh = now.getHours();
  let mi = now.getMinutes();
  if (payload.startTime && /^\d{1,2}:\d{2}$/.test(String(payload.startTime).trim())) {
    const [ph, pm] = String(payload.startTime).trim().split(":").map(Number);
    if (ph >= 0 && ph < 24 && pm >= 0 && pm < 60) { hh = ph; mi = pm; }
  }
  const startDt = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), hh, mi, 0, 0);
  const tsStart = startDt.getTime();
  const tsEnd = tsStart + durSec * 1000;
  const endDt = new Date(tsEnd);
  const k = dayKey(startDt);
  const hour = startDt.getHours();

  const sid = payload.sessionId || state.activeSession || null;
  const sessions = Array.isArray(state.sessions) ? state.sessions : [];
  const sessObj = sid ? sessions.find((s) => s && s.id === sid) : null;
  const subject = String(payload.subject || state.task || "General").trim().slice(0, 80) || "General";
  const taskTitle = payload.taskTitle ? String(payload.taskTitle).trim().slice(0, 120) : null;
  const mode = ["pomodoro", "stopwatch", "countdown"].includes(payload.mode) ? payload.mode : "pomodoro";
  const rating = ["deep", "good", "distracted"].includes(payload.rating) ? payload.rating : null;

  if (!state.history || typeof state.history !== "object") state.history = {};
  const hk = ensureDayBucket(state.history, k);
  if (!hk.taskSessions) hk.taskSessions = {};
  applyHistoryDelta(hk, { secDelta: durSec, sessDelta: 1, hour, subject, taskTitle, mode });

  if (sid) {
    if (!hk.bySession) hk.bySession = {};
    applyHistoryDelta(ensureDayBucket(hk.bySession, sid), { secDelta: durSec, sessDelta: 1, hour, subject, taskTitle, mode });
    if (sessObj) {
      sessObj.focusSec = (sessObj.focusSec || 0) + durSec;
      sessObj.pomos = (sessObj.pomos || 0) + 1;
      if (!sessObj.history || typeof sessObj.history !== "object") sessObj.history = {};
      applyHistoryDelta(ensureDayBucket(sessObj.history, k), { secDelta: durSec, sessDelta: 1, hour, subject, taskTitle, mode });
    }
  }

  if (k === dayKey(now)) {
    if (!state.stats || state.stats.day !== k) state.stats = { day: k, sessionsToday: 0, focusSecToday: 0 };
    state.stats.focusSecToday = (state.stats.focusSecToday || 0) + durSec;
    state.stats.sessionsToday = (state.stats.sessionsToday || 0) + 1;
  }

  if (!Array.isArray(state.sessionLogs)) state.sessionLogs = [];
  const logEntry = {
    id: `man-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    dayKey: k,
    tsStart,
    tsEnd,
    durSec,
    mode,
    sessionId: sid,
    sessionName: (sessObj && sessObj.name) || "Focus session",
    subject,
    taskTitle,
    completed: true,
    manual: true,
    pauseCount: 0,
    pausedSec: 0,
    ...(rating ? { rating } : {})
  };
  if (endDt && !Number.isNaN(endDt.getTime())) {
    state.sessionLogs.unshift(logEntry);
    state.sessionLogs.sort((a, b) => (b.tsEnd || 0) - (a.tsEnd || 0));
    if (state.sessionLogs.length > 2000) state.sessionLogs.length = 2000;
  }
  return logEntry;
}

/**
 * Remove a recorded session log entry and roll back its telemetry cleanly (>= 0 clamped).
 * @param {object} state
 * @param {string} logId
 * @param {Date} [now]
 * @returns {object|null}
 */
function deleteSessionLog(state, logId, now = new Date()) {
  if (!state || !logId || !Array.isArray(state.sessionLogs)) return null;
  const idx = state.sessionLogs.findIndex((l) => l && l.id === logId);
  if (idx < 0) return null;
  const [entry] = state.sessionLogs.splice(idx, 1);
  const k = entry.dayKey;
  const secDelta = -(Math.max(0, entry.durSec || 0));
  const sessDelta = entry.completed !== false ? -1 : 0;
  const hour = entry.tsStart ? new Date(entry.tsStart).getHours() : -1;
  const deltaOpts = { secDelta, sessDelta, hour, subject: entry.subject, taskTitle: entry.taskTitle, mode: entry.mode };

  if (k && state.history && state.history[k]) {
    applyHistoryDelta(state.history[k], deltaOpts);
    if (entry.sessionId && state.history[k].bySession && state.history[k].bySession[entry.sessionId]) {
      applyHistoryDelta(state.history[k].bySession[entry.sessionId], deltaOpts);
    }
  }
  if (entry.sessionId && Array.isArray(state.sessions)) {
    const sessObj = state.sessions.find((s) => s && s.id === entry.sessionId);
    if (sessObj) {
      if (secDelta) sessObj.focusSec = Math.max(0, (sessObj.focusSec || 0) + secDelta);
      if (sessDelta) sessObj.pomos = Math.max(0, (sessObj.pomos || 0) + sessDelta);
      if (k && sessObj.history && sessObj.history[k]) applyHistoryDelta(sessObj.history[k], deltaOpts);
    }
  }
  if (k === dayKey(now) && state.stats && state.stats.day === k) {
    if (secDelta) state.stats.focusSecToday = Math.max(0, (state.stats.focusSecToday || 0) + secDelta);
    if (sessDelta) state.stats.sessionsToday = Math.max(0, (state.stats.sessionsToday || 0) + sessDelta);
  }
  return entry;
}

/**
 * Parse inline estimation shorthand (~2 rounds, ~45m, ~1h) from a task title.
 * @param {string} raw
 * @param {number} [focusDurSec]
 * @returns {{title: string, estPomos: number|null, estSec: number|null}}
 */
function parseTaskInput(raw, focusDurSec = 1500) {
  let str = String(raw || "").trim();
  if (!str) return { title: "", estPomos: null, estSec: null };
  let estPomos = null;
  let estSec = null;
  const m = str.match(/(?:^|\s)~(\d+)\s*([mh])?\b/i);
  if (m) {
    const val = Math.max(1, parseInt(m[1], 10) || 1);
    const unit = (m[2] || "").toLowerCase();
    const baseRound = (typeof focusDurSec === "number" && focusDurSec >= 60) ? focusDurSec : 1500;
    if (unit === "h") {
      estSec = Math.min(12 * 3600, val * 3600);
      estPomos = Math.max(1, Math.round(estSec / baseRound));
    } else if (unit === "m") {
      estSec = Math.min(12 * 3600, Math.max(60, val * 60));
      estPomos = Math.max(1, Math.round(estSec / baseRound));
    } else {
      estPomos = Math.min(24, val);
      estSec = estPomos * baseRound;
    }
    str = str.replace(m[0], " ").replace(/\s+/g, " ").trim();
  }
  return { title: str.slice(0, 120), estPomos, estSec };
}

/**
 * Format a focus session log entry as a plain Markdown bullet for daily notes.
 * @param {object} entry
 * @returns {string}
 */
function formatDailyFocusMarkdown(entry) {
  if (!entry) return "";
  const pad = (n) => String(n).padStart(2, "0");
  const fmtHm = (ts) => {
    const d = new Date(ts);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const label = entry.taskTitle || entry.subject || "Focus block";
  const range = (entry.tsStart && entry.tsEnd) ? `${fmtHm(entry.tsStart)}–${fmtHm(entry.tsEnd)}` : "";
  const subjTag = entry.subject ? ` #${String(entry.subject).trim().replace(/\s+/g, "-")}` : "";
  const mins = Math.max(1, Math.round((entry.durSec || 60) / 60));
  const ratingPart = entry.rating ? ` · ${entry.rating}` : "";
  const check = entry.completed ? "[x]" : "[ ]";
  return `- ${check} ${label}${range ? ` — \`${range}\`` : ""}${subjTag} (${mins}m${ratingPart})`;
}

/**
 * Reorder an array item cleanly from index `from` to index `to` (in-place).
 * @param {Array} list
 * @param {number} from
 * @param {number} to
 * @returns {boolean}
 */
function reorderListItem(list, from, to) {
  if (!Array.isArray(list) || !Number.isInteger(from) || !Number.isInteger(to)) return false;
  if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) return false;
  const [moved] = list.splice(from, 1);
  list.splice(to, 0, moved);
  return true;
}

/**
 * Compute planning calibration ratio (`actualSec / estSec`) across estimated tasks.
 * @param {Array} subtasks
 * @returns {{count: number, totalEstSec: number, totalActSec: number, ratio: number|null, avgEstMin: number, avgActMin: number}}
 */
function computePlanningCalibration(subtasks) {
  let count = 0;
  let totalEstSec = 0;
  let totalActSec = 0;
  for (const item of (Array.isArray(subtasks) ? subtasks : [])) {
    if (!item || !(item.estSec > 0) || !(item.focusSec >= 60)) continue;
    count++;
    totalEstSec += item.estSec;
    totalActSec += item.focusSec;
  }
  if (!count || !totalEstSec) {
    return { count: 0, totalEstSec: 0, totalActSec: 0, ratio: null, avgEstMin: 0, avgActMin: 0 };
  }
  return {
    count,
    totalEstSec,
    totalActSec,
    ratio: Math.round((totalActSec / totalEstSec) * 100) / 100,
    avgEstMin: Math.round(totalEstSec / count / 60),
    avgActMin: Math.round(totalActSec / count / 60)
  };
}

/**
 * Compute Monday-Sunday average focus distribution and identify best weekday.
 * @param {object} hist
 * @param {Set<string>|null} [allowedDayKeys]
 */
function computeWeekdayBreakdown(hist, allowedDayKeys = null) {
  const shorts = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const fulls = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const buckets = shorts.map((short, idx) => ({ idx, short, full: fulls[idx], totalSec: 0, activeDays: 0, avgSec: 0 }));
  for (const [k, rec] of Object.entries(hist || {})) {
    if (allowedDayKeys && !allowedDayKeys.has(k)) continue;
    const sec = (rec && rec.sec) || 0;
    if (sec <= 0) continue;
    const d = parseDayKey(k);
    if (!d) continue;
    const monIdx = (d.getDay() + 6) % 7;
    buckets[monIdx].totalSec += sec;
    buckets[monIdx].activeDays += 1;
  }
  let best = null;
  for (const b of buckets) {
    b.avgSec = b.activeDays > 0 ? Math.round(b.totalSec / b.activeDays) : 0;
    if (b.avgSec > 0 && (!best || b.avgSec > best.avgSec)) best = b;
  }
  return { days: buckets, bestDay: best };
}

/**
 * Aggregate history buckets into W Mon-Sun calendar weeks ending with the current week.
 * @param {object} hist
 * @param {number} [weeks]
 * @param {Date} [now]
 */
function computeWeeklyTrend(hist, weeks = 12, now = new Date()) {
  const count = Math.max(2, Math.min(26, Math.round(weeks) || 12));
  const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const curMonIdx = (cur.getDay() + 6) % 7;
  const curMon = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - curMonIdx);
  const MONTHS_U = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const list = [];
  for (let w = count - 1; w >= 0; w--) {
    const wStart = new Date(curMon.getFullYear(), curMon.getMonth(), curMon.getDate() - w * 7);
    let totalSec = 0;
    let activeDays = 0;
    for (let d = 0; d < 7; d++) {
      const day = new Date(wStart.getFullYear(), wStart.getMonth(), wStart.getDate() + d);
      const sec = (hist && hist[dayKey(day)] && hist[dayKey(day)].sec) || 0;
      if (sec > 0) { totalSec += sec; activeDays += 1; }
    }
    list.push({
      weekKey: dayKey(wStart),
      label: `${MONTHS_U[wStart.getMonth()]}.${wStart.getDate()}`,
      totalSec,
      activeDays
    });
  }
  return list;
}

/**
 * Compute diagnostic cognitive focus metrics from logs and hourly history.
 * @param {object} hist
 * @param {Array} sessionLogs
 * @param {Set<string>|null} [allowedDayKeys]
 */
function computeCognitiveInsights(hist, sessionLogs, allowedDayKeys = null) {
  const logs = (Array.isArray(sessionLogs) ? sessionLogs : []).filter(
    (l) => l && (!allowedDayKeys || allowedDayKeys.has(l.dayKey))
  );
  const totalBlocks = logs.length;
  const completedBlocks = logs.filter((l) => l.completed !== false).length;
  const totalLogSec = logs.reduce((a, l) => a + (l.durSec || 0), 0);
  const totalPauses = logs.reduce((a, l) => a + (l.pauseCount || 0), 0);
  const totalPausedSec = logs.reduce((a, l) => a + (l.pausedSec || 0), 0);
  const unbrokenBlocks = logs.filter((l) => l.completed !== false && !(l.pauseCount > 0)).length;
  const rated = logs.filter((l) => l.rating);
  const deepCount = rated.filter((l) => l.rating === "deep").length;

  let breakSec = 0;
  for (const [k, rec] of Object.entries(hist || {})) {
    if (allowedDayKeys && !allowedDayKeys.has(k)) continue;
    breakSec += (rec && rec.breakSec) || 0;
  }
  const weekday = computeWeekdayBreakdown(hist, allowedDayKeys);

  const hrSec = new Array(24).fill(0);
  const hrDeep = new Array(24).fill(0);
  const hrRated = new Array(24).fill(0);

  if (logs.length) {
    for (const l of logs) {
      if (!l.tsStart) continue;
      const h = new Date(l.tsStart).getHours();
      hrSec[h] += l.durSec || 0;
      if (l.rating) {
        hrRated[h] += 1;
        if (l.rating === "deep") hrDeep[h] += 1;
      }
    }
  } else {
    for (const [k, rec] of Object.entries(hist || {})) {
      if (allowedDayKeys && !allowedDayKeys.has(k)) continue;
      for (const [hStr, sec] of Object.entries((rec && rec.hourly) || {})) {
        const h = Number(hStr);
        if (h >= 0 && h < 24) hrSec[h] += sec || 0;
      }
    }
  }

  let peakHour = -1;
  let bestScore = 0;
  for (let h = 0; h < 24; h++) {
    if (hrSec[h] <= 0) continue;
    const bonus = hrRated[h] ? (1 + (hrDeep[h] / hrRated[h]) * 0.5) : 1;
    const score = hrSec[h] * bonus;
    if (score > bestScore) { bestScore = score; peakHour = h; }
  }

  let peakDeepPct = null;
  if (peakHour >= 0 && hrRated[peakHour] > 0) {
    peakDeepPct = Math.round((hrDeep[peakHour] / hrRated[peakHour]) * 100);
  }

  return {
    totalBlocks,
    completedBlocks,
    completionPct: totalBlocks ? Math.round((completedBlocks / totalBlocks) * 100) : null,
    avgBlockSec: totalBlocks ? Math.round(totalLogSec / totalBlocks) : 0,
    totalPauses,
    totalPausedSec,
    unbrokenBlocks,
    unbrokenPct: totalBlocks ? Math.round((unbrokenBlocks / totalBlocks) * 100) : null,
    breakSec,
    bestWeekday: weekday.bestDay,
    ratedCount: rated.length,
    deepCount,
    deepPct: rated.length ? Math.round((deepCount / rated.length) * 100) : null,
    peakHour,
    peakHourSec: peakHour >= 0 ? hrSec[peakHour] : 0,
    peakDeepPct
  };
}

/**
 * Compute hourly quality distribution, friction/drift windows, and idle subjects for pattern diagnostics.
 */
function computePatternDiagnostics({ hist = {}, logs = [], allowedDayKeys = null, now = new Date() } = {}) {
  const twoHour = Array.from({ length: 12 }, (_, idx) => ({
    idx,
    h1: idx * 2,
    totalSec: 0,
    deepSec: 0,
    goodSec: 0,
    driftSec: 0,
    otherSec: 0,
    pauseCount: 0,
    blocks: 0
  }));

  const scopedLogs = (Array.isArray(logs) ? logs : []).filter(
    (l) => l && (!allowedDayKeys || allowedDayKeys.has(l.dayKey))
  );
  if (scopedLogs.length) {
    for (const l of scopedLogs) {
      const hr = l.tsStart ? new Date(l.tsStart).getHours() : -1;
      if (hr < 0 || hr > 23) continue;
      const b = twoHour[Math.floor(hr / 2)];
      const sec = l.durSec || 0;
      b.totalSec += sec;
      b.blocks += 1;
      b.pauseCount += l.pauseCount || 0;
      if (l.rating === "deep") b.deepSec += sec;
      else if (l.rating === "good") b.goodSec += sec;
      else if (l.rating === "distracted") b.driftSec += sec;
      else b.otherSec += sec;
    }
  } else {
    for (const [k, rec] of Object.entries(hist || {})) {
      if (allowedDayKeys && !allowedDayKeys.has(k)) continue;
      for (const [hStr, sec] of Object.entries((rec && rec.hourly) || {})) {
        const h = Number(hStr);
        if (h >= 0 && h < 24 && sec > 0) {
          const b = twoHour[Math.floor(h / 2)];
          b.totalSec += sec;
          b.otherSec += sec;
        }
      }
    }
  }

  let frictionBucket = null;
  let maxFrictionScore = 0;
  for (const b of twoHour) {
    const score = b.driftSec + b.pauseCount * 600;
    if (score > maxFrictionScore) { maxFrictionScore = score; frictionBucket = b; }
  }

  const refMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const subjStats = {};
  for (const [dk, rec] of Object.entries(hist || {})) {
    const dt = parseDayKey(dk);
    if (!dt || !rec || !rec.tasks) continue;
    const dayMs = dt.getTime();
    for (const [name, sec] of Object.entries(rec.tasks)) {
      if (!sec || sec <= 0 || name === "General") continue;
      if (!subjStats[name]) subjStats[name] = { name, totalSec: 0, lastDayMs: dayMs, lastDayKey: dk };
      subjStats[name].totalSec += sec;
      if (dayMs > subjStats[name].lastDayMs) {
        subjStats[name].lastDayMs = dayMs;
        subjStats[name].lastDayKey = dk;
      }
    }
  }
  const idleSubjects = Object.values(subjStats)
    .map((s) => ({ ...s, idleDays: Math.max(0, Math.round((refMid - s.lastDayMs) / ONE_DAY_MS)) }))
    .filter((s) => s.totalSec >= 1800 && s.idleDays >= 3)
    .sort((a, b) => b.idleDays - a.idleDays);

  return {
    twoHour,
    frictionWindow: frictionBucket ? fmtHourRange(frictionBucket.h1) : null,
    frictionPauses: frictionBucket ? frictionBucket.pauseCount : 0,
    frictionDriftSec: frictionBucket ? frictionBucket.driftSec : 0,
    idleSubjects
  };
}

/**
 * Compute required daily pace toward an exam or project deadline.
 * @param {string|null} examDateStr "YYYY-MM-DD"
 * @param {number} targetHours
 * @param {number} completedHours
 * @param {Date} [now]
 */
function computeExamPace(examDateStr, targetHours, completedHours, now = new Date()) {
  if (!examDateStr || typeof examDateStr !== "string") return null;
  const parts = examDateStr.split("-").map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
  const targetMid = new Date(parts[0], parts[1] - 1, parts[2]);
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysLeft = Math.round((targetMid - todayMid) / 86400000);
  const goalH = Math.max(0, Number(targetHours) || 0);
  const doneH = Math.max(0, Number(completedHours) || 0);
  const remainingHours = Math.max(0, Math.round((goalH - doneH) * 100) / 100);
  const requiredDaily = daysLeft > 0
    ? Math.round((remainingHours / daysLeft) * 100) / 100
    : remainingHours;
  return {
    daysLeft,
    targetHours: goalH,
    completedHours: doneH,
    remainingHours,
    requiredDaily,
    overdue: daysLeft < 0
  };
}

/**
 * Compute multi-milestone countdowns and weighted required daily pace.
 * Only sums focus hours logged ON OR AFTER each milestone's startDay,
 * optionally scoped to a specific workspace or subject.
 */
function computeMilestonesSummary(milestones, st = {}, now = new Date()) {
  const list = Array.isArray(milestones) ? milestones : [];
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const globalMerged = Object.assign({}, st.history || {});
  const curSess = (st.sessions || []).find(s => s && s.id === st.activeSession);
  if (curSess && curSess.history) {
    for (const [k, v] of Object.entries(curSess.history)) {
      if (!globalMerged[k]) globalMerged[k] = v;
    }
  }

  let rolling7Sec = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(todayMid.getTime() - i * 86400000);
    rolling7Sec += (globalMerged[dayKey(d)] && globalMerged[dayKey(d)].sec) || 0;
  }
  const actualDailyAvg = Math.round((rolling7Sec / 3600 / 7) * 100) / 100;

  const enriched = [];
  for (const raw of list) {
    if (!raw || !raw.date) continue;
    const parts = String(raw.date).split("-").map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) continue;
    const targetMid = new Date(parts[0], parts[1] - 1, parts[2]);
    const daysLeft = Math.round((targetMid - todayMid) / 86400000);
    const startDt = parseDayKey(raw.startDay || dayKey(todayMid)) || todayMid;
    const targetHours = Math.max(0, Number(raw.targetHours) || 0);
    const hasBudget = targetHours > 0;
    const scopeType = raw.scopeType === "workspace" || raw.scopeType === "subject" ? raw.scopeType : "all";
    const scopeId = String(raw.scopeId || "");

    let doneSec = 0;
    if (hasBudget) {
      let srcHist = globalMerged;
      if (scopeType === "workspace" && scopeId) {
        const ws = (st.sessions || []).find(s => s && s.id === scopeId);
        srcHist = (ws && ws.history) || {};
      }
      for (const [dk, rec] of Object.entries(srcHist)) {
        if (!rec) continue;
        const dt = parseDayKey(dk);
        if (!dt || dt < startDt) continue;
        if (scopeType === "subject" && scopeId) {
          doneSec += (rec.tasks && rec.tasks[scopeId]) || 0;
        } else {
          doneSec += rec.sec || 0;
        }
      }
    }

    const doneHours = Math.round((doneSec / 3600) * 100) / 100;
    const remHours = hasBudget ? Math.max(0, Math.round((targetHours - doneHours) * 100) / 100) : 0;
    const reqDaily = hasBudget
      ? (daysLeft > 0 ? Math.round((remHours / daysLeft) * 100) / 100 : remHours)
      : 0;

    enriched.push({
      id: raw.id || "",
      title: raw.title || "Milestone",
      date: raw.date,
      startDay: raw.startDay || dayKey(todayMid),
      scopeType,
      scopeId,
      targetHours,
      hasBudget,
      doneHours,
      remHours,
      reqDaily,
      daysLeft,
      overdue: daysLeft < 0,
      done: !!raw.done
    });
  }

  const active = enriched.filter(m => !m.done).sort((a, b) => a.daysLeft - b.daysLeft);
  const upcoming = active.filter(m => m.daysLeft >= 0);
  const nearest = upcoming[0] || active[0] || null;
  const combinedReqDaily = Math.round(
    active.filter(m => m.hasBudget && m.daysLeft >= 0).reduce((s, m) => s + m.reqDaily, 0) * 100
  ) / 100;

  return {
    items: enriched,
    active,
    nearest,
    combinedReqDaily,
    actualDailyAvg,
    onTrack: combinedReqDaily === 0 || actualDailyAvg >= combinedReqDaily
  };
}

/**
 * Determine whether an incomplete task has sat untouched past idleDays and belongs in Backlog.
 */
function isBacklogTask(item, nowMs = Date.now(), idleDays = 7) {
  if (!item || item.done) return false;
  if (typeof item.updatedAt !== "number" || !Number.isFinite(item.updatedAt)) return false;
  return (nowMs - item.updatedAt) >= Math.max(1, idleDays) * 86400000;
}

/**
 * Calculate earned break seconds at ratio (default 5m focus -> 1m break), capped cleanly.
 */
function computeEarnedBreakSec(focusedSec, ratio = 5, maxCapSec = 3600) {
  const sec = Math.max(0, Math.floor(Number(focusedSec) || 0));
  if (sec < ratio * 60) return 0;
  return Math.min(maxCapSec, Math.floor(sec / ratio));
}

/**
 * Build chronological day timeline geometry and bounds from session logs for a single local dayKey.
 * @param {Array} logs
 * @param {string} targetDayKey
 * @returns {object}
 */
function buildDayTimelineBlocks(logs, targetDayKey, mergeGapMin = 4, fullDay = false) {
  const targetDate = parseDayKey(targetDayKey);
  if (!targetDate) {
    return { dayKey: targetDayKey || "", startHour: fullDay ? 0 : 6, endHour: 24, blocks: [], mergedBlocks: [], totalSec: 0, longestSec: 0, firstStartMin: null, lastEndMin: null };
  }
  const dayStartMs = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0, 0).getTime();
  const dayEndMs = dayStartMs + 86400000;
  const list = (Array.isArray(logs) ? logs : [])
    .filter(l => l && (l.dayKey ? l.dayKey === targetDayKey : (l.tsEnd && l.tsEnd > dayStartMs && l.tsEnd <= dayEndMs)))
    .map(l => {
      const durSec = Math.max(60, Math.round(Number(l.durSec) || 0));
      const tsEnd = Number(l.tsEnd) || (Number(l.tsStart) ? Number(l.tsStart) + durSec * 1000 : dayStartMs + 3600000);
      const tsStart = Number(l.tsStart) || (tsEnd - durSec * 1000);
      const startMin = Math.max(0, Math.min(1439, Math.floor((tsStart - dayStartMs) / 60000)));
      const endMin = Math.max(startMin + 2, Math.min(1440, Math.ceil((tsEnd - dayStartMs) / 60000)));
      return {
        id: l.id || "",
        subject: l.subject || "General",
        taskTitle: l.taskTitle || null,
        mode: l.mode || "pomodoro",
        rating: l.rating || "",
        completed: l.completed !== false,
        durSec,
        startMin,
        endMin
      };
    })
    .sort((a, b) => a.startMin - b.startMin);

  if (!list.length) {
    return { dayKey: targetDayKey, startHour: fullDay ? 0 : 6, endHour: 24, blocks: [], mergedBlocks: [], totalSec: 0, longestSec: 0, firstStartMin: null, lastEndMin: null };
  }

  let minHr = fullDay ? 0 : 8;
  let maxHr = fullDay ? 24 : 22;
  let totalSec = 0;
  let longestSec = 0;
  for (const b of list) {
    if (!fullDay) {
      minHr = Math.min(minHr, Math.floor(b.startMin / 60));
      maxHr = Math.max(maxHr, Math.ceil(b.endMin / 60));
    }
    totalSec += b.durSec;
    if (b.durSec > longestSec) longestSec = b.durSec;
  }
  const startHour = fullDay ? 0 : Math.max(0, Math.floor(minHr / 2) * 2);
  const endHour = fullDay ? 24 : Math.min(24, Math.max(startHour + 6, Math.ceil(maxHr / 2) * 2));
  const spanMin = Math.max(60, (endHour - startHour) * 60);

  const toPositioned = (b) => ({
    ...b,
    leftPct: Math.max(0, Math.min(99.5, ((b.startMin - startHour * 60) / spanMin) * 100)),
    widthPct: Math.max(1.2, Math.min(100, ((b.endMin - b.startMin) / spanMin) * 100))
  });

  const blocks = list.map(toPositioned);

  // Merge rapid adjacent bursts on same subject & completion status to reduce timeline clutter
  const mergedRaw = [];
  for (const b of list) {
    const prev = mergedRaw[mergedRaw.length - 1];
    if (
      prev &&
      prev.subject === b.subject &&
      prev.completed === b.completed &&
      (b.startMin - prev.endMin) <= mergeGapMin
    ) {
      prev.endMin = Math.max(prev.endMin, b.endMin);
      prev.durSec += b.durSec;
      prev.blockCount += 1;
      prev.ids.push(b.id);
      if (b.taskTitle && prev.taskTitle && !prev.taskTitle.includes(b.taskTitle)) {
        prev.taskTitle = `${prev.taskTitle}, ${b.taskTitle}`;
      } else if (b.taskTitle && !prev.taskTitle) {
        prev.taskTitle = b.taskTitle;
      }
      if (b.rating) prev.rating = b.rating;
      if (prev.durSec > longestSec) longestSec = prev.durSec;
    } else {
      mergedRaw.push({ ...b, blockCount: 1, ids: b.id ? [b.id] : [] });
    }
  }
  const mergedBlocks = mergedRaw.map(toPositioned);

  return {
    dayKey: targetDayKey,
    startHour,
    endHour,
    blocks,
    mergedBlocks,
    totalSec,
    longestSec,
    firstStartMin: list[0].startMin,
    lastEndMin: list[list.length - 1].endMin
  };
}

function fmtCompactDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s < 60) return s > 0 ? `${s}s` : "0m";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm > 0 ? `${h}h ${rm}m` : `${h}h`;
}

function fmtHourRange(h) {
  if (!Number.isFinite(h) || h < 0 || h > 23) return "--";
  const fmt = (hr) => hr === 0 ? "12 AM" : hr < 12 ? `${hr} AM` : hr === 12 ? "12 PM" : `${hr - 12} PM`;
  return `${fmt(h)}–${fmt((h + 2) % 24)}`;
}

/**
 * Compute deterministic, plain-English Summary Briefing + copyable review digest.
 */
function buildAnalyticsBriefing({
  agg = { sec: 0, sessions: 0, tasks: {}, hourly: {}, activeDays: 0 },
  prevAgg = null,
  logs = [],
  history = {},
  allowedDayKeys = null,
  goalHours = 4,
  streakData = {},
  milestoneSummary = null,
  calibration = null,
  range = "today",
  rangeLabel = "Today",
  workspaceLabel = "Active Workspace"
} = {}) {
  const totalSec = agg.sec || 0;
  const sessions = agg.sessions || 0;
  const goalH = Math.max(0.5, Number(goalHours) || 4);
  const periodDays = range === "all"
    ? Math.max(1, agg.activeDays || 1)
    : (allowedDayKeys ? Math.max(1, allowedDayKeys.size) : 1);
  const targetSec = goalH * 3600 * periodDays;
  const goalPct = targetSec > 0 ? Math.round((totalSec / targetSec) * 100) : 0;

  const prevSec = prevAgg ? (prevAgg.sec || 0) : 0;
  const deltaPct = prevAgg && prevSec > 0
    ? Math.round(((totalSec - prevSec) / prevSec) * 100)
    : null;

  const insightsData = computeCognitiveInsights(history, logs, allowedDayKeys);
  const longestBlockSec = (Array.isArray(logs) ? logs : [])
    .filter(l => l && (!allowedDayKeys || allowedDayKeys.has(l.dayKey)))
    .reduce((mx, l) => Math.max(mx, l.durSec || 0), 0);

  let headline = "";
  if (totalSec <= 0) {
    headline = `No focus time recorded for ${rangeLabel.toLowerCase()} yet — start one 25m block to set your baseline.`;
  } else if (totalSec < 900 && range === "today") {
    headline = `${fmtCompactDuration(totalSec)} logged across ${sessions || insightsData.totalBlocks} short block${sessions === 1 ? "" : "s"} — settle into an uninterrupted 25m round next.`;
  } else if (deltaPct !== null) {
    const dir = deltaPct > 3 ? `${deltaPct}% ahead of` : deltaPct < -3 ? `${Math.abs(deltaPct)}% below` : "matching";
    headline = `Logged ${fmtCompactDuration(totalSec)} across ${sessions || insightsData.totalBlocks} session${(sessions || insightsData.totalBlocks) === 1 ? "" : "s"} — ${dir} your prior window (${fmtCompactDuration(prevSec)}).`;
  } else {
    headline = `Logged ${fmtCompactDuration(totalSec)} across ${sessions || insightsData.totalBlocks} session${(sessions || insightsData.totalBlocks) === 1 ? "" : "s"} — ${goalPct}% of your ${fmtCompactDuration(targetSec)} target.`;
  }

  const bullets = [];
  const subjEntries = Object.entries(agg.tasks || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (subjEntries.length && totalSec > 0) {
    const [topSubj, topSec] = subjEntries[0];
    const share = Math.round((topSec / totalSec) * 100);
    bullets.push(`Primary focus: ${topSubj} (${fmtCompactDuration(topSec)} · ${share}% of this period).`);
  }

  if (insightsData.peakHour >= 0) {
    const qualPart = insightsData.deepPct !== null
      ? `${insightsData.deepPct}% rated Deep · ${insightsData.completionPct ?? 100}% completed cleanly`
      : `${insightsData.completionPct ?? 100}% completion rate (rate blocks Deep/Good/Drift to track clarity)`;
    bullets.push(`Sharpest hours: ${fmtHourRange(insightsData.peakHour)} · ${qualPart}.`);
  } else {
    bullets.push("Finish one focus block and rate it Deep / Good / Drift to map your peak concentration hours.");
  }

  if (milestoneSummary && Array.isArray(milestoneSummary.active) && milestoneSummary.active.length) {
    const ms = milestoneSummary;
    if (ms.combinedReqDaily > 0) {
      const gap = ms.combinedReqDaily - (ms.actualDailyAvg || 0);
      bullets.push(gap <= 0.05
        ? `Milestones on track: your ${(ms.actualDailyAvg || 0).toFixed(1)}h/d 7-day pace meets the ${ms.combinedReqDaily.toFixed(1)}h/d target.`
        : `Milestone pace: need ${ms.combinedReqDaily.toFixed(1)}h/d combined across ${ms.active.length} deadline${ms.active.length === 1 ? "" : "s"} (currently ${(ms.actualDailyAvg || 0).toFixed(1)}h/d — add ~${fmtCompactDuration(gap * 3600)}/day).`);
    } else if (ms.nearest) {
      bullets.push(`Next deadline: ${ms.nearest.title} (${ms.nearest.daysLeft === 0 ? "today" : ms.nearest.daysLeft > 0 ? `in ${ms.nearest.daysLeft}d` : `${Math.abs(ms.nearest.daysLeft)}d overdue`}).`);
    }
  } else if (calibration && calibration.count >= 2) {
    const advice = calibration.ratio >= 1.15
      ? "pad upcoming task estimates up slightly"
      : calibration.ratio <= 0.85
        ? "you finish faster than estimated"
        : "your planning estimates match reality closely";
    bullets.push(`Planning calibration (${calibration.count} tasks): ${calibration.ratio}x actual vs estimate (${calibration.avgActMin}m vs ${calibration.avgEstMin}m) — ${advice}.`);
  }

  const lines = [
    `# Dailo Focus Brief (${rangeLabel} · ${workspaceLabel})`,
    `- Total Focus: ${fmtCompactDuration(totalSec)} (${sessions || insightsData.totalBlocks} blocks, ${goalPct}% of ${goalH}h/d goal)`,
    deltaPct !== null ? `- vs Previous Period: ${deltaPct >= 0 ? "+" : ""}${deltaPct}%` : null,
    insightsData.peakHour >= 0 ? `- Peak Window: ${fmtHourRange(insightsData.peakHour)} (${insightsData.deepPct !== null ? `${insightsData.deepPct}% Deep` : "Unrated"})` : null,
    `- Streak: ${streakData?.streak || 0}d (Best: ${streakData?.bestStreak || 0}d)`,
    ...bullets.map(b => `- ${b}`)
  ].filter(Boolean);

  const aiPromptText = [
    ...lines,
    "",
    "Based on this telemetry, give 3 crisp, practical suggestions to improve tomorrow's deep-work blocks and reduce drift."
  ].join("\n");

  return {
    headline,
    bullets,
    markdownSummary: lines.join("\n"),
    aiPromptText,
    metrics: {
      totalSec,
      goalPct,
      deltaPct,
      primeWindow: insightsData.peakHour >= 0 ? fmtHourRange(insightsData.peakHour) : "—",
      deepPct: insightsData.deepPct,
      completionPct: insightsData.completionPct,
      longestSec: longestBlockSec,
      unbrokenPct: insightsData.unbrokenPct,
      totalPauses: insightsData.totalPauses,
      breakSec: insightsData.breakSec,
      focusBreakRatio: (insightsData.breakSec > 0 && totalSec > 0) ? Math.round((totalSec / insightsData.breakSec) * 10) / 10 : null,
      bestWeekday: insightsData.bestWeekday,
      estRatio: calibration ? calibration.ratio : null,
      streak: streakData?.streak || 0,
      bestStreak: Math.max(streakData?.streak || 0, streakData?.bestStreak || 0)
    }
  };
}

const exportedApi = {
  dayKey,
  parseDayKey,
  ensureDayBucket,
  getActiveItemLabel,
  recordFocusTime,
  recordSessionCompleted,
  recordBreakTime,
  appendSessionLog,
  tagSessionLog,
  addManualSessionLog,
  deleteSessionLog,
  computeStreakFromHistory,
  calculateFocusSummary,
  parseTaskInput,
  formatDailyFocusMarkdown,
  reorderListItem,
  computePlanningCalibration,
  computeWeekdayBreakdown,
  computeWeeklyTrend,
  computePatternDiagnostics,
  computeCognitiveInsights,
  computeExamPace,
  computeMilestonesSummary,
  isBacklogTask,
  computeEarnedBreakSec,
  buildDayTimelineBlocks,
  buildAnalyticsBriefing
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = exportedApi;
} else {
  root.DailoEngine = exportedApi;
}
})(typeof globalThis !== "undefined" ? globalThis : window);
