const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { migrateStorePayload, createStoreManager, SCHEMA_VERSION } = require("../lib/store-manager");
const { compareSemver } = require("../lib/updater");

function makeTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "dailo-store-test-"));
}

test("migrateStorePayload upgrades legacy save without losing history, notes, or tasks", () => {
  const legacy = {
    theme: "dark",
    goal: 6,
    examDate: "2027-01-15",
    examLabel: "Finals",
    examTargetHours: 80,
    history: { "2026-12-10": { sec: 3600, sessions: 2 } },
    notes: [{ id: "n1", title: "Note", text: "Hello", ts: 1000 }],
    sessions: [
      {
        id: "s1",
        name: "Study",
        task: "Math",
        subtasks: [{ t: "Algebra", done: false, kids: [{ t: "Matrices", done: true }] }]
      }
    ]
  };

  const { data, migratedFrom } = migrateStorePayload(legacy, { todayKey: () => "2026-12-13" });
  assert.equal(migratedFrom, 1);
  assert.equal(data.schemaVersion, SCHEMA_VERSION);
  assert.equal(data.settings.updateChannel, "stable");
  assert.equal(data.settings.autoCheckUpdates, true);
  assert.equal(data.history["2026-12-10"].sec, 3600);
  assert.equal(data.notes.length, 1);
  assert.equal(data.milestones.length, 1);
  assert.equal(data.milestones[0].title, "Finals");
  assert.equal(data.sessions[0].tasks[0].subtasks.length, 2);
});

test("createStoreManager auto-recovers from corrupted primary save via rotating backup", () => {
  const dir = makeTmpDir();
  try {
    const mgr = createStoreManager({
      userDataDir: dir,
      appVersion: "0.1.0",
      todayKey: () => "2026-12-13"
    });

    // Save initial healthy state
    const valid = JSON.stringify({
      schemaVersion: 2,
      goal: 5,
      history: { "2026-12-12": { sec: 7200, sessions: 3 } },
      sessionLogs: [{ id: "l1", durSec: 1500 }]
    });
    assert.equal(mgr.writeAtomic(valid, { hasTelemetry: true }), true);
    assert.equal(mgr.writeAtomic(valid, { hasTelemetry: true }), true); // populates .bak

    // Corrupt primary JSON
    fs.writeFileSync(mgr.storePath, "{corrupt json!!!", "utf8");
    const rec = mgr.readWithRecovery();
    assert.equal(rec.isFirstRun, false);
    assert.ok(rec.raw);
    assert.equal(rec.raw.goal, 5);
    assert.equal(rec.status.healthy, false);
    assert.ok(rec.status.recoveredFrom);

    // Ensure damaged copy preserved for forensic inspection
    const files = fs.readdirSync(dir);
    assert.ok(files.some(f => f.startsWith("dailo-state.corrupt-")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("createStoreManager blocks accidental empty wipe of existing telemetry", () => {
  const dir = makeTmpDir();
  try {
    const mgr = createStoreManager({ userDataDir: dir, todayKey: () => "2026-12-13" });
    const bigPayload = JSON.stringify({
      history: { "2026-12-10": { sec: 5000, sessions: 2 } },
      sessionLogs: [{ id: "1" }],
      padding: "x".repeat(5000)
    });
    assert.equal(mgr.writeAtomic(bigPayload, { hasTelemetry: true }), true);

    // Attempt empty overwrite without allowAnalyticsReset
    assert.equal(mgr.writeAtomic(JSON.stringify({ history: {}, sessionLogs: [] }), { hasTelemetry: false }), false);
    const loaded = mgr.readWithRecovery();
    assert.equal(loaded.raw.history["2026-12-10"].sec, 5000);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("createStoreManager creates pre-update snapshots and rotates backups", () => {
  const dir = makeTmpDir();
  try {
    const mgr = createStoreManager({ userDataDir: dir, appVersion: "0.1.0", todayKey: () => "2026-12-13" });
    mgr.writeAtomic(JSON.stringify({ schemaVersion: 2, history: { "2026-12-13": { sec: 1800, sessions: 1 } } }), { hasTelemetry: true });
    const snapPath = mgr.createPreUpdateSnapshot("0.2.0");
    assert.ok(snapPath && fs.existsSync(snapPath));
    assert.ok(path.basename(snapPath).includes("pre-update-0.2.0"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("compareSemver compares stable and prerelease versions accurately", () => {
  assert.equal(compareSemver("0.2.0", "0.1.0"), 1);
  assert.equal(compareSemver("v1.0.0", "1.0.0"), 0);
  assert.equal(compareSemver("0.2.0-beta.1", "0.2.0"), -1);
  assert.equal(compareSemver("0.2.0-beta.2", "0.2.0-beta.1"), 1);
  assert.equal(compareSemver("0.1.9", "0.2.0"), -1);
});
