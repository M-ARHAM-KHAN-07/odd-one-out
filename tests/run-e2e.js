// Runs the browser tests in headless Chrome. Usage:
//   node tests/run-e2e.js            run all tests
//   node tests/run-e2e.js --shots    also save phone-size screenshots to tests/.shots/
// Set CHROME=/path/to/chrome if Chrome isn't found.
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const root = path.join(__dirname, "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".json": "application/json" };

const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => p && fs.existsSync(p));
if (!chrome) { console.error("Chrome not found. Set CHROME=/path/to/chrome"); process.exit(2); }

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(root, p === "/" ? "index.html" : p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(file).pipe(res);
});

function runChrome(args) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ooo-e2e-"));
  return new Promise((resolve) => {
    let out = "";
    const c = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", `--user-data-dir=${profile}`, ...args]);
    c.stdout.on("data", (d) => { out += d; });
    c.on("close", () => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} resolve(out); });
  });
}
const unescape = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

server.listen(0, "127.0.0.1", async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  let code = 0;
  try {
    const dom = await runChrome(["--virtual-time-budget=240000", "--dump-dom", `${base}/tests/e2e.html`]);
    const m = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);
    let res = null;
    try { res = JSON.parse(unescape(m[1])); } catch {}
    if (!res) { console.log("Tests did not finish. Page output:\n" + (m ? unescape(m[1]) : dom.slice(0, 2000))); code = 1; }
    else {
      console.log(`Browser tests: ${res.passed}/${res.total} passed`);
      res.failed.forEach((f) => console.log(`  x ${f.name}${f.detail !== undefined ? "  ->  " + JSON.stringify(f.detail).slice(0, 400) : ""}`));
      if (res.failed.length) code = 1;
    }
    if (process.argv.includes("--shots")) {
      const dir = path.join(__dirname, ".shots"); fs.mkdirSync(dir, { recursive: true });
      for (const s of ["home", "play", "emoji", "numbers", "why", "done", "archive", "supporter", "stats", "prostats", "phoneSE"]) {
        // Chrome won't open a window narrower than ~500px, so the page shows the game in a 390x844 frame.
        await runChrome(["--virtual-time-budget=30000", "--window-size=500,860", `--screenshot=${path.join(dir, s + ".png")}`, `${base}/tests/e2e.html?shot=${s}`]);
        console.log(`  screenshot: tests/.shots/${s}.png`);
      }
      await runChrome(["--virtual-time-budget=30000", "--window-size=1600,900", `--screenshot=${path.join(dir, "desk.png")}`, `${base}/tests/e2e.html?shot=desk`]);
      console.log("  screenshot: tests/.shots/desk.png (laptop size)");
      for (const s of ["lapHome", "lapRound", "lapDone"]) await runChrome(["--virtual-time-budget=30000", "--window-size=1536,730", `--screenshot=${path.join(dir, s + ".png")}`, `${base}/tests/e2e.html?shot=${s}`]);
    }
  } finally { server.close(); process.exit(code); }
});
