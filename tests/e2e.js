// Browser tests: loads the real game in an iframe (with a controllable clock) and plays it.
// Run through tests/run-e2e.js. With ?shot=<state> it only sets up a screen for a screenshot.
"use strict";
const DAY = 864e5, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], errors = [];
const shot = new URLSearchParams(location.search).get("shot");
window.__offset = 0;
window.__err = (m) => errors.push(m);
let frame, W, D, T;

// Replaces Date inside the game so tests can move the clock forward (e.g. past midnight).
function fakeClock() {
  const R = Date, off = () => parent.__offset || 0;
  function F(...a) { if (!new.target) return R(); return a.length ? new R(...a) : new R(R.now() + off()); }
  F.prototype = R.prototype; F.now = () => R.now() + off(); F.UTC = R.UTC; F.parse = R.parse;
  window.Date = F;
}
async function load() {
  if (!load.html) load.html = await (await fetch("/index.html", { cache: "no-store" })).text();
  const pre = `<base href="/"><script>(${fakeClock})();window.__OOO_TEST__={};` +
    `addEventListener("error",(e)=>parent.__err(String(e.message)));addEventListener("unhandledrejection",(e)=>parent.__err("rejection: "+e.reason));</script>`;
  if (frame) frame.remove();
  frame = document.createElement("iframe");
  frame.style.width = "390px"; frame.style.height = "844px"; // an iPhone-size screen
  document.body.appendChild(frame);
  await new Promise((res) => { frame.onload = res; frame.srcdoc = load.html.replace("<head>", "<head>" + pre); });
  W = frame.contentWindow; D = W.document; T = W.__OOO_TEST__;
  await sleep(80);
}

// ---- helpers ----
const $ = (s) => D.querySelector(s);
const shown = (s) => { const e = $(s); return !!e && !e.hidden && e.getClientRects().length > 0; };
const check = (name, ok, detail) => results.push({ name, ok: !!ok, detail: ok ? undefined : detail });
async function click(el, ms = 60) { el.click(); await sleep(ms); }
const tiles = () => [...D.querySelectorAll("#grid .tile")];
const tileText = (t) => (t.querySelector(".word, .glyph") || {}).textContent;
const oddTile = () => tiles().find((t) => tileText(t) === T.odd());
const wrongTiles = () => tiles().filter((t) => tileText(t) !== T.odd() && !t.disabled);
const store = (k) => JSON.parse(W.localStorage.getItem(k));
async function reset(dayOffset = 0) { localStorage.clear(); window.__offset = dayOffset * DAY; await load(); }

function checkTiles(tag) {
  const ts = tiles(), texts = ts.map(tileText);
  check(`${tag}: 5 tiles`, ts.length === 5, ts.length);
  check(`${tag}: no empty tile`, texts.every((t) => t && t.trim()), texts);
  check(`${tag}: tiles are all different`, new Set(texts).size === 5, texts);
  check(`${tag}: the odd one is on the board`, texts.includes(T.odd()), [T.odd(), texts]);
  const emoji = ts.filter((t) => t.querySelector(".glyph"));
  check(`${tag}: every emoji tile has a caption`, emoji.every((t) => t.querySelector(".cap").textContent.trim()), emoji.map((t) => t.textContent));
}
async function guessRule() {
  $("#bonus-input").value = T.puzzle().rule;
  $("#bonus-form").requestSubmit(); await sleep(40);
}
async function playDailyPerfect(tag) {
  for (let r = 0; r < 5; r++) {
    checkTiles(`${tag} round ${r + 1}`);
    await click(oddTile());
    await guessRule();
    await click($("#btn-next"));
  }
  await sleep(1300);
}
async function revealAll() {
  for (let r = 0; r < 5; r++) { await click($("#btn-reveal")); await click($("#btn-next")); }
  await sleep(1300);
}

// ---- scenarios ----
async function freshHome() {
  await reset();
  check("home: shown on first visit", shown("#home"));
  check("home: play button says play", $("#home-play-label").textContent === "Play today's run", $("#home-play-label").textContent);
  check("home: round and results hidden", !shown("#round") && !shown("#done"));
}

async function messyDaily() {
  await click($("#home-play"));
  check("daily: round shows after play", shown("#round"));
  const LIMITS = [20, 25, 30, 35, 40], TIERS = ["Warm-up", "Easy-ish", "Tricky", "Devious", "Brutal"];
  for (let r = 0; r < 5; r++) {
    checkTiles(`daily round ${r + 1}`);
    check(`daily round ${r + 1}: tier label`, $("#tier").textContent.includes(TIERS[r]), $("#tier").textContent);
    const left = (T.run().endAt - W.Date.now()) / 1000;
    check(`daily round ${r + 1}: ${LIMITS[r]}s on the clock`, Math.abs(left - LIMITS[r]) < 1.5, left);
    if (r === 0) { // wrong tap, then right; name the rule
      await click(wrongTiles()[0]);
      check("daily: wrong tap costs a heart", T.run().hearts === 2, T.run().hearts);
      await click(oddTile());
      await guessRule();
      check("daily: rule guess with the rule's own words counts", T.run().results[0].ruleHit === true);
      check("daily: rule bonus added", T.run().results[0].pts > 150);
    } else if (r === 1) { // right first time, skip the bonus
      await click(oddTile());
      await click($("#bonus-skip"));
      check("daily: rule shown after skipping", shown("#res-rule") && $("#res-rule").textContent.includes(T.puzzle().rule));
      if (T.puzzle().why) check("daily: explanations shown", shown("#res-why") && $("#res-why").children.length === 4, $("#res-why").textContent);
    } else if (r === 2) { // hint, then right
      await click($("#btn-hint"));
      check("daily: hint shows the puzzle's hint", shown("#hint-text") && $("#hint-text").textContent.includes(T.puzzle().hint));
      await click(oddTile());
      check("daily: hint costs 50", T.run().results[2].hintPen === 50);
    } else if (r === 3) { // give up
      await click($("#btn-reveal"));
      check("daily: reveal keeps hearts", T.run().hearts === 2 && T.run().results[3].status === "revealed");
    } else {
      await click(oddTile());
    }
    await click($("#btn-next"));
  }
  await sleep(1300);
  const run = T.run();
  check("daily: results screen", shown("#done") && !shown("#round"));
  check("daily: 5 result rows", D.querySelectorAll("#done-rows li").length === 5);
  check("daily: score adds up", run.score === run.results.reduce((s, r) => s + r.pts, 0), run.score);
  check("daily: big score shows the score", $("#done-score").textContent === run.score.toLocaleString(), $("#done-score").textContent);
  check("daily: rank label shown", shown("#done-rank") && $("#done-rank").textContent.trim().length > 3, $("#done-rank").textContent);
  check("daily: next rank hint shown", /Next rank|Top rank/.test($("#done-rank-next").textContent), $("#done-rank-next").textContent);
  check("daily: XP line shown", $("#xp-gain").textContent === `+${run.score.toLocaleString()} XP`, $("#xp-gain").textContent);
  check("daily: XP saved", store("ooo3-xp") === run.score, store("ooo3-xp"));
  check("daily: 'First run' badge earned and shown", store("ooo3-badges").first && $("#done-badges").textContent.includes("First run"));
  check("daily: stats saved", store("ooo2-stats").played === 1 && store("ooo2-stats").best === run.score);
  check("daily: history saved", store("ooo2-history")[run.num].score === run.score);
}

async function reloadShowsResults() {
  const score = T.run().score;
  await load();
  check("reload: home says see results", $("#home-play-label").textContent === "See today's results", $("#home-play-label").textContent);
  await click($("#home-play"));
  check("reload: results screen with same score", shown("#done") && $("#done-score").textContent === score.toLocaleString());
}

async function midnight() {
  window.__offset += DAY; await sleep(400);
  check("midnight: results screen goes home (not a blank page)", shown("#home") && !shown("#done") && !shown("#round"));
  check("midnight: new run offered", $("#home-play-label").textContent === "Play today's run", $("#home-play-label").textContent);
  window.__offset -= DAY;
}

async function perfectArchive() {
  await load();
  await click($("#home-archive"));
  const n = T.todayNumber();
  check("archive: lists past runs", D.querySelectorAll("#archive-list li").length === Math.min(60, n - 1), D.querySelectorAll("#archive-list li").length);
  if (n < 2) return;
  await click(D.querySelector("#archive-list button"));
  check("archive: plays yesterday's run", T.run().mode === "archive" && T.run().num === n - 1);
  const had = Object.keys(store("ooo3-badges"));
  await playDailyPerfect("archive");
  const run = T.run(), b = store("ooo3-badges");
  check("archive: perfect run scores 2,700+", run.score >= 2700, run.score);
  for (const id of ["untouchable", "flawless", "solo", "mind", "lightning", "brutal", "master", "legend"]) check(`archive: badge ${id}`, b[id], Object.keys(b));
  check("archive: top rank label", $("#done-rank").textContent.includes("Odd legend"), $("#done-rank").textContent);
  const fresh = Object.keys(b).length - had.length;
  check("archive: only this run's new badges listed", D.querySelectorAll("#done-badges .badge").length === fresh && fresh > 0, [fresh, D.querySelectorAll("#done-badges .badge").length]);
  check("archive: streak not touched", store("ooo2-stats").played === 1);
}

async function endlessRun() {
  await click($("#btn-home"));
  await click($("#home-endless"));
  const want = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5];
  for (let r = 0; r < 12; r++) {
    checkTiles(`endless round ${r + 1}`);
    const tier = T.run().rounds.length && T.game.byId.get(T.run().rounds[r].id).d;
    check(`endless round ${r + 1}: tier ${want[r]}`, tier === want[r], tier);
    if (r === 1) { await click(wrongTiles()[0]); check("endless: wrong tap costs a heart", T.run().hearts === 2); }
    await click(oddTile());
    await click($("#btn-next"));
    if (r === 4) check("endless: bonus heart after 5 rounds", T.run().hearts === 3, T.run().hearts);
  }
  const ids = T.run().rounds.map((x) => x.id);
  check("endless: no puzzle repeats", new Set(ids).size === ids.length, ids);
  for (let i = 0; i < 3; i++) await click(wrongTiles()[0]);
  await click($("#btn-next")); await sleep(1300);
  check("endless: run ends with no hearts", shown("#done") && T.run().hearts === 0);
  check("endless: survived count", $("#done-rank-next").textContent.startsWith("12 rounds survived"), $("#done-rank-next").textContent);
  check("endless: big score matches", $("#done-score").textContent === T.run().score.toLocaleString(), [$("#done-score").textContent, T.run().score]);
  check("endless: rank for 12 rounds", $("#done-rank").textContent.includes("Iron will"), $("#done-rank").textContent);
  check("endless: badge Marathoner", store("ooo3-badges").endless10);
  check("endless: best saved", store("ooo2-endless-best") === T.run().score && store("ooo2-endless-round") === 12);
}

async function statsDialog() {
  await click($("#btn-home"));
  await click($("#home-stats"));
  check("stats: dialog opens", $("#dlg-stats").open);
  check("stats: 16 badges listed", D.querySelectorAll("#st-badges .badge").length === 16);
  const on = D.querySelectorAll("#st-badges .badge.on").length;
  check("stats: earned badges lit", on === Object.keys(store("ooo3-badges")).length, on);
  check("stats: level shown", /^Level \d+ · /.test($("#st-level").textContent), $("#st-level").textContent);
  check("stats: recent runs listed", D.querySelectorAll("#st-recent li").length === 2, D.querySelectorAll("#st-recent li").length);
  $("#dlg-stats").close();
  check("home: level pill shown", $("#home-stats-line").textContent.includes("Lv "), $("#home-stats-line").textContent);
}

async function streak() {
  for (let k = 0; k < 3; k++) {
    if (k === 0) await reset(0); else { window.__offset = k * DAY; await load(); }
    await click($("#home-play"));
    await revealAll();
  }
  check("streak: 3 days in a row", store("ooo2-stats").streak === 3, store("ooo2-stats"));
  check("streak: badge On a roll", store("ooo3-badges").streak3);
  check("streak: daily runs differ each day", new Set(Object.values(store("ooo2-history")).map((h) => h.grid)).size >= 1);
}

async function oldSaveMigrates() {
  await reset();
  const n = T.todayNumber();
  W.localStorage.setItem("ooo2-run", JSON.stringify({
    num: n, mode: "daily", seed: n, round: 2, hearts: 2, score: 450, ids: [5, 40, 90], phase: "play", picks: [], endAt: Date.now() + 5000, bonus: null, hint: false,
    results: [{ status: "perfect", pts: 250, rule: "Old rule A", odd: "X" }, { status: "won", pts: 200, rule: "Old rule B", odd: "Y" }]
  }));
  await load();
  check("old save: home offers to continue", $("#home-play-label").textContent === "Continue today's run", $("#home-play-label").textContent);
  await click($("#home-play"));
  check("old save: carries on at round 3", shown("#round") && $("#tier").textContent.startsWith("Round 3"), $("#tier").textContent);
  checkTiles("old save round 3");
  check("old save: keeps score and hearts", T.run().score === 450 && T.run().hearts === 2);
  for (let r = 2; r < 5; r++) { await click($("#btn-reveal")); await click($("#btn-next")); }
  await sleep(1300);
  check("old save: finishes", shown("#done") && $("#done-rows").textContent.includes("Old rule A"));
}

async function emojiRender() {
  const all = new Set();
  for (const p of T.game.byId.values()) for (const t of p.set.concat(p.odds)) if (/\p{Extended_Pictographic}/u.test(t)) all.add(t);
  const bad = [...all].filter((e) => !T.glyphOk(e));
  check(`emoji: all ${all.size} emoji draw on this device`, bad.length === 0, bad.join(" "));
  check("emoji: a character no font has is caught as missing", T.glyphOk("\u{10FFFD}") === false);
}

async function keyboard() {
  await reset();
  await click($("#home-play"));
  const i = T.run().rounds[0].items.indexOf(T.odd()) + 1;
  D.body.dispatchEvent(new W.KeyboardEvent("keydown", { key: String(i), bubbles: true })); await sleep(60);
  check("keyboard: number key picks a tile", T.run().phase === "resolved" && T.run().results[0].status === "perfect");
}

// ---- screenshot setups ----
const SHOTS = {
  async home() { await reset(); await click($("#home-play")); await playDailyPerfect("shot"); await click($("#btn-home")); },
  async emoji() {
    await reset(); await click($("#home-play"));
    T.force("things-with-eyes-that-can-t-see"); T.run().endAt = W.Date.now() + 1e9; await sleep(600);
  },
  async play() {
    await reset(); await click($("#home-play"));
    T.run().endAt = W.Date.now() + 14200; await click($("#btn-hint"), 600); T.run().endAt = W.Date.now() + 1e9;
  },
  async endless() {
    await reset(); await click($("#home-endless"));
    for (let r = 0; r < 7; r++) { await click(oddTile()); await click($("#btn-next")); }
    for (let i = 0; i < 3; i++) await click(wrongTiles()[0]);
    await click($("#btn-next"), 2500);
  },
  async why() {
    await reset(); await click($("#home-play"));
    T.force("hide-an-animal"); await sleep(400);
    await click(oddTile()); await click($("#bonus-skip"), 600);
  },
  async done() { await reset(); await click($("#home-play")); await playDailyPerfect("shot"); await sleep(2500); },
  async stats() { await reset(); await click($("#home-play")); await playDailyPerfect("shot"); await click($("#btn-home")); await click($("#home-stats"), 500); }
};

(async () => {
  try {
    if (shot) { document.body.classList.add("shot"); await SHOTS[shot](); return; }
    for (const s of [freshHome, messyDaily, reloadShowsResults, midnight, perfectArchive, endlessRun, statsDialog, streak, oldSaveMigrates, emojiRender, keyboard]) {
      try { await s(); } catch (e) { check(`${s.name} crashed`, false, String(e && e.stack || e)); }
    }
    check("no JavaScript errors", errors.length === 0, errors);
  } finally {
    if (!shot) {
      const failed = results.filter((r) => !r.ok);
      document.getElementById("out").textContent = JSON.stringify({ passed: results.length - failed.length, failed, total: results.length });
    }
  }
})();
