/* Pure analytics, telemetry recording, and XP/streak calculation engine for Dailo. */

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
 * Compute XP, level thresholds, streak metrics, and lifetime totals.
 * @param {object} state
 * @param {Date} [now]
 * @returns {object}
 */
function calculateXP(state, now = new Date()) {
  const todayStr = dayKey(now);
  const { streak: currentStreak, bestStreak, graceActive } = computeStreakFromHistory(
    state && state.history,
    now,
    state && state.stats && state.stats.day === todayStr ? state.stats : null
  );

  let xp = 0;
  let totalFocusSec = 0;
  let totalSessions = 0;
  for (const entry of Object.values((state && state.history) || {})) {
    if (!entry) continue;
    const s = entry.sec || 0;
    const sess = entry.sessions || 0;
    totalFocusSec += s;
    totalSessions += sess;
    xp += (s / 3600) * 100;
  }

  let currentMult = 1.0;
  if (currentStreak >= 5) currentMult = 3.0;
  else if (currentStreak === 4) currentMult = 2.5;
  else if (currentStreak === 3) currentMult = 2.0;
  else if (currentStreak === 2) currentMult = 1.5;

  const thresholds = [0];
  let curBase = 0;
  for (let i = 1; i <= 60; i++) {
    curBase += i * 300;
    thresholds.push(curBase);
  }
  let currentLvl = 1;
  let nextLvlXp = 500;
  let prevLvlXp = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) {
      currentLvl = i + 1;
      prevLvlXp = thresholds[i];
      nextLvlXp = thresholds[i + 1] || thresholds[i];
    }
  }

  const todayBucket = state && state.history ? state.history[todayStr] : null;
  const focusSecToday = (state && state.stats && state.stats.day === todayStr)
    ? (state.stats.focusSecToday || 0)
    : (todayBucket ? (todayBucket.sec || 0) : 0);
  const sessionsToday = (state && state.stats && state.stats.day === todayStr)
    ? (state.stats.sessionsToday || 0)
    : (todayBucket ? (todayBucket.sessions || 0) : 0);

  return {
    xp: Math.round(xp),
    streak: currentStreak,
    bestStreak,
    mult: currentMult,
    level: currentLvl,
    nextLvlXp,
    prevLvlXp,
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
    completed: !!entry.completed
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
  const rated = logs.filter((l) => l.rating);
  const deepCount = rated.filter((l) => l.rating === "deep").length;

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
    ratedCount: rated.length,
    deepCount,
    deepPct: rated.length ? Math.round((deepCount / rated.length) * 100) : null,
    peakHour,
    peakHourSec: peakHour >= 0 ? hrSec[peakHour] : 0,
    peakDeepPct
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

module.exports = {
  dayKey,
  parseDayKey,
  ensureDayBucket,
  getActiveItemLabel,
  recordFocusTime,
  recordSessionCompleted,
  appendSessionLog,
  tagSessionLog,
  computeStreakFromHistory,
  calculateXP,
  parseTaskInput,
  formatDailyFocusMarkdown,
  reorderListItem,
  computePlanningCalibration,
  computeCognitiveInsights,
  computeExamPace,
  computeMilestonesSummary,
  isBacklogTask,
  computeEarnedBreakSec
};
