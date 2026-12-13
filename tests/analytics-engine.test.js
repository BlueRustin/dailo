const test = require("node:test");
const assert = require("node:assert/strict");
const {
  dayKey,
  parseDayKey,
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
} = require("../lib/analytics-engine");

function makeBaseState(now = new Date(2026, 11, 11, 14, 30, 0)) {
  return {
    mode: "pomodoro",
    phase: "focus",
    task: "Mathematics",
    activeTask: "subj1",
    activeSubtaskId: null,
    activeSession: "sess1",
    tasks: [
      { id: "subj1", name: "Mathematics", subtasks: [] },
      { id: "subj2", name: "Physics", subtasks: [] }
    ],
    subtasks: [
      { id: "item1", t: "Linear Algebra Ch.4", done: true },
      { id: "item2", t: "Eigenvalues Problem Set", done: false },
      { id: "item3", t: "SVD Notes", done: false }
    ],
    sessions: [
      { id: "sess1", name: "Finals Prep", tag: "Study", pomos: 0, history: {} },
      { id: "sess2", name: "Side Project", tag: "Code", pomos: 0, history: {} }
    ],
    stats: { day: dayKey(now), sessionsToday: 0, focusSecToday: 0 },
    history: {}
  };
}

test("dayKey and parseDayKey round-trip local dates accurately", () => {
  const dt = new Date(2026, 0, 5, 23, 59, 0);
  const k = dayKey(dt);
  assert.equal(k, "2026-1-5");
  const parsed = parseDayKey(k);
  assert.equal(parsed.getFullYear(), 2026);
  assert.equal(parsed.getMonth(), 0);
  assert.equal(parsed.getDate(), 5);
  assert.equal(parseDayKey("bad-key"), null);
  assert.equal(parseDayKey("2026-13-01"), null);
});

test("recordFocusTime attributes across stats, subject, active task item, mode, hour, and session", () => {
  const now = new Date(2026, 11, 11, 2, 15, 0); // 2:15 AM late-night study
  const st = makeBaseState(now);
  recordFocusTime(st, 600, "Mathematics", now);

  const k = dayKey(now);
  assert.equal(st.stats.focusSecToday, 600);
  assert.equal(st.history[k].sec, 600);
  assert.equal(st.history[k].hourly[2], 600);
  assert.equal(st.history[k].tasks["Mathematics"], 600);
  assert.equal(st.history[k].modes["pomodoro"], 600);
  assert.equal(st.history[k].items["Eigenvalues Problem Set"], 600);

  // Per-session isolation
  assert.equal(st.history[k].bySession.sess1.sec, 600);
  assert.equal(st.history[k].bySession.sess1.hourly[2], 600);
  assert.equal(st.history[k].bySession.sess1.items["Eigenvalues Problem Set"], 600);
  assert.equal(st.sessions[0].focusSec, 600);
  assert.equal(st.sessions[0].history[k].sec, 600);
  assert.equal(st.sessions[1].focusSec, undefined);
});

test("recordFocusTime rolls over stats cleanly at midnight", () => {
  const day1 = new Date(2026, 11, 10, 23, 59, 59);
  const day2 = new Date(2026, 11, 11, 0, 0, 5);
  const st = makeBaseState(day1);
  recordFocusTime(st, 300, "Mathematics", day1);
  recordSessionCompleted(st, "Mathematics", day1);
  assert.equal(st.stats.sessionsToday, 1);
  assert.equal(st.stats.focusSecToday, 300);

  recordFocusTime(st, 10, "Mathematics", day2);
  assert.equal(st.stats.day, "2026-12-11");
  assert.equal(st.stats.sessionsToday, 0);
  assert.equal(st.stats.focusSecToday, 10);
  assert.equal(st.history["2026-12-10"].sec, 300);
  assert.equal(st.history["2026-12-11"].sec, 10);
});

test("getActiveItemLabel respects pinned activeSubtaskId when open", () => {
  const st = makeBaseState();
  assert.equal(getActiveItemLabel(st), "Eigenvalues Problem Set");
  st.activeSubtaskId = "item3";
  assert.equal(getActiveItemLabel(st), "SVD Notes");
  st.activeSubtaskId = "item1"; // item1 is done, falls back to first open
  assert.equal(getActiveItemLabel(st), "Eigenvalues Problem Set");
});

test("computeStreakFromHistory enforces 20m/1-session threshold and 1-day grace rule", () => {
  const now = new Date(2026, 11, 11, 12, 0, 0);

  // Studied Dec 8, 9, 10 -> active today (diff=1), no grace alert
  const consecutive = computeStreakFromHistory({
    "2026-12-8": { sec: 1500, sessions: 1 },
    "2026-12-9": { sec: 1500, sessions: 1 },
    "2026-12-10": { sec: 1500, sessions: 1 }
  }, now);
  assert.equal(consecutive.streak, 3);
  assert.equal(consecutive.bestStreak, 3);
  assert.equal(consecutive.graceActive, false);

  // Missed yesterday (Dec 10), last active Dec 9 (diff=2) -> graceActive = true
  const grace = computeStreakFromHistory({
    "2026-12-8": { sec: 1500, sessions: 1 },
    "2026-12-9": { sec: 1500, sessions: 1 }
  }, now);
  assert.equal(grace.streak, 2);
  assert.equal(grace.graceActive, true);

  // Missed 2+ consecutive days (last active Dec 8, diff=3) -> current streak resets to 0, bestStreak stays 2
  const broken = computeStreakFromHistory({
    "2026-12-7": { sec: 1500, sessions: 1 },
    "2026-12-8": { sec: 1500, sessions: 1 }
  }, now);
  assert.equal(broken.streak, 0);
  assert.equal(broken.bestStreak, 2);
  assert.equal(broken.graceActive, false);

  // 10s with 0 sessions does not qualify for streak
  const trivial = computeStreakFromHistory({
    "2026-12-11": { sec: 10, sessions: 0 }
  }, now);
  assert.equal(trivial.streak, 0);
});

test("calculateFocusSummary computes streak, grace, and lifetime totals accurately", () => {
  const now = new Date(2026, 11, 11, 15, 0, 0);
  const st = makeBaseState(now);
  st.history = {
    "2026-12-7": { sec: 3600, sessions: 2 },
    "2026-12-8": { sec: 3600, sessions: 2 },
    "2026-12-9": { sec: 3600, sessions: 2 },
    "2026-12-10": { sec: 3600, sessions: 2 },
    "2026-12-11": { sec: 3600, sessions: 2 }
  };
  st.stats = { day: "2026-12-11", sessionsToday: 2, focusSecToday: 3600 };

  const sum = calculateFocusSummary(st, now);
  assert.equal(sum.streak, 5);
  assert.equal(sum.bestStreak, 5);
  assert.equal(sum.graceActive, false);
  assert.equal(sum.totalFocusSec, 18000);
  assert.equal(sum.totalSessions, 10);
  assert.equal(sum.focusSecToday, 3600);
  assert.equal(sum.sessionsToday, 2);
});

test("appendSessionLog ignores short blocks (<60s), records attribution, and caps at 2000 entries", () => {
  const now = new Date(2026, 11, 11, 16, 0, 0);
  const st = makeBaseState(now);
  st.activeSubtaskId = "item3";

  // Ignore < 60s
  assert.equal(appendSessionLog(st, { durSec: 59 }, now), null);
  assert.equal(st.sessionLogs, undefined);

  // Valid completed block
  const rec = appendSessionLog(st, { durSec: 1500, mode: "tracking", completed: true }, now);
  assert.ok(rec);
  assert.equal(st.sessionLogs.length, 1);
  assert.equal(rec.dayKey, "2026-12-11");
  assert.equal(rec.durSec, 1500);
  assert.equal(rec.mode, "tracking");
  assert.equal(rec.completed, true);
  assert.equal(rec.sessionId, "sess1");
  assert.equal(rec.sessionName, "Finals Prep");
  assert.equal(rec.subject, "Mathematics");
  assert.equal(rec.taskTitle, "SVD Notes");
  assert.equal(rec.tsEnd - rec.tsStart, 1500 * 1000);

  // Cap at 2000 entries (newest unshifted first)
  for (let i = 0; i < 2005; i++) {
    appendSessionLog(st, { durSec: 120 + i, tsEnd: now.getTime() + i * 1000 }, now);
  }
  assert.equal(st.sessionLogs.length, 2000);
  assert.equal(st.sessionLogs[0].durSec, 120 + 2004);
});

test("tagSessionLog annotates completed block ratings and rejects invalid ratings", () => {
  const now = new Date(2026, 11, 11, 17, 0, 0);
  const st = makeBaseState(now);
  const log = appendSessionLog(st, { durSec: 1500, completed: true }, now);
  assert.equal(tagSessionLog(st, { id: log.id, rating: "deep" }).rating, "deep");
  assert.equal(tagSessionLog(st, { id: log.id, rating: "bogus" }), null);
  assert.equal(st.sessionLogs[0].rating, "deep");
});

test("parseTaskInput extracts round/minute/hour estimates and cleans title", () => {
  const r1 = parseTaskInput("Linear Algebra Ch.4 ~2", 1500);
  assert.equal(r1.title, "Linear Algebra Ch.4");
  assert.equal(r1.estPomos, 2);
  assert.equal(r1.estSec, 3000);

  const r2 = parseTaskInput("Debug API latency ~45m", 1500);
  assert.equal(r2.title, "Debug API latency");
  assert.equal(r2.estSec, 45 * 60);

  const r3 = parseTaskInput("Plain task without estimate", 1500);
  assert.equal(r3.title, "Plain task without estimate");
  assert.equal(r3.estPomos, null);
  assert.equal(r3.estSec, null);
});

test("formatDailyFocusMarkdown renders Obsidian-compatible bullet lines", () => {
  const tsStart = new Date(2026, 11, 11, 9, 5, 0).getTime();
  const tsEnd = new Date(2026, 11, 11, 9, 55, 0).getTime();
  const line = formatDailyFocusMarkdown({
    tsStart, tsEnd, durSec: 3000, subject: "Computer Science", taskTitle: "Graph Traversal", completed: true, rating: "deep"
  });
  assert.equal(line, "- [x] Graph Traversal — `09:05–09:55` #Computer-Science (50m · Deep)".replace("Deep", "deep"));
});

test("reorderListItem moves tasks up/down accurately and guards invalid indices", () => {
  const arr = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.equal(reorderListItem(arr, 2, 0), true);
  assert.deepEqual(arr.map(x => x.id), ["c", "a", "b"]);
  assert.equal(reorderListItem(arr, 0, 2), true);
  assert.deepEqual(arr.map(x => x.id), ["a", "b", "c"]);
  assert.equal(reorderListItem(arr, 1, 1), false);
  assert.equal(reorderListItem(arr, -1, 1), false);
  assert.equal(reorderListItem(arr, 0, 5), false);
});

test("tagSessionLog clears rating when given empty string", () => {
  const st = makeBaseState();
  appendSessionLog(st, { durSec: 1200, completed: true });
  const id = st.sessionLogs[0].id;
  tagSessionLog(st, { id, rating: "deep" });
  assert.equal(st.sessionLogs[0].rating, "deep");
  tagSessionLog(st, { id, rating: "" });
  assert.equal("rating" in st.sessionLogs[0], false);
});

test("computePlanningCalibration calculates actual vs estimated ratio cleanly", () => {
  const empty = computePlanningCalibration([]);
  assert.equal(empty.ratio, null);
  const cal = computePlanningCalibration([
    { estSec: 3000, focusSec: 3600 }, // 60m vs 50m
    { estSec: 1500, focusSec: 1800 }, // 30m vs 25m
    { estSec: 1500, focusSec: 20 }    // ignored (<60s)
  ]);
  assert.equal(cal.count, 2);
  assert.equal(cal.ratio, 1.2);
  assert.equal(cal.avgEstMin, 38);
  assert.equal(cal.avgActMin, 45);
});

test("computeCognitiveInsights finds peak hour, deep share, and completion rate", () => {
  const tMorning = new Date(2026, 11, 11, 9, 15, 0).getTime();
  const tNight = new Date(2026, 11, 11, 22, 0, 0).getTime();
  const ins = computeCognitiveInsights({}, [
    { dayKey: "2026-12-11", tsStart: tMorning, durSec: 3000, completed: true, rating: "deep" },
    { dayKey: "2026-12-11", tsStart: tNight, durSec: 1500, completed: false, rating: "distracted" }
  ], new Set(["2026-12-11"]));
  assert.equal(ins.totalBlocks, 2);
  assert.equal(ins.completionPct, 50);
  assert.equal(ins.deepPct, 50);
  assert.equal(ins.peakHour, 9);
  assert.equal(ins.peakDeepPct, 100);
});

test("computeExamPace computes remaining hours and required daily pace", () => {
  const now = new Date(2026, 11, 13, 1, 0, 0);
  const pace = computeExamPace("2026-12-23", 40, 10, now);
  assert.equal(pace.daysLeft, 10);
  assert.equal(pace.remainingHours, 30);
  assert.equal(pace.requiredDaily, 3);
  assert.equal(pace.overdue, false);
});

test("isBacklogTask folds stale incomplete tasks after idle threshold", () => {
  const now = 1_700_000_000_000;
  const eightDaysAgo = now - 8 * 86400000;
  const twoDaysAgo = now - 2 * 86400000;
  assert.equal(isBacklogTask({ done: false, updatedAt: eightDaysAgo }, now, 7), true);
  assert.equal(isBacklogTask({ done: true, updatedAt: eightDaysAgo }, now, 7), false);
  assert.equal(isBacklogTask({ done: false, updatedAt: twoDaysAgo }, now, 7), false);
  assert.equal(isBacklogTask({ done: false }, now, 7), false);
});

test("computeEarnedBreakSec computes 5:1 earned break capped at 60m", () => {
  assert.equal(computeEarnedBreakSec(240, 5), 0);
  assert.equal(computeEarnedBreakSec(1500, 5), 300);
  assert.equal(computeEarnedBreakSec(25000, 5, 3600), 3600);
});

test("appendSessionLog accepts completed blocks >= 15s while filtering incomplete < 60s", () => {
  const now = new Date(2026, 11, 13, 2, 0, 0);
  const st = makeBaseState(now);
  assert.equal(appendSessionLog(st, { durSec: 14, completed: true }, now), null);
  assert.equal(appendSessionLog(st, { durSec: 45, completed: false }, now), null);
  const completedShort = appendSessionLog(st, { durSec: 45, completed: true }, now);
  assert.ok(completedShort);
  assert.equal(completedShort.durSec, 45);
  assert.equal(st.sessionLogs.length, 1);
});

test("computeMilestonesSummary isolates hours from startDay, scopes by subject, and sums multi-exam daily load", () => {
  const now = new Date(2026, 11, 13, 10, 0, 0);
  const st = {
    activeSession: "ws1",
    sessions: [{
      id: "ws1",
      history: {
        "2026-11-10": { sec: 36000, tasks: { Math: 36000 } }, // old pre-milestone history MUST NOT count
        "2026-12-13": { sec: 7200, tasks: { Math: 3600, Code: 3600 } }
      }
    }],
    history: {
      "2026-11-10": { sec: 36000, tasks: { Math: 36000 } },
      "2026-12-13": { sec: 7200, tasks: { Math: 3600, Code: 3600 } }
    }
  };
  const milestones = [
    { id: "m1", title: "Math Exam", date: "2026-12-23", targetHours: 11, startDay: "2026-12-13", scopeType: "subject", scopeId: "Math", done: false },
    { id: "m2", title: "OS Exam", date: "2027-01-02", targetHours: 20, startDay: "2026-12-13", scopeType: "all", scopeId: "", done: false },
    { id: "m3", title: "Demo Countdown Only", date: "2026-12-18", targetHours: 0, startDay: "2026-12-13", scopeType: "all", scopeId: "", done: false }
  ];
  const res = computeMilestonesSummary(milestones, st, now);
  assert.equal(res.nearest.id, "m3"); // nearest upcoming is 5d away
  const mathMs = res.items.find(x => x.id === "m1");
  assert.equal(mathMs.doneHours, 1); // only 3600s Math from Dec 13 (NOT Nov 10 10h!)
  assert.equal(mathMs.remHours, 10);
  assert.equal(mathMs.reqDaily, 1); // 10h / 10 days = 1h/d
  const osMs = res.items.find(x => x.id === "m2");
  assert.equal(osMs.doneHours, 2);
  assert.equal(osMs.remHours, 18);
  assert.equal(osMs.reqDaily, 0.9); // 18h / 20 days = 0.9h/d
  assert.equal(res.combinedReqDaily, 1.9); // 1.0 + 0.9 combined load
});

test("buildDayTimelineBlocks computes chronological positions, span hours, and longest block", () => {
  const day = "2026-12-13";
  const base = new Date(2026, 11, 13, 0, 0, 0, 0).getTime();
  const logs = [
    { id: "a", dayKey: day, tsStart: base + 9 * 3600000, tsEnd: base + 9.5 * 3600000, durSec: 1800, subject: "Math", rating: "deep", completed: true },
    { id: "b", dayKey: day, tsStart: base + 14 * 3600000, tsEnd: base + 15.5 * 3600000, durSec: 5400, subject: "Code", rating: "good", completed: true },
    { id: "other", dayKey: "2026-12-12", tsStart: base - 3600000, tsEnd: base, durSec: 3600, subject: "Other" }
  ];
  const tl = buildDayTimelineBlocks(logs, day);
  assert.equal(tl.blocks.length, 2);
  assert.equal(tl.totalSec, 7200);
  assert.equal(tl.longestSec, 5400);
  assert.equal(tl.firstStartMin, 9 * 60);
  assert.equal(tl.lastEndMin, 15.5 * 60);
  assert.ok(tl.startHour <= 8);
  assert.ok(tl.endHour >= 22);
  assert.ok(tl.blocks[0].leftPct < tl.blocks[1].leftPct);
  assert.ok(tl.blocks[1].widthPct > tl.blocks[0].widthPct);
  assert.equal(tl.mergedBlocks.length, 2);
});

test("buildDayTimelineBlocks merges rapid adjacent same-subject bursts cleanly", () => {
  const day = "2026-12-13";
  const base = new Date(2026, 11, 13, 0, 0, 0, 0).getTime();
  const logs = [
    { id: "1", dayKey: day, tsStart: base + 90 * 60000, tsEnd: base + 93 * 60000, durSec: 180, subject: "General", rating: "good", completed: true },
    { id: "2", dayKey: day, tsStart: base + 94 * 60000, tsEnd: base + 99 * 60000, durSec: 300, subject: "General", rating: "deep", completed: true },
    { id: "3", dayKey: day, tsStart: base + 120 * 60000, tsEnd: base + 145 * 60000, durSec: 1500, subject: "Math", rating: "deep", completed: true }
  ];
  const tl = buildDayTimelineBlocks(logs, day, 4);
  assert.equal(tl.blocks.length, 3);
  assert.equal(tl.mergedBlocks.length, 2);
  assert.equal(tl.mergedBlocks[0].blockCount, 2);
  assert.equal(tl.mergedBlocks[0].durSec, 480);
  assert.equal(tl.mergedBlocks[0].rating, "deep");
});

test("buildAnalyticsBriefing generates plain-English verdicts and AI review prompt cleanly", () => {
  const res = buildAnalyticsBriefing({
    agg: { sec: 7200, sessions: 3, tasks: { Physics: 5400, Math: 1800 }, hourly: { 9: 5400, 14: 1800 }, activeDays: 1 },
    prevAgg: { sec: 5400, sessions: 2 },
    logs: [
      { id: "l1", dayKey: "2026-12-13", tsStart: new Date(2026, 11, 13, 9, 0).getTime(), durSec: 3600, subject: "Physics", rating: "deep", completed: true }
    ],
    history: { "2026-12-13": { sec: 7200, sessions: 3, hourly: { 9: 5400, 14: 1800 } } },
    goalHours: 4,
    streakData: { streak: 4, bestStreak: 7 },
    range: "today",
    rangeLabel: "Today",
    workspaceLabel: "JEE Prep"
  });
  assert.match(res.headline, /2h/);
  assert.match(res.headline, /33% ahead/);
  assert.ok(res.bullets.length >= 2);
  assert.equal(res.metrics.primeWindow, "9 AM–11 AM");
  assert.equal(res.metrics.deepPct, 100);
  assert.match(res.aiPromptText, /# Dailo Focus Brief/);
});

test("recordBreakTime, pauseCount telemetry, and computeWeekdayBreakdown track pomodoro execution cleanly", () => {
  const now = new Date(2026, 11, 8, 10, 0, 0); // Tuesday
  const st = makeBaseState(now);
  recordFocusTime(st, 3000, "Mathematics", now);
  recordBreakTime(st, 600, now);
  const dk = dayKey(now);
  assert.equal(st.history[dk].breakSec, 600);
  assert.equal(st.sessions[0].history[dk].breakSec, 600);

  const l1 = appendSessionLog(st, { durSec: 1500, completed: true, pauseCount: 0, pausedSec: 0 }, now);
  const l2 = appendSessionLog(st, { durSec: 1500, completed: true, pauseCount: 2, pausedSec: 180 }, now);
  assert.equal(l1.pauseCount, 0);
  assert.equal(l2.pauseCount, 2);
  assert.equal(l2.pausedSec, 180);

  const ins = computeCognitiveInsights(st.history, st.sessionLogs);
  assert.equal(ins.totalPauses, 2);
  assert.equal(ins.unbrokenBlocks, 1);
  assert.equal(ins.unbrokenPct, 50);
  assert.equal(ins.breakSec, 600);
  assert.equal(ins.bestWeekday.short, "Tue");
  assert.equal(ins.bestWeekday.avgSec, 3000);

  const wb = computeWeekdayBreakdown(st.history);
  assert.equal(wb.days.length, 7);
  assert.equal(wb.bestDay.short, "Tue");
});

test("addManualSessionLog, deleteSessionLog, and computeWeeklyTrend stay consistent cleanly", () => {
  const now = new Date(2026, 11, 13, 14, 0, 0);
  const st = makeBaseState(now);
  const added = addManualSessionLog(st, {
    date: "2026-12-13",
    startTime: "10:15",
    durationMin: 45,
    subject: "Physics",
    taskTitle: "Electrostatics Problems",
    mode: "pomodoro",
    rating: "deep"
  }, now);
  assert.ok(added && added.manual === true);
  assert.equal(st.stats.focusSecToday, 2700);
  assert.equal(st.stats.sessionsToday, 1);
  assert.equal(st.history["2026-12-13"].tasks.Physics, 2700);
  assert.equal(st.sessions[0].history["2026-12-13"].sec, 2700);
  assert.equal(st.sessionLogs[0].rating, "deep");

  const trend = computeWeeklyTrend(st.history, 12, now);
  assert.equal(trend.length, 12);
  assert.equal(trend[11].totalSec, 2700);

  const removed = deleteSessionLog(st, added.id, now);
  assert.equal(removed.id, added.id);
  assert.equal(st.sessionLogs.length, 0);
  assert.equal(st.stats.focusSecToday, 0);
  assert.equal(st.history["2026-12-13"].sec, 0);
  assert.equal(st.sessions[0].history["2026-12-13"].sec, 0);
});

test("computePatternDiagnostics detects friction hours and neglected subjects cleanly", () => {
  const now = new Date(2026, 11, 13, 18, 0, 0);
  const hist = {
    "2026-12-08": { sec: 3600, tasks: { Chemistry: 3600 }, hourly: { 15: 3600 } },
    "2026-12-13": { sec: 2700, tasks: { Physics: 2700 }, hourly: { 9: 2700 } }
  };
  const logs = [
    { id: "a", dayKey: "2026-12-13", tsStart: new Date(2026, 11, 13, 9, 0).getTime(), durSec: 2700, rating: "deep", pauseCount: 0 },
    { id: "b", dayKey: "2026-12-08", tsStart: new Date(2026, 11, 8, 15, 0).getTime(), durSec: 1800, rating: "distracted", pauseCount: 2 }
  ];
  const diag = computePatternDiagnostics({ hist, logs, now });
  assert.equal(diag.twoHour.length, 12);
  assert.equal(diag.frictionWindow, "2 PM–4 PM");
  assert.equal(diag.frictionPauses, 2);
  assert.equal(diag.idleSubjects.length, 1);
  assert.equal(diag.idleSubjects[0].name, "Chemistry");
  assert.equal(diag.idleSubjects[0].idleDays, 5);

  const tl24 = buildDayTimelineBlocks([
    { id: "n", dayKey: "2026-12-13", tsStart: new Date(2026, 11, 13, 12, 0).getTime(), durSec: 3600, subject: "Math", completed: true }
  ], "2026-12-13", 4, true);
  assert.equal(tl24.startHour, 0);
  assert.equal(tl24.endHour, 24);
  assert.equal(Math.round(tl24.mergedBlocks[0].leftPct), 50);
});
