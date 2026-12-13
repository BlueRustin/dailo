/* Local verification suite: syntax checks, HTML inline JS & ID audits, repo hygiene, and unit tests. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");

function assert(cond, msg) {
  if (!cond) {
    console.error(`[FAIL] ${msg}`);
    process.exit(1);
  }
}

function collectFiles(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith(ext))
    .map(f => path.join(dir, f));
}

// 1. JS syntax checks
const jsFiles = [
  path.join(ROOT, "main.js"),
  path.join(ROOT, "preload.js"),
  ...collectFiles(path.join(ROOT, "lib"), ".js"),
  ...collectFiles(path.join(ROOT, "renderer"), ".js"),
  ...collectFiles(path.join(ROOT, "scripts"), ".js")
];

for (const file of jsFiles) {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
}
console.log(`[PASS] Syntax verified across ${jsFiles.length} JS files`);

// 2. HTML inline script compilation & duplicate-ID check
const htmlFiles = ["dashboard.html", "widget.html", "quicknote.html"]
  .map(f => path.join(ROOT, "renderer", f));

for (const file of htmlFiles) {
  assert(fs.existsSync(file), `Missing renderer file: ${file}`);
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file);

  const htmlWithoutScripts = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");

  const ids = new Map();
  const idRe = /\bid\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = idRe.exec(htmlWithoutScripts)) !== null) {
    const id = m[1];
    ids.set(id, (ids.get(id) || 0) + 1);
  }
  const dupes = [...ids.entries()].filter(([, n]) => n > 1);
  assert(dupes.length === 0, `${rel} has duplicate IDs: ${dupes.map(([k, n]) => `${k}(${n})`).join(", ")}`);

  const scriptRe = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let idx = 0;
  while ((m = scriptRe.exec(html)) !== null) {
    idx++;
    new vm.Script(m[1], { filename: `${rel}#script-${idx}` });
  }
}
console.log(`[PASS] Compiled inline scripts and verified unique IDs across ${htmlFiles.length} HTML renderers`);

// 3. Verify extracted dashboard stylesheet & bundled assets exist
assert(fs.existsSync(path.join(ROOT, "renderer", "styles", "dashboard.css")), "Missing renderer/styles/dashboard.css");
assert(fs.existsSync(path.join(ROOT, "renderer", "assets", "fonts", "InterVariable.woff2")), "Missing bundled InterVariable.woff2 font");
assert(fs.existsSync(path.join(ROOT, "renderer", "assets", "icon.png")), "Missing bundled renderer/assets/icon.png");
assert(fs.existsSync(path.join(ROOT, "build", "icon.ico")), "Missing Windows build/icon.ico");

// 4. Hygiene: block leftover runtime logs/clutter & personal host paths in source
const forbiddenRootEntries = ["crash.log", "lifecycle.log", ".shots", "logs", "backups"];
for (const name of forbiddenRootEntries) {
  assert(!fs.existsSync(path.join(ROOT, name)), `Clean up runtime artifact in repo root: ${name}`);
}
for (const file of [...jsFiles, ...htmlFiles]) {
  const txt = fs.readFileSync(file, "utf8");
  assert(!/Users[/\\]ankur/i.test(txt), `Personal machine path leaked in ${path.relative(ROOT, file)}`);
}
console.log("[PASS] Workspace & privacy hygiene verified");

// 5. Run unit tests
const testFiles = collectFiles(path.join(ROOT, "tests"), ".test.js");
assert(testFiles.length > 0, "No test files found in tests/");
execFileSync(process.execPath, ["--test", ...testFiles], { cwd: ROOT, stdio: "inherit" });
console.log("[PASS] All checks completed cleanly");
