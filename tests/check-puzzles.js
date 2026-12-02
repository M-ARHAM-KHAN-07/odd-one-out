// Checks the puzzle vault and the daily schedule. Run: node tests/check-puzzles.js
// Exits with code 1 if anything is wrong. Warnings are printed but don't fail.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = vm.createContext({});
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((s) => s !== "app.js");
for (const f of scripts) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const { PUZZLES, EMOJI_NAMES, ENGINE, SEGMENTS, EMOJI_TRAITS } = vm.runInContext("({ PUZZLES, EMOJI_NAMES, ENGINE, SEGMENTS, EMOJI_TRAITS })", ctx);
const SEGS = SEGMENTS.map((s) => s.id);
const { byId, pool, dailyIds } = ENGINE.setup(PUZZLES, SEGS, EMOJI_TRAITS);

const errors = [], warnings = [];
const err = (p, msg) => errors.push(`${p ? `[${p.seg} T${p.d}] ${p.rule}: ` : ""}${msg}`);
const warn = (p, msg) => warnings.push(`${p ? `[${p.seg} T${p.d}] ${p.rule}: ` : ""}${msg}`);
// Words that don't belong in a game for all ages.
const ADULT = /\b(alcohol|beer|wine|vodka|whisky|champagne|cocktail|poker|casino|gambl|bet|sin|sins|devil|murder|kill|gun|drug|thug|bikini|sexy|dating|zodiac|pork|bacon|ham)\b/i;

// Emoji newer than Emoji 12.0 (2019) don't show on Windows 10, iOS < 13.2 or Android < 10.
const EMOJI12_IN_1FA70 = new Set([0x1FA70, 0x1FA71, 0x1FA72, 0x1FA73, 0x1FA78, 0x1FA79, 0x1FA7A, 0x1FA80, 0x1FA81, 0x1FA82, 0x1FA90, 0x1FA91, 0x1FA92, 0x1FA93, 0x1FA94, 0x1FA95]);
const NEWER = new Set([0x1F90C, 0x1F972, 0x1F977, 0x1F978, 0x1F979, 0x1F97A + 0, 0x1F9A3, 0x1F9A4, 0x1F9AB, 0x1F9AC, 0x1F9AD, 0x1F9CB, 0x1F9CC, 0x1F6D6, 0x1F6D7, 0x1F6DC, 0x1F6DD, 0x1F6DE, 0x1F6DF, 0x1F6FB, 0x1F6FC, 0x1F7F0]);
NEWER.delete(0x1F97A); // pleading face is Emoji 11
function tooNew(t) {
  for (const ch of t) {
    const cp = ch.codePointAt(0);
    if (cp === 0x200D) return "uses a ZWJ sequence";
    if ((cp >= 0x1FA70 && cp <= 0x1FAFF && !EMOJI12_IN_1FA70.has(cp)) || NEWER.has(cp)) return `U+${cp.toString(16).toUpperCase()} is newer than Emoji 12`;
  }
  return null;
}

const ids = new Set(), rules = new Set();
for (const p of PUZZLES) {
  if (![1, 2, 3, 4, 5].includes(p.d)) err(p, "bad tier");
  if (!SEGS.includes(p.seg)) err(p, `unknown segment "${p.seg}"`);
  const items = p.set.concat([].concat(p.odd));
  if (p.seg === "pictures" && !items.every(ENGINE.isEmoji)) err(p, "Pictures puzzles must be all emoji");
  if (p.seg === "numbers" && !items.every((t) => /^[\d-]+$/.test(t))) err(p, "Numbers puzzles must be all numbers");
  if ((p.seg === "words" || p.seg === "wordplay") && items.some(ENGINE.isEmoji)) err(p, "Words puzzles can't use emoji");
  const text = [p.rule, p.hint, ...items, ...Object.keys(p.why || {}), ...Object.values(p.why || {})].join(" ");
  const bad = text.match(ADULT); if (bad) err(p, `not suitable for all ages: "${bad[0]}"`);
  if (ids.has(p.id)) err(p, `duplicate id "${p.id}" (give one of them an explicit id)`); ids.add(p.id);
  if (rules.has(p.rule.toLowerCase())) warn(p, "same rule text as another puzzle"); rules.add(p.rule.toLowerCase());
  if (!Array.isArray(p.set) || p.set.length < 4) err(p, "needs at least 4 set items");
  if (new Set(p.set).size !== p.set.length) err(p, "duplicate set items");
  if (new Set(p.odds).size !== p.odds.length) err(p, "duplicate odd items");
  for (const o of p.odds) if (p.set.includes(o)) err(p, `odd item "${o}" is also in the set`);
  for (const t of p.set.concat(p.odds)) {
    if (typeof t !== "string" || !t.trim()) err(p, "empty item");
    if (p.kind === "word" && t.length > 14) warn(p, `"${t}" is long for a tile`);
    if (ENGINE.isEmoji(t)) {
      const bad = tooNew(t); if (bad) err(p, `${t} ${bad}`);
      if (!(p.names && p.names[t]) && !EMOJI_NAMES[t]) err(p, `${t} has no caption in EMOJI_NAMES`);
    }
  }
  if (p.kind === "emoji" && !p.set.concat(p.odds).every(ENGINE.isEmoji)) err(p, "mixes emoji and words");
  if (!p.rule || /\.$/.test(p.rule)) err(p, "rule must be set and not end with a full stop");
  if (!p.hint || !/[.?!²]$/.test(p.hint)) warn(p, "hint should be a short sentence");
  if (!Array.isArray(p.keys) || !p.keys.length) err(p, "needs keys");
  else {
    for (const k of p.keys) if (k !== k.toLowerCase() || !ENGINE.norm(k)) err(p, `bad key "${k}"`);
    if (!ENGINE.matchesRule(ENGINE.norm(p.rule), p.keys)) err(p, "its own rule text doesn't match any key");
  }
  for (const o of p.odds) if (!ENGINE.isEmoji(o) && new RegExp(`\\b${o}\\b`, "i").test(p.hint)) warn(p, `hint mentions the odd item "${o}"`);
  if (p.why) for (const k of Object.keys(p.why)) if (!p.set.includes(k)) err(p, `why has "${k}" which isn't in the set`);
  if (p.why && p.set.some((s) => !p.why[s])) err(p, "why is missing some set items");
  // Number puzzles: every odd item must have at least one fair set of 4, and most combos should be fair.
  if (p.kind === "number" || p.traits) {
    let all = 0, ok = 0;
    for (const odd of p.odds) {
      let okHere = 0;
      for (const m of ENGINE.combos(p.set, 4)) { all++; if (ENGINE.fair(p, m, odd)) { ok++; okHere++; } }
      if (!okHere) warn(p, `odd item ${odd} never makes a fair round (it is never used)`);
    }
    if (!ok) err(p, "no fair combination at all");
    else if (ok / all < 0.1) warn(p, `only ${Math.round((ok / all) * 100)}% of combinations are fair`);
  }
}

// ---- rule guess sanity ----
const g = (s) => ENGINE.norm(s);
const guessCases = [
  ["palindorm", ["palindrom"], true], ["they are palindromes", ["palindrom"], true], ["brown things", ["row"], false],
  ["top row", ["row"], true], ["things with keys", ["key"], true], ["fruits", ["fruit"], true]
];
for (const [guess, keys, want] of guessCases) if (ENGINE.matchesRule(g(guess), keys) !== want) err(null, `rule guess "${guess}" vs ${keys} should be ${want}`);
for (const v of ["they", "the same", "things", "a"]) if (!ENGINE.isVague(g(v))) err(null, `"${v}" should count as too vague`);

// ---- daily schedule: two years, every segment ----
const DAYS = 730;
let famClash = 0;
for (const seg of SEGS) for (let t = 1; t <= 5; t++) if (pool[seg][t].length < 2) err(null, `${seg} tier ${t} needs at least 2 puzzles (has ${pool[seg][t].length})`);
for (const seg of SEGS) {
  for (let d = 1; d <= DAYS; d++) {
    const picks = dailyIds(seg, d);
    if (picks.length !== 5) { err(null, `${seg} day ${d} has ${picks.length} puzzles`); continue; }
    const fams = new Set();
    picks.forEach((id, i) => {
      const p = byId.get(id);
      if (!p || p.d !== i + 1 || p.seg !== seg) err(null, `${seg} day ${d} round ${i + 1} picked ${id} from the wrong tier or segment`);
      if (fams.has(p.fam)) famClash++; fams.add(p.fam);
      const round = ENGINE.makeRound(p, ENGINE.hash(`${seg}:${d}:${i}`));
      if (round.items.length !== 5 || new Set(round.items).size !== 5) err(p, `day ${d}: round doesn't have 5 different items`);
      if (!round.items.includes(round.odd) || !p.odds.includes(round.odd)) err(p, `day ${d}: odd item missing`);
      if (round.items.filter((t) => t !== round.odd).some((t) => !p.set.includes(t))) err(p, `day ${d}: a shown member isn't in the set`);
      if (!ENGINE.fair(p, round.items.filter((t) => t !== round.odd), round.odd)) err(p, `day ${d}: unfair number round`);
    });
  }
}
if (famClash) warn(null, `${famClash} daily runs repeat a puzzle family`);
// Same seed, same schedule (everyone gets the same puzzles on the same day).
const again = ENGINE.setup(PUZZLES.map((p) => Object.assign({}, p)), SEGS, EMOJI_TRAITS);
for (const seg of SEGS) for (let d = 1; d <= 60; d++) if (again.dailyIds(seg, d).join() !== dailyIds(seg, d).join()) { err(null, `${seg} schedule for day ${d} isn't deterministic`); break; }

// ---- report ----
console.log(`Puzzles: ${PUZZLES.length}`);
for (const seg of SEGS) console.log(`  ${seg.padEnd(9)} ${[1, 2, 3, 4, 5].map((t) => `T${t} ${String(pool[seg][t].length).padStart(2)}`).join("  ")}  (repeats after ${Math.min(...[1, 2, 3, 4, 5].map((t) => pool[seg][t].length))}+ days)`);
console.log(`Emoji captions: ${Object.keys(EMOJI_NAMES).length}`);
if (warnings.length) { console.log(`\n${warnings.length} warning(s):`); warnings.forEach((w) => console.log("  - " + w)); }
if (errors.length) { console.log(`\n${errors.length} error(s):`); errors.forEach((e) => console.log("  x " + e)); process.exit(1); }
console.log("\nAll puzzle checks passed.");
