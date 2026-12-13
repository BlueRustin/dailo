/* Multi-channel auto-updater and GitHub Release fallback checker for Dailo. */
const https = require("https");

const GITHUB_OWNER = "BlueRustin";
const GITHUB_REPO = "dailo";
const RELEASES_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;
const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=8`;

function compareSemver(a, b) {
  const parse = (v) => {
    const clean = String(v || "0.0.0").trim().replace(/^v/i, "");
    const [core, pre = ""] = clean.split("-");
    const nums = core.split(".").map(n => parseInt(n, 10) || 0);
    while (nums.length < 3) nums.push(0);
    return { nums: nums.slice(0, 3), pre };
  };
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < 3; i++) {
    if (pa.nums[i] > pb.nums[i]) return 1;
    if (pa.nums[i] < pb.nums[i]) return -1;
  }
  if (!pa.pre && pb.pre) return 1;
  if (pa.pre && !pb.pre) return -1;
  if (pa.pre === pb.pre) return 0;
  return pa.pre > pb.pre ? 1 : -1;
}

function fetchGithubReleasesJson(userAgent) {
  return new Promise((resolve, reject) => {
    const req = https.get(RELEASES_API_URL, {
      headers: {
        "User-Agent": userAgent,
        "Accept": "application/vnd.github+json"
      },
      timeout: 8000
    }, (res) => {
      let body = "";
      res.on("data", chunk => { body += chunk; });
      res.on("end", () => {
        if (res.statusCode === 404) {
          resolve([]);
          return;
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`GitHub API HTTP ${res.statusCode}`));
          return;
        }
        try {
          const parsed = JSON.parse(body);
          resolve(Array.isArray(parsed) ? parsed : []);
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on("timeout", () => { req.destroy(new Error("Request timed out")); });
    req.on("error", reject);
  });
}

function createUpdateManager({ app, state, persist, flushPersist, broadcast, logLife, storeManager, onBeforeInstall }) {
  const currentVersion = app.getVersion ? app.getVersion() : "0.1.0";
  const updateState = {
    status: "idle", // idle | checking | available | downloading | ready | up-to-date | error
    currentVersion,
    version: currentVersion,
    channel: (state.settings && state.settings.updateChannel === "beta") ? "beta" : "stable",
    progress: 0,
    releaseNotes: "",
    downloadUrl: RELEASES_URL,
    lastCheckedAt: null,
    error: null,
    canAutoInstall: Boolean(app.isPackaged && !process.env.PORTABLE_EXECUTABLE_DIR)
  };

  let autoUpdater = null;
  let wiredUpdater = false;
  let checkInterval = null;
  let installing = false;

  function syncChannelConfig() {
    const ch = state.settings && state.settings.updateChannel === "beta" ? "beta" : "stable";
    updateState.channel = ch;
    if (autoUpdater) {
      autoUpdater.allowPrerelease = (ch === "beta");
      autoUpdater.channel = ch === "beta" ? "beta" : "latest";
    }
  }

  function ensureAutoUpdater() {
    if (!app.isPackaged || process.env.PORTABLE_EXECUTABLE_DIR) return null;
    if (wiredUpdater) return autoUpdater;
    try {
      ({ autoUpdater } = require("electron-updater"));
      wiredUpdater = true;
      autoUpdater.autoDownload = true;
      autoUpdater.autoInstallOnAppQuit = true;
      syncChannelConfig();

      autoUpdater.on("checking-for-update", () => {
        updateState.status = "checking";
        updateState.error = null;
        broadcast();
      });

      autoUpdater.on("update-available", (info) => {
        const nextVer = (info && info.version) || updateState.currentVersion;
        updateState.status = "downloading";
        updateState.version = nextVer;
        updateState.progress = 0;
        updateState.releaseNotes = typeof info?.releaseNotes === "string" ? info.releaseNotes : "";
        updateState.downloadUrl = `${RELEASES_URL}/tag/v${String(nextVer).replace(/^v/i, "")}`;
        updateState.lastCheckedAt = Date.now();
        updateState.error = null;
        logLife(`Update available: v${nextVer} (${updateState.channel})`);
        broadcast();
      });

      autoUpdater.on("update-not-available", () => {
        updateState.status = "up-to-date";
        updateState.version = currentVersion;
        updateState.progress = 0;
        updateState.lastCheckedAt = Date.now();
        updateState.error = null;
        broadcast();
      });

      autoUpdater.on("download-progress", (prog) => {
        updateState.status = "downloading";
        updateState.progress = Math.max(0, Math.min(100, Math.round(prog?.percent || 0)));
        broadcast();
      });

      autoUpdater.on("update-downloaded", (info) => {
        const nextVer = (info && info.version) || updateState.version || currentVersion;
        updateState.status = "ready";
        updateState.version = nextVer;
        updateState.progress = 100;
        updateState.downloadUrl = `${RELEASES_URL}/tag/v${String(nextVer).replace(/^v/i, "")}`;
        updateState.lastCheckedAt = Date.now();
        updateState.error = null;
        logLife(`Update downloaded and verified: v${nextVer}`);
        broadcast();
      });

      autoUpdater.on("error", (err) => {
        const msg = err && err.message ? err.message : String(err);
        updateState.status = "error";
        updateState.error = msg;
        updateState.lastCheckedAt = Date.now();
        logLife("autoUpdater error: " + msg);
        broadcast();
      });

      return autoUpdater;
    } catch (e) {
      logLife("ensureAutoUpdater fallback: " + e.message);
      return null;
    }
  }

  async function checkViaGithubApi(silent = false) {
    updateState.status = "checking";
    updateState.error = null;
    if (!silent) broadcast();

    try {
      const releases = await fetchGithubReleasesJson(`Dailo/${currentVersion}`);
      const allowBeta = updateState.channel === "beta";
      const candidates = releases.filter(r => !r.draft && (allowBeta || !r.prerelease));
      const latest = candidates[0] || null;

      updateState.lastCheckedAt = Date.now();
      if (!latest || !latest.tag_name) {
        updateState.status = "up-to-date";
        updateState.version = currentVersion;
        updateState.downloadUrl = RELEASES_URL;
        broadcast();
        return;
      }

      const tagVer = String(latest.tag_name).replace(/^v/i, "");
      if (compareSemver(tagVer, currentVersion) > 0) {
        updateState.status = "available";
        updateState.version = tagVer;
        updateState.releaseNotes = typeof latest.body === "string" ? latest.body.slice(0, 600) : "";
        updateState.downloadUrl = latest.html_url || RELEASES_URL;
      } else {
        updateState.status = "up-to-date";
        updateState.version = currentVersion;
        updateState.downloadUrl = latest.html_url || RELEASES_URL;
      }
      broadcast();
    } catch (err) {
      updateState.lastCheckedAt = Date.now();
      if (silent) {
        updateState.status = "idle";
      } else {
        updateState.status = "error";
        updateState.error = `Offline or GitHub unreachable (${err.message})`;
      }
      broadcast();
    }
  }

  async function checkForUpdates(manual = true) {
    syncChannelConfig();
    if (updateState.status === "checking" || updateState.status === "downloading") return;

    const updater = ensureAutoUpdater();
    if (updater) {
      updateState.status = "checking";
      updateState.error = null;
      broadcast();
      try {
        await updater.checkForUpdates();
        return;
      } catch (err) {
        logLife("Native checkForUpdates failed, using GitHub fallback: " + err.message);
      }
    }
    await checkViaGithubApi(!manual);
  }

  function setChannel(channel) {
    const next = channel === "beta" ? "beta" : "stable";
    if (!state.settings) state.settings = {};
    state.settings.updateChannel = next;
    syncChannelConfig();
    persist();
    broadcast();
  }

  function installUpdate() {
    if (installing) return false;
    installing = true;
    try {
      if (typeof onBeforeInstall === "function") onBeforeInstall();
      if (storeManager) storeManager.createPreUpdateSnapshot(updateState.version || currentVersion);
      flushPersist();
      const updater = ensureAutoUpdater();
      if (updater && updateState.status === "ready") {
        logLife(`Installing update v${updateState.version} cleanly (data backed up)...`);
        setTimeout(() => {
          updater.quitAndInstall(false, true);
        }, 120);
        return true;
      }
    } catch (e) {
      logLife("installUpdate error: " + e.message);
    }
    installing = false;
    return false;
  }

  function startSchedule() {
    if (checkInterval) clearInterval(checkInterval);
    if (!state.settings || state.settings.autoCheckUpdates !== false) {
      setTimeout(() => {
        checkForUpdates(false).catch(() => { });
      }, 6500);
      checkInterval = setInterval(() => {
        if (!state.settings || state.settings.autoCheckUpdates !== false) {
          checkForUpdates(false).catch(() => { });
        }
      }, 6 * 60 * 60 * 1000);
    }
  }

  return {
    getState: () => ({ ...updateState }),
    checkForUpdates,
    installUpdate,
    setChannel,
    startSchedule
  };
}

module.exports = {
  compareSemver,
  createUpdateManager,
  RELEASES_URL
};
