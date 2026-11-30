(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);

  // ---------- config ----------
  const ROUNDS = 5, HEARTS = 3, RULE_BONUS = 150, HINT_COST = 50;
  const LIMITS = [20, 25, 30, 35, 40];                         // seconds per round: harder rounds get more thinking time
  const TIERS = ["Warm-up", "Easy-ish", "Tricky", "Devious", "Brutal"];
  const ENDLESS_TIERS = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4];     // endless: tier for each round, Brutal from round 12
  const BONUS_HEART_EVERY = 5;                                 // endless: survive this many rounds to win back a heart
  const LAUNCH = Date.UTC(2026, 10, 26);                       // daily run #1 (public launch day)
  // GoatCounter site code, e.g. "oddoneout" for https://oddoneout.goatcounter.com. Empty = no analytics.
  const GOATCOUNTER = "";
  const ARCHIVE_DAYS = 60;
  const RUN_VERSION = 3;
  const K = {
    run: "ooo2-run", stats: "ooo2-stats", history: "ooo2-history", sound: "ooo2-sound", visits: "ooo2-visits",
    endlessBest: "ooo2-endless-best", endlessRounds: "ooo2-endless-round",
    seen: "ooo3-seen", xp: "ooo3-xp", badges: "ooo3-badges", counts: "ooo3-counts"
  };
  const HEART = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  const COLORS = ["#8b5cff", "#3de8ff", "#ff4fa3", "#ffcf4a", "#3dffa2"];

  // ---------- rewards ----------
  // Rank label for one run's score (daily and archive), and for rounds survived (endless).
  const RANKS = [
    { min: 0, name: "Rookie" }, { min: 400, name: "Sharp-eyed" }, { min: 900, name: "Pattern hunter" },
    { min: 1500, name: "Code breaker" }, { min: 2100, name: "Mastermind" }, { min: 2700, name: "Odd legend" }
  ];
  const ENDLESS_RANKS = [
    { min: 0, name: "Warming up" }, { min: 3, name: "In the zone" }, { min: 6, name: "Relentless" },
    { min: 10, name: "Iron will" }, { min: 15, name: "Endless legend" }
  ];
  // Player level from lifetime points (XP). Level L starts at 250 * L * (L - 1) XP.
  const LEVEL_TITLES = ["Newcomer", "Spotter", "Observer", "Sleuth", "Detective", "Inspector", "Profiler", "Analyst", "Oracle", "Grandmaster"];
  const won = (r) => r && (r.status === "perfect" || r.status === "won");
  const BADGES = [
    { id: "first", name: "First run", desc: "Finish a daily run", icon: "flag", test: (c) => c.stats.played >= 1 },
    { id: "untouchable", name: "Untouchable", desc: "Finish a run without losing a heart", icon: "heart", test: (c) => c.full && c.run.hearts === HEARTS },
    { id: "flawless", name: "Flawless", desc: "Spot all five on the first try", icon: "gem", test: (c) => c.full && c.res.every((r) => r.status === "perfect") },
    { id: "solo", name: "No help needed", desc: "Finish a run with no hints or reveals", icon: "eye", test: (c) => c.full && c.res.every((r) => r.status !== "revealed" && !r.hintPen) },
    { id: "mind", name: "Mind reader", desc: "Name all five rules in one run", icon: "bulb", test: (c) => c.full && c.res.every((r) => r.ruleHit) },
    { id: "lightning", name: "Lightning", desc: "Spot an odd one in under 3 seconds", icon: "bolt", test: (c) => c.res.some((r) => won(r) && r.secs < 3) },
    { id: "brutal", name: "Brutal beaten", desc: "Solve a Brutal round without a hint", icon: "flame", test: (c) => c.res.some((r) => r.tier === 5 && won(r) && !r.hintPen) },
    { id: "master", name: "Mastermind", desc: "Score 2,100 in one run", icon: "crown", test: (c) => c.five && c.run.score >= 2100 },
    { id: "legend", name: "Odd legend", desc: "Score 2,700 in one run", icon: "trophy", test: (c) => c.five && c.run.score >= 2700 },
    { id: "streak3", name: "On a roll", desc: "Play 3 days in a row", icon: "flame", test: (c) => c.stats.max >= 3 },
    { id: "streak7", name: "Week warrior", desc: "Play 7 days in a row", icon: "flame", test: (c) => c.stats.max >= 7 },
    { id: "streak30", name: "Devoted", desc: "Play 30 days in a row", icon: "flame", test: (c) => c.stats.max >= 30 },
    { id: "endless10", name: "Marathoner", desc: "Survive 10 rounds in Endless", icon: "infinity", test: (c) => c.survived >= 10 },
    { id: "endless20", name: "Unstoppable", desc: "Survive 20 rounds in Endless", icon: "infinity", test: (c) => c.survived >= 20 },
    { id: "rules25", name: "Rule master", desc: "Name 25 rules in total", icon: "check", test: (c) => (c.counts.rules || 0) >= 25 },
    { id: "archive5", name: "Time traveller", desc: "Finish 5 archive runs", icon: "calendar", test: (c) => (c.counts.archive || 0) >= 5 }
  ];

  // ---------- icons (line icons, drawn with currentColor) ----------
  const ICONS = {
    infinity: '<path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.6-2.8 2.6"/><path d="M12 17h.01"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5A5.6 5.6 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
    flame: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 5.5 12 3c-2.2 1.9-3.1 3.9-2 6 .5 1 1 1.6 1 3a2.5 2.5 0 0 1-5 0c-.6.7-1 1.8-1 3a7 7 0 0 0 7 7Z"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0Z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    flag: '<path d="M4 22V4M4 4h13l-2.5 4.5L17 13H4"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9Z"/><path d="M2 9h20M12 21 8.5 9 12 3l3.5 6L12 21"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5.5 5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
    crown: '<path d="m2 18 2-11 5 5 3-7 3 7 5-5 2 11Z"/><path d="M4 21h16"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.2 13.8-1.7 7.7L12 19l5.5 2.5-1.7-7.7"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
  };
  const iconSvg = (name) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  const iconEl = (name) => { const s = document.createElement("span"); s.innerHTML = iconSvg(name); return s.firstChild; };
  document.querySelectorAll("i[data-i]").forEach((el) => { el.outerHTML = iconSvg(el.dataset.i); });
  // Small coloured squares for a run's results (the share text still uses the emoji squares).
  const SQ = { "🟩": "perfect", "🟨": "won", "⬜": "revealed", "🟥": "lost", "⬛": "none" };
  function squares(grid) {
    const w = document.createElement("span"); w.className = "squares";
    Array.from(grid).forEach((ch) => { if (SQ[ch]) { const s = document.createElement("i"); s.className = "sq " + SQ[ch]; w.appendChild(s); } });
    return w;
  }

  // ---------- helpers ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const fmt = (n) => Number(n).toLocaleString();
  function todayNumber() {
    const n = new Date();
    return Math.max(1, Math.floor((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - LAUNCH) / 864e5) + 1);
  }
  const dateOf = (num) => new Date(LAUNCH + (num - 1) * 864e5).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
  function toast(msg, ms = 1900) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), ms);
  }
  // Animates a number. Starting a new count (or setting el._count = null) cancels the old one,
  // so a late animation frame can never overwrite the final value.
  function countUp(el, from, to, ms = 700) {
    const id = el._count = {};
    if (from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      if (el._count !== id) return;
      const k = Math.min(1, (t - t0) / ms);
      el.textContent = fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // <dialog> needs Safari 15.4+. Older browsers get a plain shown/hidden box instead.
  function openDialog(d) {
    if (typeof d.showModal === "function") d.showModal();
    else { d.setAttribute("open", ""); d.classList.add("fallback"); }
  }
  document.querySelectorAll("dialog form[method=dialog]").forEach((f) => f.addEventListener("submit", (e) => {
    const d = f.closest("dialog");
    if (typeof d.showModal !== "function") { e.preventDefault(); d.removeAttribute("open"); }
  }));

  // ---------- emoji ----------
  const nameOf = (t) => (puzzle && puzzle.names && puzzle.names[t]) || EMOJI_NAMES[t] || EMOJI_NAMES[t.replace(/️/g, "")] || "";
  const label = (t) => (ENGINE.isEmoji(t) ? `${t} ${nameOf(t)}` : t);
  // Can this device draw the emoji? Draw it twice on a canvas, once in red and once in blue.
  // A real colour emoji ignores the text colour, so both drawings match; a missing one draws
  // nothing, or a box that takes the text colour. If the check itself is blocked (even a basic
  // smiley fails), trust the device and show the emoji.
  const glyphOk = (() => {
    const cache = new Map(); let ctx = null, works = null;
    function pixels(t, colour) {
      ctx.clearRect(0, 0, 48, 48);
      ctx.fillStyle = colour; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = '32px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif';
      ctx.fillText(t, 24, 26);
      return ctx.getImageData(0, 0, 48, 48).data;
    }
    function draw(t) {
      const a = pixels(t, "#f00"), b = pixels(t, "#00f");
      let ink = 0, diff = 0;
      for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 100) { ink++; diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 2] - b[i + 2]); }
      return ink > 20 && diff / ink < 40;
    }
    return (t) => {
      if (cache.has(t)) return cache.get(t);
      let ok = true;
      try {
        if (!ctx) ctx = Object.assign(document.createElement("canvas"), { width: 48, height: 48 }).getContext("2d", { willReadFrequently: true });
        if (works === null) works = draw("😀");
        ok = !works || draw(t);
      } catch { ok = true; }
      cache.set(t, ok); return ok;
    };
  })();

  // ---------- sound & haptics ----------
  const sfx = (() => {
    let ctx = null;
    const on = () => store.get(K.sound, true);
    function ac() {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    function tone(f, dur, { type = "triangle", vol = 0.07, at = 0, to = 0 } = {}) {
      if (!on()) return; const c = ac(); if (!c) return;
      const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
    }
    const seq = (fs, dur, gap, opt) => fs.forEach((f, i) => tone(f, dur, { ...opt, at: i * gap }));
    return {
      start: () => seq([440, 660], 0.13, 0.1),
      good: () => seq([660, 880, 1320], 0.14, 0.07),
      bad: () => tone(220, 0.26, { type: "sawtooth", vol: 0.045, to: 100 }),
      tick: () => tone(1250, 0.04, { type: "square", vol: 0.02 }),
      bonus: () => seq([784, 988, 1175, 1568], 0.12, 0.06),
      miss: () => seq([440, 330], 0.14, 0.1, { type: "sine" }),
      win: () => seq([523, 659, 784, 1047], 0.22, 0.12),
      lose: () => seq([392, 330, 262], 0.24, 0.15, { type: "sine" }),
      badge: () => seq([660, 990, 1320, 1760], 0.16, 0.08)
    };
  })();
  // ---------- analytics (GoatCounter: no cookies, no personal data) ----------
  // Pageviews are counted automatically; track("name") records an event, e.g. "daily-finish".
  const track = (() => {
    const on = !!GOATCOUNTER && /^https?:/.test(location.protocol);
    const queue = [];
    const send = (name) => { try { window.goatcounter.count({ path: name, title: name, event: true }); } catch {} };
    if (on) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://gc.zgo.at/count.js";
      s.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
      s.onload = () => queue.splice(0).forEach(send);
      document.head.appendChild(s);
    }
    return (name) => { if (!on) return; if (window.goatcounter && window.goatcounter.count) send(name); else queue.push(name); };
  })();
  // Once per day per browser: is this a new player or someone coming back?
  (() => {
    const t = todayNumber(), v = store.get(K.visits, { last: 0, days: 0 });
    if (v.last === t) return;
    track(!v.last ? "player-new" : v.last === t - 1 ? "player-back-next-day" : "player-back-later");
    v.days++; v.last = t; store.set(K.visits, v);
    if ([2, 3, 5, 7, 14, 30].includes(v.days)) track(`player-active-days-${v.days}`);
  })();

  const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch {} };

  // ---------- puzzles ----------
  const GAME = ENGINE.setup(PUZZLES);

  // ---------- state ----------
  // mode: "daily" (counts for stats, saved), "archive" (a past daily run), "unlimited" (endless, random)
  let run, puzzle, items, odd, tileEls = [], builtFor = "", shown = 0, justLost = false, justGained = false, lastTickSec = 0;

  const newRun = (num, mode) => ({
    v: RUN_VERSION, num, mode, round: 0, hearts: HEARTS, score: 0, results: [], rounds: [],
    phase: "intro", picks: [], endAt: 0, bonus: null, hint: false
  });
  const endless = () => run.mode === "unlimited";
  const tierOf = (r) => (endless() ? ENDLESS_TIERS[r] || 5 : r + 1);
  const limitOf = (r) => (endless() ? Math.max(12, LIMITS[tierOf(r) - 1] - Math.floor(r / 2)) : LIMITS[r]);
  const lastRound = () => !endless() && run.round >= ROUNDS - 1;
  const survivedOf = (r) => r.results.filter((x) => x && x.status !== "lost").length;

  // Endless: a random puzzle from the tier, preferring ones this player hasn't seen
  // and avoiding the families and kinds of the last few rounds.
  function endlessPick(tier) {
    const seen = new Set(store.get(K.seen, [])), used = new Set(run.rounds.map((x) => x.id));
    const recent = run.rounds.slice(-4).map((x) => GAME.byId.get(x.id)).filter(Boolean);
    const fams = new Set(recent.map((p) => p.fam)), lastKind = recent.length ? recent[recent.length - 1].kind : "";
    const tests = [
      (p) => !used.has(p.id) && !seen.has(p.id) && !fams.has(p.fam) && (p.kind === "word" || p.kind !== lastKind),
      (p) => !used.has(p.id) && !fams.has(p.fam),
      (p) => !used.has(p.id),
      () => true
    ];
    for (const ok of tests) {
      const c = GAME.pool[tier].filter(ok);
      if (c.length) return c[Math.floor(Math.random() * c.length)];
    }
  }
  function setupRound() {
    let cur = run.rounds[run.round];
    if (!cur || !GAME.byId.has(cur.id)) {
      const p = endless() ? endlessPick(tierOf(run.round)) : GAME.byId.get(GAME.dailyIds(run.num)[run.round]);
      const seed = endless() ? Math.floor(Math.random() * 4294967296) : ENGINE.hash(`${run.num}:${run.round}`);
      cur = run.rounds[run.round] = ENGINE.makeRound(p, seed);
    }
    puzzle = GAME.byId.get(cur.id); items = cur.items; odd = cur.odd;
  }
  function markSeen(id) {
    const seen = store.get(K.seen, []);
    if (!seen.includes(id)) { seen.push(id); store.set(K.seen, seen.slice(-300)); }
  }
  function save() { if (run.mode === "daily") store.set(K.run, run); }
  function bump(key, by = 1) { const c = store.get(K.counts, {}); c[key] = (c[key] || 0) + by; store.set(K.counts, c); }

  // A daily run saved by the previous version stored puzzles by list position, which no longer
  // match. Keep its score and results, and carry on from the next unplayed round.
  function loadSaved(num) {
    const s = store.get(K.run, null);
    if (!s || s.num !== num) return null;
    if (s.v === RUN_VERSION) return s;
    s.v = RUN_VERSION; s.rounds = []; delete s.ids;
    if (s.phase === "play") s.phase = "intro";
    else if (s.phase === "resolved") {
      if (s.hearts <= 0 || s.round >= ROUNDS - 1) s.phase = "done";
      else { s.round++; s.phase = "intro"; }
    }
    return s;
  }

  function start(num, mode) {
    const saved = mode === "daily" ? loadSaved(num) : null;
    run = saved || newRun(num, mode);
    shown = run.score; builtFor = "";
    if (run.phase !== "done") setupRound();
    if (run.phase === "intro" && !home) beginRound(); else render();
  }
  function beginRound() {
    run.phase = "play"; run.picks = []; run.bonus = null; run.hint = false;
    run.endAt = Date.now() + limitOf(run.round) * 1000;
    lastTickSec = 0; markSeen(puzzle.id);
    if (run.round === 0) track(`${endless() ? "endless" : run.mode}-start`);
    sfx.start(); save(); render();
  }

  // ---------- actions ----------
  function pick(text) {
    if (run.phase !== "play" || run.picks.includes(text)) return;
    run.picks.push(text);
    if (text === odd) return win();
    run.hearts--; justLost = true; sfx.bad(); buzz([60, 40, 60]);
    if (run.hearts <= 0) return lose("hearts");
    save(); render();
  }
  function win() {
    const rem = Math.max(0, (run.endAt - Date.now()) / 1000);
    const wrong = run.picks.length - 1, tier = tierOf(run.round);
    const base = 100 * tier, timeB = Math.round(rem * 4), first = wrong === 0 ? 50 : 0;
    const hintPen = run.hint ? HINT_COST : 0;
    const pts = Math.max(0, base + timeB + first - hintPen);
    run.score += pts;
    run.results[run.round] = { status: wrong === 0 ? "perfect" : "won", tier, pts, base, timeB, first, hintPen, rule: puzzle.rule, odd, ruleHit: false, secs: Math.round((limitOf(run.round) - rem) * 10) / 10 };
    run.bonus = "pending"; run.phase = "resolved"; run.endAt = 0;
    sfx.good(); buzz(30);
    save(); render();
    burst(tileEls[items.indexOf(odd)], "+" + pts);
    setTimeout(() => { if (run.bonus === "pending" && matchMedia("(pointer: fine)").matches) $("#bonus-input").focus(); }, 50);
  }
  function lose(reason) {
    run.results[run.round] = { status: "lost", tier: tierOf(run.round), reason, pts: 0, rule: puzzle.rule, odd };
    track(`lost-tier-${tierOf(run.round)}-${reason}`);
    run.bonus = null; run.phase = "resolved"; run.endAt = 0;
    if (reason === "time") { sfx.bad(); buzz([60, 40, 60]); }
    save(); render();
  }
  function useHint() {
    if (run.phase !== "play" || run.hint) return;
    run.hint = true; sfx.tick(); track(`hint-tier-${tierOf(run.round)}`); save(); render();
  }
  function reveal() { // give up: see the answer and rule, no points, no heart lost
    if (run.phase !== "play") return;
    run.results[run.round] = { status: "revealed", tier: tierOf(run.round), pts: 0, rule: puzzle.rule, odd, hintPen: run.hint ? HINT_COST : 0 };
    run.bonus = null; run.phase = "resolved"; run.endAt = 0;
    sfx.miss(); track(`reveal-tier-${tierOf(run.round)}`); save(); render();
  }
  function timeout() {
    if (run.phase !== "play") return;
    run.hearts--; justLost = true;
    lose("time");
  }
  function next() {
    if (run.phase !== "resolved") return;
    if (run.bonus === "pending") run.bonus = "skip";
    if (run.hearts <= 0 || lastRound()) return finish();
    if (endless() && (run.round + 1) % BONUS_HEART_EVERY === 0 && run.hearts < HEARTS) {
      run.hearts++; justGained = true; toast(`Bonus heart for surviving ${run.round + 1} rounds`);
    }
    run.round++; setupRound(); beginRound();
  }
  function finish() {
    run.phase = "done";
    run.prevBest = bestFor();
    const mode = endless() ? "endless" : run.mode;
    track(`${mode}-finish`);
    if (run.mode === "daily") { track(`daily-rank-${rankOf(run.score, RANKS).name.toLowerCase().replace(/\s+/g, "-")}`); track(`daily-hearts-left-${run.hearts}`); }
    if (endless()) {
      const n = survivedOf(run);
      track(`endless-rounds-${n < 5 ? "0-4" : n < 10 ? "5-9" : n < 15 ? "10-14" : "15-plus"}`);
      if (run.score > run.prevBest) store.set(K.endlessBest, run.score);
      store.set(K.endlessRounds, Math.max(store.get(K.endlessRounds, 0), n));
    }
    if (run.mode === "daily") updateStats();
    if (run.mode === "archive") bump("archive");
    if (!endless()) { const h = store.get(K.history, {}); if (!h[run.num] || run.mode === "daily") h[run.num] = { score: run.score, grid: gridText() }; store.set(K.history, h); }
    // rewards: lifetime XP and badges
    run.xpBefore = store.get(K.xp, 0);
    store.set(K.xp, run.xpBefore + run.score);
    run.newBadges = awardBadges(run);
    save();
    run.hearts > 0 ? sfx.win() : sfx.lose();
    render(true);
    const el = $("#done-score"); el.textContent = "0"; countUp(el, 0, run.score, 1000);
    setTimeout(() => { el._count = null; el.textContent = fmt(run.score); }, 1100); // in case the tab was hidden and the animation paused
    const before = levelOf(run.xpBefore), after = levelOf(run.xpBefore + run.score);
    if (run.newBadges.length) setTimeout(() => sfx.badge(), 700);
    if (after.L > before.L) setTimeout(() => toast(`Level up! Level ${after.L} · ${after.title}`, 2600), 1200);
  }
  function submitBonus(e) {
    e.preventDefault();
    const input = $("#bonus-input"), g = ENGINE.norm(input.value);
    if (!g) return;
    if (ENGINE.isVague(g)) { $("#bonus-msg").textContent = "Be more specific. What exactly links them?"; return; }
    const res = run.results[run.round];
    if (ENGINE.matchesRule(g, puzzle.keys)) { run.bonus = "hit"; res.ruleHit = true; res.pts += RULE_BONUS; run.score += RULE_BONUS; bump("rules"); sfx.bonus(); buzz(30); }
    else { run.bonus = "miss"; sfx.miss(); }
    input.value = ""; input.blur(); save(); render();
  }

  // ---------- rewards ----------
  function rankOf(value, list) {
    let i = 0; while (i + 1 < list.length && value >= list[i + 1].min) i++;
    return { i, name: list[i].name, next: list[i + 1] || null };
  }
  const levelStart = (L) => 250 * L * (L - 1);
  function levelOf(xp) {
    let L = 1; while (xp >= levelStart(L + 1)) L++;
    const from = levelStart(L), to = levelStart(L + 1);
    return { L, title: LEVEL_TITLES[Math.min(L, LEVEL_TITLES.length) - 1], from, to, pct: Math.min(100, ((xp - from) / (to - from)) * 100) };
  }
  // Badges are checked after each finished run, and once on load for the ones that only need stats.
  function awardBadges(r) {
    const have = store.get(K.badges, {}), got = [];
    const res = r ? r.results.filter(Boolean) : [], five = !!r && r.mode !== "unlimited";
    const c = {
      run: r, res, five, stats: store.get(K.stats, emptyStats()), counts: store.get(K.counts, {}),
      full: five && res.length === ROUNDS && r.hearts > 0,
      survived: r && r.mode === "unlimited" ? survivedOf(r) : 0
    };
    BADGES.forEach((b) => { if (!have[b.id] && b.test(c)) { have[b.id] = todayNumber(); got.push(b.id); } });
    if (got.length) store.set(K.badges, have);
    return got;
  }
  function badgeChip(b, on) {
    const li = document.createElement("li"); li.className = "badge" + (on ? " on" : "");
    const n = document.createElement("b"); n.textContent = b.name;
    const d = document.createElement("small"); d.textContent = b.desc;
    const txt = document.createElement("span"); txt.append(n, d);
    li.append(iconEl(on ? b.icon : "lock"), txt);
    return li;
  }
  function fillXp(fillEl, from, to) {
    fillEl.style.transition = "none"; fillEl.style.width = from + "%";
    void fillEl.offsetWidth;
    fillEl.style.transition = ""; fillEl.style.width = to + "%";
  }

  // ---------- fx ----------
  function burst(tile, text) {
    if (!tile) return;
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("span"); s.className = "spark";
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
      s.style.setProperty("--x", Math.cos(a) * d + "px"); s.style.setProperty("--y", Math.sin(a) * d + "px");
      s.style.background = COLORS[i % COLORS.length]; tile.appendChild(s); setTimeout(() => s.remove(), 900);
    }
    const f = document.createElement("span"); f.className = "float"; f.textContent = text; tile.appendChild(f); setTimeout(() => f.remove(), 1000);
  }

  // ---------- render ----------
  function render(fresh = false) {
    const p = run.phase;
    document.body.classList.toggle("on-home", home);
    $("#home").hidden = !home;
    $("#puzzle-no").textContent = run.mode === "unlimited" ? "Endless mode" : run.mode === "archive" ? `Archive · run #${run.num}` : "Daily run #" + run.num;
    $("#hud").hidden = home || p === "intro";
    $("#round").hidden = home || !(p === "play" || p === "resolved");
    $("#done").hidden = home || p !== "done";
    if (home) return renderHome();
    renderHud();
    if (p === "play" || p === "resolved") renderRound();
    if (p === "done") renderDone(fresh);
  }

  // ---------- home screen ----------
  let home = true;
  function todaysRun() { const d = store.get(K.run, null); return d && d.num === todayNumber() ? d : null; }
  function renderHome() {
    const s = store.get(K.stats, emptyStats()), t = todayNumber(), d = todaysRun();
    $("#home-play-label").textContent = !d || (d.phase === "intro" && d.round === 0) ? "Play today's run" : d.phase === "done" ? "See today's results" : "Continue today's run";
    const line = $("#home-stats-line"); line.innerHTML = "";
    const stat = (icon, value, text) => {
      const el = document.createElement("span"); el.className = "stat-pill"; el.title = `${value} ${text}`;
      const b = document.createElement("b"); b.textContent = value;
      const l = document.createElement("small"); l.textContent = text;
      el.append(iconEl(icon), b, l); line.appendChild(el);
    };
    const streak = s.last >= t - 1 ? s.streak : 0;
    if (streak) stat("flame", streak, "day streak");
    if (s.best) stat("trophy", fmt(s.best), "best");
    const xp = store.get(K.xp, 0);
    if (xp) { const lv = levelOf(xp); stat("award", `Lv ${lv.L}`, lv.title); }
    renderHomeSub();
  }
  function renderHomeSub() {
    const d = todaysRun();
    $("#home-sub").textContent = d && d.phase === "done" ? `Done for today · next run in ${untilMidnight()}` : `Daily run #${todayNumber()} · 5 rounds · 3 hearts`;
  }
  function untilMidnight() {
    const n = new Date(), ms = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n, p = (x) => String(Math.floor(x)).padStart(2, "0");
    return `${p(ms / 36e5)}:${p(ms / 6e4 % 60)}:${p(ms / 1e3 % 60)}`;
  }
  function goHome() { home = true; render(); window.scrollTo(0, 0); }
  function playDaily() { home = false; start(todayNumber(), "daily"); }
  function playEndless() { home = false; start(0, "unlimited"); }

  function renderHud() {
    const h = $("#hearts"); h.innerHTML = "";
    for (let i = 0; i < HEARTS; i++) {
      const s = document.createElement("span"); s.className = "heart" + (i >= run.hearts ? " lost" : "");
      if (justLost && i === run.hearts) s.classList.add("hit");
      if (justGained && i === run.hearts - 1) s.classList.add("gain");
      s.innerHTML = HEART; h.appendChild(s);
    }
    justLost = false; justGained = false;
    const pips = $("#pips"); pips.innerHTML = "";
    if (endless()) {
      const l = document.createElement("span"); l.className = "pip-label";
      l.textContent = run.phase === "done" ? `${survivedOf(run)} survived` : `Round ${run.round + 1}`;
      pips.appendChild(l);
    } else for (let i = 0; i < ROUNDS; i++) {
      const r = run.results[i], s = document.createElement("i"); s.className = "pip";
      if (r) s.classList.add(r.status); else if (i === run.round && run.phase !== "done") s.classList.add("now");
      pips.appendChild(s);
    }
    const from = shown; shown = run.score; countUp($("#score"), from, run.score, 600);
    // personal best for this mode, shown under the score
    const best = run.phase === "done" && run.prevBest != null ? run.prevBest : bestFor();
    const hb = $("#hud-best"), isNew = run.score > best && best > 0;
    hb.textContent = isNew ? "NEW BEST!" : best > 0 ? `BEST ${fmt(best)}` : "";
    hb.classList.toggle("new", isNew);
  }
  // Daily & archive compare with your best daily score; endless has its own best.
  function bestFor() {
    return endless() ? store.get(K.endlessBest, 0) : store.get(K.stats, emptyStats()).best;
  }

  function renderRound() {
    const grid = $("#grid"), key = run.mode + ":" + run.num + ":" + run.round + ":" + items.join("|");
    grid.dataset.type = puzzle.kind;
    if (builtFor !== key) {
      builtFor = key; grid.innerHTML = ""; tileEls = [];
      items.forEach((text, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "tile"; b.style.setProperty("--i", i);
        const k = document.createElement("span"); k.className = "key"; k.textContent = i + 1;
        b.append(k);
        if (ENGINE.isEmoji(text)) {
          const name = nameOf(text);
          const g = document.createElement("span"); g.className = "glyph"; g.textContent = text; g.setAttribute("aria-hidden", "true");
          const c = document.createElement("span"); c.className = "cap"; c.textContent = name;
          if (!glyphOk(text)) b.classList.add("no-glyph");
          b.append(g, c); b.setAttribute("aria-label", `${i + 1}: ${name}`);
        } else {
          if (text.length > 10) b.classList.add("long");
          const w = document.createElement("span"); w.className = "word"; w.textContent = text;
          b.append(w);
        }
        b.addEventListener("click", () => pick(text));
        grid.appendChild(b); tileEls.push(b);
      });
    }
    const resolved = run.phase === "resolved", res = run.results[run.round];
    const gotIt = resolved && won(res);
    items.forEach((text, i) => {
      const b = tileEls[i], isOdd = text === odd, picked = run.picks.includes(text);
      b.classList.toggle("wrong", picked && !isOdd);
      b.classList.toggle("odd", resolved && isOdd && gotIt);
      b.classList.toggle("missed", resolved && isOdd && !gotIt);
      b.classList.toggle("member", resolved && !isOdd && !picked);
      b.disabled = resolved || picked;
    });

    const tier = tierOf(run.round);
    const chip = $("#tier"); chip.textContent = `Round ${run.round + 1} · ${TIERS[tier - 1]}`; chip.dataset.d = tier;
    $("#assist").hidden = resolved;
    $("#btn-hint").disabled = !!run.hint;
    $("#hint-text").hidden = !(run.hint && !resolved);
    const ht = $("#hint-text"); ht.textContent = ""; ht.append(iconEl("bulb"), puzzle.hint);
    $("#timer").classList.toggle("off", resolved); $("#timer-text").classList.toggle("off", resolved);
    $("#prompt").textContent = resolved ? "" : "Which one doesn't belong?";
    $("#resolved").hidden = !resolved;
    if (resolved) renderResolved(res, gotIt);
  }

  function renderResolved(res, gotIt) {
    const revealed = res.status === "revealed";
    $("#res-title").textContent = gotIt ? (res.status === "perfect" ? "Spotted it" : "Got it")
      : revealed ? "Answer revealed" : res.reason === "time" ? "Time's up" : run.hearts <= 0 ? "Out of hearts" : "Missed it";
    const parts = gotIt ? [`Base +${res.base}`, `Speed +${res.timeB}`].concat(res.first ? ["First try +50"] : [], res.hintPen ? [`Hint -${res.hintPen}`] : [])
      : revealed ? ["No points this round", "No heart lost"] : ["No points this round"];
    if (run.bonus === "hit") parts.push(`Rule +${RULE_BONUS}`);
    $("#res-sub").textContent = parts.join("  ·  ");

    const pending = run.bonus === "pending";
    $("#bonus-form").hidden = !pending;
    if (pending) $("#bonus-msg").textContent = "";
    const rule = $("#res-rule"); rule.hidden = pending; rule.textContent = "";
    const why = $("#res-why"); why.innerHTML = "";
    if (!pending) {
      const b1 = Object.assign(document.createElement("b"), { textContent: label(odd) });
      const b2 = Object.assign(document.createElement("b"), { textContent: puzzle.rule });
      rule.append("The odd one was ", b1, ". The rule: ", b2, ".");
      if (run.bonus === "hit") rule.append(" You named the rule.");
      else if (run.bonus === "miss") rule.append(" Not quite what you guessed.");
      if (puzzle.why) items.filter((t) => t !== odd && puzzle.why[t]).forEach((t) => {
        const li = document.createElement("li"), n = document.createElement("b"), w = document.createElement("span");
        n.textContent = ENGINE.isEmoji(t) ? nameOf(t) : t; w.textContent = puzzle.why[t];
        li.append(n, w); why.appendChild(li);
      });
    }
    why.hidden = !why.children.length;
    $("#btn-next").firstChild.textContent = run.hearts <= 0 || lastRound() ? "See results " : "Next round ";
  }

  function renderDone(fresh) {
    const surv = survivedOf(run);
    $("#done-eyebrow").textContent = endless() ? "Endless run over" : run.hearts <= 0 ? "Run over" : "Run complete";
    $("#done-score").textContent = fmt(run.score);
    // rank label
    const info = endless() ? rankOf(surv, ENDLESS_RANKS) : rankOf(run.score, RANKS);
    const chip = $("#done-rank"); chip.textContent = ""; chip.dataset.tone = String(info.i);
    chip.append(iconEl(info.next ? "award" : "crown"), info.name);
    const lead = endless() ? `${surv} round${surv === 1 ? "" : "s"} survived · ` : "";
    $("#done-rank-next").textContent = lead + (info.next
      ? `Next rank: ${info.next.name} at ${fmt(info.next.min)}${endless() ? "" : " pts"}`
      : "Top rank. Nothing left above you.");
    // personal best
    const prev = run.prevBest || 0, newBest = run.score > prev && run.score > 0, db = $("#done-best");
    db.textContent = "";
    if (newBest) db.append(iconEl("trophy"), prev > 0 ? `New personal best (previous ${fmt(prev)})` : "First score on the board");
    else db.append(`Personal best ${fmt(prev)}`);
    db.classList.toggle("new", newBest);
    // new badges from this run
    const nb = $("#done-badges"), ids = run.newBadges || [];
    nb.innerHTML = "";
    if (ids.length) {
      const h = document.createElement("p"); h.className = "nb-title"; h.textContent = ids.length === 1 ? "New badge" : `${ids.length} new badges`;
      const ul = document.createElement("ul"); ul.className = "badges";
      ids.forEach((id) => { const b = BADGES.find((x) => x.id === id); if (b) ul.appendChild(badgeChip(b, true)); });
      nb.append(h, ul);
    }
    nb.hidden = !ids.length;
    // XP and level
    const xp = store.get(K.xp, 0), lv = levelOf(xp), gained = run.xpBefore != null;
    $("#xp-level").textContent = `Level ${lv.L} · ${lv.title}`;
    $("#xp-gain").textContent = gained ? `+${fmt(run.score)} XP` : `${fmt(xp)} XP`;
    const startPct = fresh && gained ? (levelOf(run.xpBefore).L === lv.L ? levelOf(run.xpBefore).pct : 0) : lv.pct;
    fillXp($("#xp-fill"), startPct, lv.pct);
    // rounds
    const ul = $("#done-rows"); ul.innerHTML = "";
    const n = endless() ? run.results.length : ROUNDS;
    for (let i = 0; i < n; i++) {
      const r = run.results[i], li = document.createElement("li");
      const ic = document.createElement("i");
      const mid = document.createElement("span"), tt = document.createElement("span"); tt.className = "tt";
      tt.textContent = `Round ${i + 1} · ${TIERS[tierOf(i) - 1]}`;
      const pt = document.createElement("span"); pt.className = "pt";
      if (r) {
        ic.className = "sq " + SQ[statusIcon(r)];
        mid.append(tt, r.rule);
        if (r.ruleHit) { const t = document.createElement("span"); t.className = "tag"; t.append(iconEl("check"), "Rule"); mid.append(" ", t); }
        pt.textContent = won(r) ? "+" + r.pts : "0";
        if (!won(r)) li.className = "x";
      } else {
        ic.className = "sq none"; mid.append(tt, "Not reached"); pt.textContent = "-"; li.className = "x";
      }
      li.append(ic, mid, pt); ul.appendChild(li);
    }
    const unlimited = endless();
    $("#share-preview").hidden = true; // the rows above already show the result; Share copies the text
    $("#share-preview").textContent = shareText(false);
    $("#btn-share").hidden = unlimited;
    $("#btn-practice").textContent = unlimited ? "Play again" : "Endless mode";
    $("#next-wrap").hidden = run.mode !== "daily";
  }

  // ---------- stats, history & share ----------
  function emptyStats() { return { played: 0, best: 0, total: 0, streak: 0, max: 0, last: 0 }; }
  function updateStats() {
    const s = store.get(K.stats, emptyStats());
    if (s.last === run.num) return;
    s.played++; s.best = Math.max(s.best, run.score); s.total += run.score;
    s.streak = s.last === run.num - 1 ? s.streak + 1 : 1; s.max = Math.max(s.max, s.streak); s.last = run.num;
    store.set(K.stats, s);
  }
  function showStats() {
    const s = store.get(K.stats, emptyStats());
    $("#st-played").textContent = s.played;
    $("#st-best").textContent = fmt(s.best);
    $("#st-avg").textContent = s.played ? fmt(Math.round(s.total / s.played)) : "0";
    $("#st-streak").textContent = s.last >= todayNumber() - 1 ? s.streak : 0;
    $("#st-max").textContent = s.max;
    $("#st-pool").textContent = PUZZLES.length;
    const h = store.get(K.history, {}), today = h[todayNumber()];
    $("#st-today").textContent = today ? fmt(today.score) : "-";
    $("#st-ebest").textContent = fmt(store.get(K.endlessBest, 0));
    $("#st-eround").textContent = store.get(K.endlessRounds, 0);
    // level
    const xp = store.get(K.xp, 0), lv = levelOf(xp);
    $("#st-level").textContent = `Level ${lv.L} · ${lv.title}`;
    $("#st-xp").textContent = `${fmt(xp - lv.from)} / ${fmt(lv.to - lv.from)} XP`;
    $("#st-xp-fill").style.width = lv.pct + "%";
    // badges
    const have = store.get(K.badges, {}), bl = $("#st-badges"); bl.innerHTML = "";
    BADGES.forEach((b) => bl.appendChild(badgeChip(b, !!have[b.id])));
    $("#st-badge-count").textContent = `${BADGES.filter((b) => have[b.id]).length}/${BADGES.length}`;
    // recent runs
    const ul = $("#st-recent"); ul.innerHTML = "";
    const nums = Object.keys(h).map(Number).sort((a, b) => b - a).slice(0, 10);
    const top = Math.max(0, ...nums.map((n) => h[n].score));
    nums.forEach((n) => {
      const li = document.createElement("li"), l = document.createElement("span"), r = document.createElement("b");
      l.append(`#${n} · ${dateOf(n)}`, squares(h[n].grid)); r.textContent = fmt(h[n].score);
      if (h[n].score === top && top > 0) li.className = "is-best";
      li.append(l, r); ul.appendChild(li);
    });
    if (!nums.length) { const li = document.createElement("li"); li.textContent = "No runs yet. Finish today's run to start your record."; ul.appendChild(li); }
    openDialog($("#dlg-stats"));
  }
  function showArchive() {
    const ul = $("#archive-list"), h = store.get(K.history, {}), t = todayNumber();
    ul.innerHTML = "";
    for (let n = t - 1; n >= Math.max(1, t - ARCHIVE_DAYS); n--) {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = "arch";
      const l = document.createElement("span"); l.textContent = `#${n} · ${dateOf(n)}`;
      const r = document.createElement("span"); r.className = h[n] ? "done-tag" : "play-tag";
      if (h[n]) r.append(squares(h[n].grid), fmt(h[n].score)); else r.textContent = "Play";
      b.append(l, r);
      b.addEventListener("click", () => { $("#dlg-archive").close ? $("#dlg-archive").close() : $("#dlg-archive").removeAttribute("open"); home = false; start(n, "archive"); });
      li.appendChild(b); ul.appendChild(li);
    }
    $("#archive-empty").hidden = t > 1;
    openDialog($("#dlg-archive"));
  }
  function statusIcon(r) {
    return !r ? "⬛" : r.status === "perfect" ? "🟩" : r.status === "won" ? "🟨" : r.status === "revealed" ? "⬜" : "🟥";
  }
  function gridText() {
    return Array.from({ length: ROUNDS }, (_, i) => statusIcon(run.results[i])).join("");
  }
  function shareText(withLink = true) {
    const rules = run.results.filter((r) => r && r.ruleHit).length;
    let t = `Odd One Out #${run.num}${run.mode === "archive" ? " (archive)" : ""}\n${gridText()}\n${fmt(run.score)} pts · ${run.hearts}/${HEARTS} hearts · ${rules}/${ROUNDS} rules\n${rankOf(run.score, RANKS).name}`;
    if (withLink && /^https?:/.test(location.href)) t += `\n${location.href.split("#")[0]}`;
    return t;
  }
  async function share() {
    track("share");
    const text = shareText(true);
    try {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text); toast("Copied to clipboard!");
    } catch { toast("Couldn't copy. Select the text above."); }
  }
  function renderSoundBtn() {
    const on = store.get(K.sound, true);
    $("#btn-sound").setAttribute("aria-label", on ? "Mute sounds" : "Unmute sounds");
    $("#snd-on").style.display = on ? "" : "none"; $("#snd-off").style.display = on ? "none" : "";
  }

  // ---------- clock ----------
  function tick() {
    if (run.phase === "play") {
      const rem = (run.endAt - Date.now()) / 1000;
      if (rem <= 0) { timeout(); return; }
      $("#timer-bar").style.transform = `scaleX(${Math.min(1, rem / limitOf(run.round))})`;
      $("#timer-text").textContent = rem.toFixed(1);
      const low = rem <= 5, sec = Math.ceil(rem);
      $("#timer").classList.toggle("low", low); $("#timer-text").classList.toggle("low", low);
      if (low && sec !== lastTickSec) { lastTickSec = sec; sfx.tick(); }
    } else if (run.phase === "resolved") {
      $("#timer-text").textContent = "--";
    }
    if (home) renderHomeSub();
    if (run.phase === "done" && run.mode === "daily") {
      $("#countdown").textContent = untilMidnight();
      // A new day started while the results were open: go to the start screen for the new run.
      if (run.num !== todayNumber()) { home = true; start(todayNumber(), "daily"); }
    }
  }

  // ---------- wire up ----------
  $("#home-play").addEventListener("click", playDaily);
  $("#home-endless").addEventListener("click", playEndless);
  $("#home-archive").addEventListener("click", showArchive);
  $("#home-stats").addEventListener("click", showStats);
  $("#home-help").addEventListener("click", () => openDialog($("#dlg-help")));
  $("#brand").addEventListener("click", goHome);
  $("#brand").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); goHome(); } });
  $("#btn-next").addEventListener("click", next);
  $("#bonus-form").addEventListener("submit", submitBonus);
  $("#bonus-skip").addEventListener("click", () => { run.bonus = "skip"; save(); render(); });
  $("#btn-share").addEventListener("click", share);
  $("#btn-hint").addEventListener("click", useHint);
  $("#btn-reveal").addEventListener("click", reveal);
  $("#btn-practice").addEventListener("click", () => { home = false; start(0, "unlimited"); });
  $("#btn-home").addEventListener("click", goHome);
  $("#btn-help").addEventListener("click", () => openDialog($("#dlg-help")));
  $("#btn-stats").addEventListener("click", showStats);
  $("#btn-archive").addEventListener("click", showArchive);
  $("#btn-sound").addEventListener("click", () => { store.set(K.sound, !store.get(K.sound, true)); renderSoundBtn(); sfx.tick(); });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea") || document.querySelector("dialog[open]") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest("button, [role=button]") && (e.key === "Enter" || e.key === " ")) return; // native click handles it
    if (home) { if (e.key === "Enter") playDaily(); return; }
    if (e.key === "Enter") {
      if (run.phase === "resolved") next();
    } else if (run.phase === "play" && e.key.toLowerCase() === "h") {
      useHint();
    } else if (run.phase === "play" && /^[1-5]$/.test(e.key)) {
      const t = items[Number(e.key) - 1]; if (t) pick(t);
    }
  });

  // First visit after this update: lifetime XP starts from your daily scores so far.
  if (store.get(K.xp, null) == null) store.set(K.xp, store.get(K.stats, emptyStats()).total);
  awardBadges(null); // streak and count badges earned before badges existed

  renderSoundBtn();
  start(todayNumber(), "daily");
  tick(); setInterval(tick, 100);
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});

  // Test hook: only present when a test page sets window.__OOO_TEST__ before loading the game.
  if (window.__OOO_TEST__) Object.assign(window.__OOO_TEST__, {
    run: () => run, puzzle: () => puzzle, odd: () => odd, game: GAME, glyphOk, todayNumber, levelOf, BADGES,
    force(id) { const p = GAME.byId.get(id); run.rounds[run.round] = ENGINE.makeRound(p, 1); setupRound(); builtFor = ""; render(); }
  });
})();
