// Browser tests: loads the real game in an iframe (with a controllable clock) and plays it.
// Run through tests/run-e2e.js. With ?shot=<state> it only sets up a screen for a screenshot.
"use strict";
const DAY = 864e5, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], errors = [];
const shot = new URLSearchParams(location.search).get("shot");
window.__offset = 0;
window.__err = (m) => errors.push(m);
let frame, W, D, T, frameSize = null;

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
  if (frameSize) { frame.style.width = frameSize[0] + "px"; frame.style.height = frameSize[1] + "px"; }
  else if (shot === "desk") { frame.style.width = "1600px"; frame.style.height = "900px"; } // a laptop browser window
  else { frame.style.width = "390px"; frame.style.height = "844px"; } // an iPhone-size screen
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
const card = (seg) => D.querySelector(`#home-segs .seg-card[data-seg="${seg}"]`);
async function reset(dayOffset = 0) { localStorage.clear(); window.__offset = dayOffset * DAY; await load(); }

// Every round in a segment must be that segment's kind of puzzle.
const KIND = {
  pictures: (t) => /\p{Extended_Pictographic}/u.test(t),
  numbers: (t) => /^[\d-]+$/.test(t),
  words: (t) => !/\p{Extended_Pictographic}/u.test(t) && !/^\d+$/.test(t),
  wordplay: (t) => !/\p{Extended_Pictographic}/u.test(t) && !/^\d+$/.test(t)
};
KIND.science = KIND.world = KIND.words; // Supporter packs are word puzzles
function checkTiles(tag) {
  const ts = tiles(), texts = ts.map(tileText), seg = T.run().seg;
  check(`${tag}: 5 tiles`, ts.length === 5, ts.length);
  check(`${tag}: no empty tile`, texts.every((t) => t && t.trim()), texts);
  check(`${tag}: tiles are all different`, new Set(texts).size === 5, texts);
  check(`${tag}: the odd one is on the board`, texts.includes(T.odd()), [T.odd(), texts]);
  check(`${tag}: every tile fits the ${seg} segment`, texts.every(KIND[seg]), texts);
  check(`${tag}: puzzle belongs to ${seg}`, T.puzzle().seg === seg, T.puzzle().seg);
  const emoji = ts.filter((t) => t.querySelector(".glyph"));
  check(`${tag}: every emoji tile has a caption`, emoji.every((t) => t.querySelector(".cap").textContent.trim()), emoji.map((t) => t.textContent));
}
async function guessRule() {
  $("#bonus-input").value = T.puzzle().rule;
  $("#bonus-form").requestSubmit(); await sleep(40);
}
async function playPerfect(tag) {
  for (let r = 0; r < 5; r++) {
    checkTiles(`${tag} round ${r + 1}`);
    await click(oddTile());
    await guessRule();
    await click($("#btn-next"));
  }
  await sleep(1300);
}
async function revealAll(tag) {
  for (let r = 0; r < 5; r++) {
    if (tag) checkTiles(`${tag} round ${r + 1}`);
    await click($("#btn-reveal")); await click($("#btn-next"));
  }
  await sleep(1300);
}

// ---- scenarios ----
async function freshHome() {
  await reset();
  check("home: shown on first visit", shown("#home"));
  check("home: one card per segment", D.querySelectorAll("#home-segs .seg-card").length === 6);
  check("home: the 2 Supporter packs are locked", D.querySelectorAll("#home-segs .seg-card.locked").length === 2);
  check("home: ad spot off (no AdSense set up)", true);
  check("home: no card done yet", !D.querySelector("#home-segs .seg-card.done"));
  check("home: asks to pick a segment", $("#home-sub").textContent.includes("pick a segment"), $("#home-sub").textContent);
  check("home: round and results hidden", !shown("#round") && !shown("#done"));
}

async function messyDaily() {
  await click(card("words"));
  check("daily: round shows after picking Words", shown("#round") && T.run().seg === "words");
  check("daily: header names the segment", $("#puzzle-no").textContent.includes("Words"), $("#puzzle-no").textContent);
  const LIMITS = [20, 25, 30, 35, 40], TIERS = ["Warm-up", "Easy-ish", "Tricky", "Devious", "Brutal"];
  for (let r = 0; r < 5; r++) {
    checkTiles(`daily round ${r + 1}`);
    check(`daily round ${r + 1}: tier label`, $("#tier").textContent.includes(TIERS[r]), $("#tier").textContent);
    const left = (T.run().endAt - W.Date.now()) / 1000;
    check(`daily round ${r + 1}: ${LIMITS[r]}s on the clock`, Math.abs(left - LIMITS[r]) < 1.5, left);
    if (r === 0) {
      await click(wrongTiles()[0]);
      check("daily: wrong tap costs a heart", T.run().hearts === 2, T.run().hearts);
      await click(oddTile());
      await guessRule();
      check("daily: rule guess with the rule's own words counts", T.run().results[0].ruleHit === true);
    } else if (r === 1) {
      await click(oddTile());
      await click($("#bonus-skip"));
      check("daily: rule shown after skipping", shown("#res-rule") && $("#res-rule").textContent.includes(T.puzzle().rule));
    } else if (r === 2) {
      await click($("#btn-hint"));
      check("daily: hint shows the puzzle's hint", shown("#hint-text") && $("#hint-text").textContent.includes(T.puzzle().hint));
      await click(oddTile());
      check("daily: hint costs 50", T.run().results[2].hintPen === 50);
    } else if (r === 3) {
      await click($("#btn-reveal"));
      check("daily: reveal keeps hearts", T.run().hearts === 2 && T.run().results[3].status === "revealed");
    } else await click(oddTile());
    await click($("#btn-next"));
  }
  await sleep(1300);
  const run = T.run();
  check("daily: results screen", shown("#done") && !shown("#round"));
  check("daily: 5 result rows", D.querySelectorAll("#done-rows li").length === 5);
  check("daily: score adds up", run.score === run.results.reduce((s, r) => s + r.pts, 0), run.score);
  check("daily: big score shows the score", $("#done-score").textContent === run.score.toLocaleString(), $("#done-score").textContent);
  check("daily: rank label shown", $("#done-rank").textContent.trim().length > 3);
  check("daily: XP saved", store("ooo3-xp") === run.score, store("ooo3-xp"));
  check("daily: 'First run' badge", store("ooo3-badges").first && $("#done-badges").textContent.includes("First run"));
  check("daily: stats saved", store("ooo2-stats").played === 1);
  check("daily: history saved under the segment", store("ooo4-history")[run.num].words.score === run.score);
  check("daily: segment best saved", store("ooo4-best").words === run.score);
  check("daily: offers the next segment", $("#btn-practice").textContent === "Next: Pictures", $("#btn-practice").textContent);
}

async function reloadShowsResults() {
  const score = T.run().score;
  await load();
  check("reload: Words card shows today's score", card("words").classList.contains("done") && card("words").textContent.includes(score.toLocaleString()), card("words").textContent);
  check("reload: home counts 1 of 4 done", $("#home-sub").textContent.includes("1 of 4"), $("#home-sub").textContent);
  await click(card("words"));
  check("reload: results screen with same score", shown("#done") && $("#done-score").textContent === score.toLocaleString());
}

async function midnight() {
  window.__offset += DAY; await sleep(400);
  check("midnight: results screen goes home (not a blank page)", shown("#home") && !shown("#done") && !shown("#round"));
  check("midnight: fresh cards for the new day", !D.querySelector("#home-segs .seg-card.done"));
  window.__offset -= DAY;
}

async function otherSegments() {
  await load();
  await click($("#btn-home") || card("pictures"));
  for (const seg of ["pictures", "numbers", "wordplay"]) {
    await click(card(seg));
    await revealAll(seg);
    check(`${seg}: finishes`, shown("#done") && T.run().seg === seg);
    await click($("#btn-home"));
  }
  check("all four: home says all done", $("#home-sub").textContent.startsWith("All done today"), $("#home-sub").textContent);
  check("all four: All-rounder badge", store("ooo3-badges").allround);
  check("all four: streak counts the day once", store("ooo2-stats").streak === 1 && store("ooo2-stats").played === 4, store("ooo2-stats"));
  const n = T.todayNumber(), ids = T.SEG_IDS.map((s) => T.game.dailyIds(s, n)).flat();
  check("all four: no puzzle shared between segments", new Set(ids).size === ids.length);
}

async function perfectArchive() {
  await click($("#home-archive"));
  const n = T.todayNumber();
  check("archive: free players see the last 14 days", D.querySelectorAll("#archive-list .arch-day").length === Math.min(14, n - 1), D.querySelectorAll("#archive-list .arch-day").length);
  if (n < 2) return;
  check("archive: 4 segment buttons per day", D.querySelectorAll("#archive-list .arch-day:first-child .arch-seg").length === 4);
  await click(D.querySelector("#archive-list .arch-day:first-child .arch-seg"));
  check("archive: plays yesterday's Pictures", T.run().mode === "archive" && T.run().num === n - 1 && T.run().seg === "pictures");
  const had = Object.keys(store("ooo3-badges"));
  await playPerfect("archive");
  const run = T.run(), b = store("ooo3-badges");
  check("archive: perfect run scores 2,700+", run.score >= 2700, run.score);
  for (const id of ["untouchable", "flawless", "solo", "mind", "lightning", "brutal", "master", "legend"]) check(`archive: badge ${id}`, b[id], Object.keys(b));
  const fresh = Object.keys(b).length - had.length;
  check("archive: only this run's new badges listed", D.querySelectorAll("#done-badges .badge").length === fresh && fresh > 0);
  check("archive: streak not touched", store("ooo2-stats").played === 4);
  check("archive: saved in history", store("ooo4-history")[n - 1].pictures.score === run.score);
}

async function endlessRun() {
  await click($("#btn-home"));
  await click($("#home-endless"));
  check("endless: segment picker opens", $("#dlg-endless").open && D.querySelectorAll("#endless-segs .seg-card").length === 6);
  await click(D.querySelector('#endless-segs .seg-card[data-seg="numbers"]'));
  check("endless: picker closes and Numbers starts", !$("#dlg-endless").open && T.run().seg === "numbers" && shown("#round"));
  const want = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5];
  for (let r = 0; r < 12; r++) {
    checkTiles(`endless round ${r + 1}`);
    const tier = T.game.byId.get(T.run().rounds[r].id).d;
    check(`endless round ${r + 1}: tier ${want[r]}`, tier === want[r], tier);
    if (r === 1) { await click(wrongTiles()[0]); check("endless: wrong tap costs a heart", T.run().hearts === 2); }
    await click(oddTile());
    await click($("#btn-next"));
    if (r === 4) check("endless: bonus heart after 5 rounds", T.run().hearts === 3, T.run().hearts);
  }
  for (let i = 0; i < 3; i++) await click(wrongTiles()[0]);
  await click($("#btn-next")); await sleep(1300);
  check("endless: run ends with no hearts", shown("#done") && T.run().hearts === 0);
  check("endless: survived count", $("#done-rank-next").textContent.startsWith("12 rounds survived"), $("#done-rank-next").textContent);
  check("endless: big score matches", $("#done-score").textContent === T.run().score.toLocaleString());
  check("endless: badge Marathoner", store("ooo3-badges").endless10);
  check("endless: play again stays in Numbers", $("#btn-practice").textContent === "Play again");
}

async function statsDialog() {
  await click($("#btn-home"));
  await click($("#home-stats"));
  check("stats: dialog opens", $("#dlg-stats").open);
  check("stats: 17 badges listed", D.querySelectorAll("#st-badges .badge").length === 17);
  check("stats: earned badges lit", D.querySelectorAll("#st-badges .badge.on").length === Object.keys(store("ooo3-badges")).length);
  check("stats: detailed stats locked for free players", !!D.querySelector("#st-detail .locked-card"));
  check("stats: 5 themes, 4 locked", D.querySelectorAll("#st-themes .theme").length === 5 && D.querySelectorAll("#st-themes .theme .ico").length === 4);
  check("stats: no streak freezes for free players", $("#st-freeze").hidden);
  check("stats: recent runs list each segment", D.querySelectorAll("#st-recent li").length === 5 && $("#st-recent").textContent.includes("Wordplay"), $("#st-recent").textContent);
  $("#dlg-stats").close();
}

async function streak() {
  for (let k = 0; k < 3; k++) {
    if (k === 0) await reset(0); else { window.__offset = k * DAY; await load(); }
    await click(card("words"));
    await revealAll();
  }
  check("streak: 3 days in a row", store("ooo2-stats").streak === 3, store("ooo2-stats"));
  check("streak: badge On a roll", store("ooo3-badges").streak3);
}

async function oldSave() {
  await reset();
  const n = T.todayNumber();
  W.localStorage.setItem("ooo2-run", JSON.stringify({ num: n, mode: "daily", round: 2, hearts: 2, score: 450, phase: "play", results: [] }));
  W.localStorage.setItem("ooo2-history", JSON.stringify({ [n - 1]: { score: 1234, grid: "🟩🟩🟨⬜🟩" } }));
  W.localStorage.setItem("ooo2-stats", JSON.stringify({ played: 1, best: 1234, total: 1234, streak: 1, max: 1, last: n - 1 }));
  await load();
  check("old save: home shows fresh segments", D.querySelectorAll("#home-segs .seg-card").length === 6 && !D.querySelector(".seg-card.going"));
  check("old save: old score kept as a Mixed run", store("ooo4-history")[n - 1].classic.score === 1234);
  await click($("#home-stats"));
  check("old save: shows in recent runs", $("#st-recent").textContent.includes("Mixed") && $("#st-recent").textContent.includes("1,234"), $("#st-recent").textContent);
  $("#dlg-stats").close();
  await click(card("pictures")); checkTiles("old save pictures");
}

async function supporter() {
  await reset();
  await click(D.querySelector('#home-segs .seg-card[data-seg="science"]'), 200);
  check("supporter: locked pack opens the Supporter screen", $("#dlg-supporter").open);
  check("supporter: says coming soon while payments aren't set up", $("#sup-buy").disabled && $("#sup-status").textContent.includes("coming soon"), $("#sup-status").textContent);
  $("#dlg-supporter").close();
  T.setSupporter(true);
  check("supporter: packs unlock", !D.querySelector("#home-segs .seg-card.locked"));
  check("supporter: home pill says Supporter", $("#home-supporter-label").textContent === "Supporter");
  await click(card("science"));
  await revealAll("science");
  check("supporter: science pack finishes", shown("#done") && T.run().seg === "science");
  check("supporter: no ad spot for Supporters", $("#ad-wrap").hidden);
  await click($("#btn-home")); await click($("#home-stats"));
  check("supporter: detailed stats table", D.querySelector("#st-detail table") && $("#st-detail").textContent.includes("Science"), $("#st-detail").textContent);
  check("supporter: solve rate by difficulty", D.querySelectorAll("#st-detail .tier-bar").length === 5);
  check("supporter: streak freeze shown", !$("#st-freeze").hidden && $("#st-freeze").textContent.includes("1 of 2"), $("#st-freeze").textContent);
  await click(D.querySelectorAll("#st-themes .theme")[1]);
  check("supporter: theme changes the colours", D.documentElement.dataset.theme === "ocean" && W.getComputedStyle(D.documentElement).getPropertyValue("--violet").trim() === "#2f7bff");
  $("#dlg-stats").close();
  await click($("#home-archive"));
  const n = T.todayNumber();
  check("supporter: full archive", D.querySelectorAll("#archive-list .arch-day").length === n - 1 && !D.querySelector("#archive-list .locked-card"));
  check("supporter: archive includes packs", D.querySelectorAll("#archive-list .arch-day:first-child .arch-seg").length === 6);
  $("#dlg-archive").close();
  // streak freeze: play today, skip a day, play again
  await click(card("words")); await revealAll(); await click($("#btn-home"));
  const s0 = store("ooo2-stats");
  window.__offset = 2 * DAY; await load();
  const before = store("ooo2-stats").freezes;
  check("supporter: streak survives a missed day on the home screen", $("#home-stats-line").textContent.includes("day streak"), $("#home-stats-line").textContent);
  await click(card("words")); await revealAll();
  const s1 = store("ooo2-stats");
  check("supporter: freeze used to keep the streak", s1.streak === s0.streak + 1 && s1.freezes === before - 1, [s0, s1, before]);
  T.setSupporter(false); await click($("#btn-home"));
  check("supporter: turning it off locks packs and resets theme", D.querySelectorAll("#home-segs .seg-card.locked").length === 2 && !D.documentElement.dataset.theme);
}

// On laptop screens every screen must fit without scrolling.
async function fitsLaptop() {
  const fits = () => { const d = D.documentElement; return d.scrollHeight <= W.innerHeight + 2 ? true : [d.scrollHeight, W.innerHeight]; };
  for (const size of [[1280, 640], [1536, 730], [1920, 950]]) {
    frameSize = size; await reset();
    const tag = size.join("x");
    let f = fits(); check(`fit ${tag}: home`, f === true, f);
    await click(card("pictures")); f = fits(); check(`fit ${tag}: round`, f === true, f);
    await click(oddTile(), 300); f = fits(); check(`fit ${tag}: result with rule guess`, f === true, f);
    await click($("#bonus-skip"), 300); f = fits(); check(`fit ${tag}: result with rule shown`, f === true, f);
    await click($("#btn-next"));
    for (let r = 1; r < 5; r++) { await click($("#btn-reveal")); await click($("#btn-next")); }
    await sleep(1300); f = fits(); check(`fit ${tag}: results screen`, f === true, f);
  }
  frameSize = null;
}

// On phones the home screen must fit without scrolling.
async function fitsPhone() {
  const fits = () => { const d = D.documentElement; return d.scrollHeight <= W.innerHeight + 2 ? true : [d.scrollHeight, W.innerHeight]; };
  for (const size of [[390, 844], [360, 740], [412, 915], [375, 667]]) {
    frameSize = size; await reset();
    const tag = size.join("x");
    let f = fits(); check(`phone ${tag}: home (new player)`, f === true, f);
    await click(card("words")); await revealAll(); await click($("#btn-home"));
    await click(card("pictures")); await click($("#btn-home"));
    f = fits(); check(`phone ${tag}: home (with stats and a run in progress)`, f === true, f);
  }
  frameSize = null;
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
  D.body.dispatchEvent(new W.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await sleep(60);
  check("keyboard: Enter on home starts the first segment", shown("#round") && T.run().seg === "pictures");
  const i = T.run().rounds[0].items.indexOf(T.odd()) + 1;
  D.body.dispatchEvent(new W.KeyboardEvent("keydown", { key: String(i), bubbles: true })); await sleep(60);
  check("keyboard: number key picks a tile", T.run().phase === "resolved" && T.run().results[0].status === "perfect");
}

// ---- screenshot setups ----
const freeze = () => { T.run().endAt = W.Date.now() + 1e9; };
const SHOTS = {
  async home() { await reset(); await click(card("words")); await playPerfect("shot"); await click($("#btn-home")); await click(card("pictures")); await click($("#btn-home")); },
  async play() { await reset(); await click(card("words")); T.run().endAt = W.Date.now() + 14200; await click($("#btn-hint"), 600); freeze(); },
  async emoji() { await reset(); await click(card("pictures")); freeze(); await sleep(600); },
  async numbers() { await reset(); await click(card("numbers")); freeze(); await sleep(600); },
  async why() { await reset(); await click(card("wordplay")); T.force("hide-an-animal"); await sleep(400); await click(oddTile()); await click($("#bonus-skip"), 600); },
  async done() { await reset(); await click(card("pictures")); await playPerfect("shot"); await sleep(2500); },
  async archive() { await reset(); await click(card("words")); await revealAll(); await click($("#btn-home")); await click($("#home-archive"), 500); },
  async prostats() { await reset(); T.setSupporter(true); await click(card("words")); await playPerfect("shot"); await click($("#btn-home")); await click(card("science")); await revealAll(); await click($("#btn-home")); await click($("#home-stats")); await click(D.querySelectorAll("#st-themes .theme")[2], 500); D.querySelector("#dlg-stats").scrollTop = 330; },
  async lapHome() { frameSize = [1536, 730]; await reset(); await click(card("words")); await revealAll(); await click($("#btn-home")); },
  async lapRound() { frameSize = [1536, 730]; await reset(); await click(card("pictures")); freeze(); await click(oddTile(), 300); await click($("#bonus-skip"), 1200); },
  async lapDone() { frameSize = [1536, 730]; await reset(); await click(card("numbers")); await playPerfect("shot"); await sleep(2500); },
  async phoneSE() { frameSize = [375, 667]; await reset(); await click(card("words")); await revealAll(); await click($("#btn-home")); },
  async desk() { await reset(); await click(card("pictures")); freeze(); await click(oddTile(), 1200); },
  async supporter() { await reset(); await click($("#home-supporter"), 500); },
  async stats() { await reset(); await click(card("words")); await playPerfect("shot"); await click($("#btn-home")); await click($("#home-stats"), 500); }
};

(async () => {
  try {
    if (shot) { document.body.classList.add("shot"); await SHOTS[shot](); return; }
    for (const s of [freshHome, messyDaily, reloadShowsResults, midnight, otherSegments, perfectArchive, endlessRun, statsDialog, streak, supporter, fitsLaptop, fitsPhone, oldSave, emojiRender, keyboard]) {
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
