(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);

  // ---------- config ----------
  const ROUNDS = 5, HEARTS = 3, RULE_BONUS = 150;
  const LIMITS = [25, 22, 20, 18, 15];                         // seconds per round
  const TIERS = ["Warm-up", "Easy-ish", "Tricky", "Devious", "Brutal"];
  const LAUNCH = Date.UTC(2026, 10, 26);                       // daily run #1 (public launch day)
  // GoatCounter site code, e.g. "oddoneout" for https://oddoneout.goatcounter.com. Empty = no analytics.
  const GOATCOUNTER = "";
  const ARCHIVE_DAYS = 60;
  const HEART = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  const COLORS = ["#8b5cff", "#3de8ff", "#ff4fa3", "#ffcf4a", "#3dffa2"];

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
    check: '<path d="M20 6 9 17l-5-5"/>'
  };
  const iconSvg = (name) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  const iconEl = (name) => { const s = document.createElement("span"); s.className = "ico-wrap"; s.innerHTML = iconSvg(name); return s.firstChild; };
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
  function todayNumber() {
    const n = new Date();
    return Math.max(1, Math.floor((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - LAUNCH) / 864e5) + 1);
  }
  const dateOf = (num) => new Date(LAUNCH + (num - 1) * 864e5).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
  function rng(seed) { // mulberry32
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function shuffled(arr, seed) {
    const r = rng(seed), a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s'*+^-]/g, " ").replace(/\s+/g, " ").trim();
  const VAGUE = new Set("a an the they them are is of and or to in it its all each every thing things stuff item items word words one ones some same like type kind sort can be have has with that this these those".split(" "));
  function isVague(g) { const w = g.split(" ").filter(Boolean); return g.length < 2 || w.every((x) => VAGUE.has(x)); }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); // swapped letters
    }
    return d[a.length][b.length];
  }
  // A key matches at the start of a word; single-word keys of 5+ letters also forgive one typo.
  function matchesRule(g, keys) {
    const words = g.split(" ");
    return keys.some((k) => {
      k = norm(k); if (!k) return false;
      const esc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp("(^|\\s)" + esc).test(g)) return true;
      if (k.length < 5 || k.includes(" ")) return false;
      return words.some((w) => w.length >= k.length - 1 &&
        [k.length - 1, k.length, k.length + 1].some((n) => lev(w.slice(0, n), k) <= 1));
    });
  }
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800);
  }
  function countUp(el, from, to, ms = 700) {
    if (from === to) { el.textContent = to.toLocaleString(); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- sound & haptics ----------
  const sfx = (() => {
    let ctx = null;
    const on = () => store.get("ooo2-sound", true);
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
      lose: () => seq([392, 330, 262], 0.24, 0.15, { type: "sine" })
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
    const t = todayNumber(), v = store.get("ooo2-visits", { last: 0, days: 0 });
    if (v.last === t) return;
    track(!v.last ? "player-new" : v.last === t - 1 ? "player-back-next-day" : "player-back-later");
    v.days++; v.last = t; store.set("ooo2-visits", v);
    if ([2, 3, 5, 7, 14, 30].includes(v.days)) track(`player-active-days-${v.days}`);
  })();

  const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch {} };

  // ---------- puzzle pools (one per difficulty tier) ----------
  PUZZLES.forEach((p, i) => { p.id = i; });
  const POOL = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  PUZZLES.forEach((p) => POOL[p.d || 2].push(p));
  for (const t in POOL) POOL[t] = shuffled(POOL[t], 777 + Number(t));

  // ---------- state ----------
  // mode: "daily" (counts for stats, saved), "archive" (a past daily run), "unlimited" (random, prefers unseen puzzles)
  let run, puzzle, items, tileEls = [], builtFor = "", shown = 0, justLost = false, lastTickSec = 0;

  const newRun = (num, mode) => ({
    num, mode, seed: mode === "unlimited" ? 1 + Math.floor(Math.random() * 1e9) : num,
    round: 0, hearts: HEARTS, score: 0, results: [], ids: [],
    phase: "intro", picks: [], endAt: 0, bonus: null, hint: false
  });
  // Daily/archive: 5 rounds, one per tier. Endless (unlimited): keeps going until out of hearts,
  // climbing a tier every 2 rounds and losing a second of clock each round (down to 10s).
  const endless = () => run.mode === "unlimited";
  const tierOf = (r) => (endless() ? Math.min(5, 1 + Math.floor(r / 2)) : r + 1);
  const limitOf = (r) => (endless() ? Math.max(10, 25 - r) : LIMITS[r]);
  const lastRound = () => !endless() && run.round >= ROUNDS - 1;
  const HINT_COST = 50;
  function chooseId(r) {
    const pool = POOL[tierOf(r)];
    if (!endless()) return pool[(run.num - 1) % pool.length].id;
    const seen = new Set(store.get("ooo2-seenp", [])), used = new Set(run.ids);
    const fresh = pool.filter((p) => !seen.has(p.id) && !used.has(p.id));
    const notUsed = pool.filter((p) => !used.has(p.id));
    const from = fresh.length ? fresh : notUsed.length ? notUsed : pool;
    return from[Math.floor(Math.random() * from.length)].id;
  }
  function setupRound() {
    run.ids = run.ids || [];
    if (run.ids[run.round] == null || !PUZZLES[run.ids[run.round]]) run.ids[run.round] = chooseId(run.round);
    puzzle = PUZZLES[run.ids[run.round]];
    items = shuffled([...puzzle.set, puzzle.odd], run.seed * 31 + run.round * 977);
  }
  function markSeen(id) {
    const seen = store.get("ooo2-seenp", []);
    if (!seen.includes(id)) { seen.push(id); store.set("ooo2-seenp", seen.slice(-400)); }
  }
  function save() { if (run.mode === "daily") store.set("ooo2-run", run); }

  function start(num, mode) {
    const saved = mode === "daily" ? store.get("ooo2-run", null) : null;
    run = saved && saved.num === num ? saved : newRun(num, mode);
    run.mode = run.mode || "daily";
    shown = run.score; builtFor = "";
    setupRound();
    if (mode !== "daily" && run.phase === "intro") beginRound(); else render();
  }
  function beginRound() {
    run.phase = "play"; run.picks = []; run.bonus = null; run.hint = false;
    run.endAt = Date.now() + limitOf(run.round) * 1000;
    lastTickSec = 0; markSeen(puzzle.id);
    sfx.start(); save(); render();
  }

  // ---------- actions ----------
  function pick(text) {
    if (run.phase !== "play" || run.picks.includes(text)) return;
    run.picks.push(text);
    if (text === puzzle.odd) return win();
    run.hearts--; justLost = true; sfx.bad(); buzz([60, 40, 60]);
    if (run.hearts <= 0) return lose("hearts");
    save(); render();
  }
  function win() {
    const rem = Math.max(0, (run.endAt - Date.now()) / 1000);
    const wrong = run.picks.length - 1;
    const base = 100 * tierOf(run.round), timeB = Math.round(rem * 4), first = wrong === 0 ? 50 : 0;
    const hintPen = run.hint ? HINT_COST : 0;
    const pts = Math.max(0, base + timeB + first - hintPen);
    run.score += pts;
    run.results[run.round] = { status: wrong === 0 ? "perfect" : "won", pts, base, timeB, first, hintPen, rule: puzzle.rule, odd: puzzle.odd, ruleHit: false };
    run.bonus = "pending"; run.phase = "resolved"; run.endAt = 0;
    sfx.good(); buzz(30);
    save(); render();
    burst(tileEls[items.indexOf(puzzle.odd)], "+" + pts);
    setTimeout(() => { if (run.bonus === "pending" && matchMedia("(pointer: fine)").matches) $("#bonus-input").focus(); }, 50);
  }
  function lose(reason) {
    run.results[run.round] = { status: "lost", reason, pts: 0, rule: puzzle.rule, odd: puzzle.odd };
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
    run.results[run.round] = { status: "revealed", pts: 0, rule: puzzle.rule, odd: puzzle.odd };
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
    run.round++; setupRound(); beginRound();
  }
  function finish() {
    run.phase = "done";
    run.prevBest = bestFor();
    const mode = endless() ? "endless" : run.mode;
    track(`${mode}-finish`);
    if (run.mode === "daily") { track(`daily-rank-${rankFor(run.score).toLowerCase().replace(/\s+/g, "-")}`); track(`daily-hearts-left-${run.hearts}`); }
    if (endless()) { const n = run.results.length; track(`endless-rounds-${n < 5 ? "1-4" : n < 10 ? "5-9" : n < 15 ? "10-14" : "15-plus"}`); }
    if (endless()) {
      if (run.score > run.prevBest) store.set("ooo2-endless-best", run.score);
      store.set("ooo2-endless-round", Math.max(store.get("ooo2-endless-round", 0), run.results.length));
    }
    save();
    if (run.mode === "daily") updateStats();
    if (run.mode !== "unlimited") { const h = store.get("ooo2-history", {}); if (!h[run.num] || run.mode === "daily") h[run.num] = { score: run.score, grid: gridText() }; store.set("ooo2-history", h); }
    run.hearts > 0 ? sfx.win() : sfx.lose();
    render();
    const el = $("#done-score"); el.textContent = "0"; countUp(el, 0, run.score, 1000);
    setTimeout(() => { el.textContent = run.score.toLocaleString(); }, 1100); // in case the tab was hidden and animation paused
  }
  function submitBonus(e) {
    e.preventDefault();
    const input = $("#bonus-input"), g = norm(input.value);
    if (!g) return;
    if (isVague(g)) { $("#bonus-msg").textContent = "Be more specific. What exactly links them?"; return; }
    const res = run.results[run.round];
    if (matchesRule(g, puzzle.keys)) { run.bonus = "hit"; res.ruleHit = true; res.pts += RULE_BONUS; run.score += RULE_BONUS; sfx.bonus(); buzz(30); }
    else { run.bonus = "miss"; sfx.miss(); }
    input.value = ""; input.blur(); save(); render();
  }

  // ---------- fx ----------
  function burst(tile, label) {
    if (!tile) return;
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("span"); s.className = "spark";
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
      s.style.setProperty("--x", Math.cos(a) * d + "px"); s.style.setProperty("--y", Math.sin(a) * d + "px");
      s.style.background = COLORS[i % COLORS.length]; tile.appendChild(s); setTimeout(() => s.remove(), 900);
    }
    const f = document.createElement("span"); f.className = "float"; f.textContent = label; tile.appendChild(f); setTimeout(() => f.remove(), 1000);
  }

  // ---------- render ----------
  function render() {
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
    if (p === "done") renderDone();
  }

  // ---------- home screen ----------
  let home = true;
  function todaysRun() { const d = store.get("ooo2-run", null); return d && d.num === todayNumber() ? d : null; }
  function renderHome() {
    const s = store.get("ooo2-stats", emptyStats()), t = todayNumber(), d = todaysRun();
    $("#home-play-label").textContent = !d || d.phase === "intro" ? "Play today's run" : d.phase === "done" ? "See today's results" : "Continue today's run";
    const line = $("#home-stats-line"); line.innerHTML = "";
    const stat = (icon, value, label) => {
      const s = document.createElement("span"); s.className = "stat-pill"; s.title = label;
      const b = document.createElement("b"); b.textContent = value;
      const l = document.createElement("small"); l.textContent = label;
      s.append(iconEl(icon), b, l); line.appendChild(s);
    };
    const streak = s.last >= t - 1 ? s.streak : 0;
    if (streak) stat("flame", streak, streak === 1 ? "day streak" : "day streak");
    if (s.best) stat("trophy", s.best.toLocaleString(), "best");
    const eb = store.get("ooo2-endless-best", 0);
    if (eb) stat("infinity", eb.toLocaleString(), "endless");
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
  function playDaily() {
    home = false; start(todayNumber(), "daily");
    if (run.phase === "intro") { track("daily-start"); beginRound(); }
  }
  function playEndless() { home = false; track("endless-start"); start(0, "unlimited"); }

  function renderHud() {
    const h = $("#hearts"); h.innerHTML = "";
    for (let i = 0; i < HEARTS; i++) {
      const s = document.createElement("span"); s.className = "heart" + (i >= run.hearts ? " lost" : "");
      if (justLost && i === run.hearts) s.classList.add("hit");
      s.innerHTML = HEART; h.appendChild(s);
    }
    justLost = false;
    const pips = $("#pips"); pips.innerHTML = "";
    if (endless()) {
      const l = document.createElement("span"); l.className = "pip-label";
      l.textContent = run.phase === "done" ? `${run.results.length} rounds` : `Round ${run.round + 1}`;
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
    hb.textContent = isNew ? "NEW BEST!" : best > 0 ? `BEST ${best.toLocaleString()}` : "";
    hb.classList.toggle("new", isNew);
  }
  // Daily & archive compare with your best daily score; endless has its own best.
  function bestFor() {
    return endless() ? store.get("ooo2-endless-best", 0) : store.get("ooo2-stats", emptyStats()).best;
  }

  function renderRound() {
    const grid = $("#grid"), key = run.mode + ":" + run.num + ":" + run.seed + ":" + run.round;
    grid.dataset.type = items.every((t) => /^\d+$/.test(t)) ? "number" : /\p{Extended_Pictographic}/u.test(items[0]) ? "emoji" : "word";
    if (builtFor !== key) {
      builtFor = key; grid.innerHTML = ""; tileEls = [];
      items.forEach((text, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "tile"; b.style.setProperty("--i", i);
        if (text.length > 10) b.classList.add("long");
        const k = document.createElement("span"); k.className = "key"; k.textContent = i + 1;
        b.append(k, document.createTextNode(text));
        b.addEventListener("click", () => pick(text));
        grid.appendChild(b); tileEls.push(b);
      });
    }
    const resolved = run.phase === "resolved", res = run.results[run.round];
    const won = resolved && res && (res.status === "perfect" || res.status === "won");
    items.forEach((text, i) => {
      const b = tileEls[i], isOdd = text === puzzle.odd, picked = run.picks.includes(text);
      b.classList.toggle("wrong", picked && !isOdd);
      b.classList.toggle("odd", resolved && isOdd && won);
      b.classList.toggle("missed", resolved && isOdd && !won);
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
    if (resolved) renderResolved(res, won);
  }

  function renderResolved(res, won) {
    const revealed = res.status === "revealed";
    $("#res-title").textContent = won ? (res.status === "perfect" ? "Spotted it" : "Got it")
      : revealed ? "Answer revealed" : res.reason === "time" ? "Time's up" : run.hearts <= 0 ? "Out of hearts" : "Missed it";
    const parts = won ? [`Base +${res.base ?? 100 * tierOf(run.round)}`, `Speed +${res.timeB}`].concat(res.first ? ["First try +50"] : [], res.hintPen ? [`Hint -${res.hintPen}`] : [])
      : revealed ? ["No points this round", "No heart lost"] : ["No points this round"];
    if (run.bonus === "hit") parts.push(`Rule +${RULE_BONUS}`);
    $("#res-sub").textContent = parts.join("  ·  ");

    const pending = run.bonus === "pending";
    $("#bonus-form").hidden = !pending;
    if (pending) $("#bonus-msg").textContent = "";
    const rule = $("#res-rule"); rule.hidden = pending; rule.textContent = "";
    if (!pending) {
      const b1 = Object.assign(document.createElement("b"), { textContent: puzzle.odd });
      const b2 = Object.assign(document.createElement("b"), { textContent: puzzle.rule });
      rule.append("The odd one was ", b1, ". The rule: ", b2, ".");
      if (run.bonus === "hit") rule.append(" You named the rule.");
      else if (run.bonus === "miss") rule.append(" Not quite what you guessed.");
    }
    $("#btn-next").firstChild.textContent = run.hearts <= 0 || lastRound() ? "See results " : "Next round ";
  }

  function rankFor(score) {
    return score < 500 ? "Rookie" : score < 1100 ? "Sharp-eyed" : score < 1800 ? "Pattern hunter" : score < 2500 ? "Mastermind" : "Odd legend";
  }
  function renderDone() {
    $("#done-eyebrow").textContent = endless() ? "Endless run over" : run.hearts <= 0 ? "Run over" : "Run complete";
    $("#done-score").textContent = run.score.toLocaleString();
    $("#done-rank").textContent = endless() ? `Survived ${run.results.length} round${run.results.length === 1 ? "" : "s"}` : rankFor(run.score);
    const prev = run.prevBest || 0, newBest = run.score > prev && run.score > 0, db = $("#done-best");
    db.textContent = "";
    if (newBest) db.append(iconEl("trophy"), prev > 0 ? `New personal best (previous ${prev.toLocaleString()})` : "First score on the board");
    else db.append(`Personal best ${prev.toLocaleString()}`);
    db.classList.toggle("new", newBest);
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
        const scored = r.status === "perfect" || r.status === "won";
        mid.append(tt, r.rule);
        if (r.ruleHit) { const t = document.createElement("span"); t.className = "tag"; t.append(iconEl("check"), "Rule"); mid.append(" ", t); }
        pt.textContent = scored ? "+" + r.pts : "0";
        if (!scored) li.className = "x";
      } else {
        ic.className = "sq none"; mid.append(tt, "Not reached"); pt.textContent = "-"; li.className = "x";
      }
      li.append(ic, mid, pt); ul.appendChild(li);
    }
    const unlimited = run.mode === "unlimited";
    $("#share-preview").hidden = true; // the rows above already show the result; Share copies the text
    $("#share-preview").textContent = shareText(false);
    $("#btn-share").hidden = unlimited;
    $("#btn-practice").textContent = unlimited ? "Play again" : "Endless mode";
    $("#next-wrap").hidden = run.mode !== "daily";
  }

  // ---------- stats, history & share ----------
  function emptyStats() { return { played: 0, best: 0, total: 0, streak: 0, max: 0, last: 0 }; }
  function updateStats() {
    const s = store.get("ooo2-stats", emptyStats());
    if (s.last === run.num) return;
    s.played++; s.best = Math.max(s.best, run.score); s.total += run.score;
    s.streak = s.last === run.num - 1 ? s.streak + 1 : 1; s.max = Math.max(s.max, s.streak); s.last = run.num;
    store.set("ooo2-stats", s);
  }
  function showStats() {
    const s = store.get("ooo2-stats", emptyStats());
    $("#st-played").textContent = s.played;
    $("#st-best").textContent = s.best.toLocaleString();
    $("#st-avg").textContent = s.played ? Math.round(s.total / s.played).toLocaleString() : "0";
    $("#st-streak").textContent = s.last >= todayNumber() - 1 ? s.streak : 0;
    $("#st-max").textContent = s.max;
    $("#st-pool").textContent = PUZZLES.length;
    const h = store.get("ooo2-history", {}), today = h[todayNumber()];
    $("#st-today").textContent = today ? today.score.toLocaleString() : "-";
    $("#st-ebest").textContent = store.get("ooo2-endless-best", 0).toLocaleString();
    $("#st-eround").textContent = store.get("ooo2-endless-round", 0);
    const ul = $("#st-recent"); ul.innerHTML = "";
    const nums = Object.keys(h).map(Number).sort((a, b) => b - a).slice(0, 10);
    const top = Math.max(0, ...nums.map((n) => h[n].score));
    nums.forEach((n) => {
      const li = document.createElement("li"), l = document.createElement("span"), r = document.createElement("b");
      l.append(`#${n} · ${dateOf(n)}`, squares(h[n].grid)); r.textContent = h[n].score.toLocaleString();
      if (h[n].score === top && top > 0) li.className = "is-best";
      li.append(l, r); ul.appendChild(li);
    });
    if (!nums.length) { const li = document.createElement("li"); li.textContent = "No runs yet. Finish today's run to start your record."; ul.appendChild(li); }
    $("#dlg-stats").showModal();
  }
  function showArchive() {
    const ul = $("#archive-list"), h = store.get("ooo2-history", {}), t = todayNumber();
    ul.innerHTML = "";
    for (let n = t - 1; n >= Math.max(1, t - ARCHIVE_DAYS); n--) {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = "arch";
      const l = document.createElement("span"); l.textContent = `#${n} · ${dateOf(n)}`;
      const r = document.createElement("span"); r.className = h[n] ? "done-tag" : "play-tag";
      if (h[n]) r.append(squares(h[n].grid), h[n].score.toLocaleString()); else r.textContent = "Play";
      b.append(l, r);
      b.addEventListener("click", () => { $("#dlg-archive").close(); home = false; track("archive-start"); start(n, "archive"); });
      li.appendChild(b); ul.appendChild(li);
    }
    $("#archive-empty").hidden = t > 1;
    $("#dlg-archive").showModal();
  }
  function statusIcon(r) {
    return !r ? "⬛" : r.status === "perfect" ? "🟩" : r.status === "won" ? "🟨" : r.status === "revealed" ? "⬜" : "🟥";
  }
  function gridText() {
    return Array.from({ length: ROUNDS }, (_, i) => statusIcon(run.results[i])).join("");
  }
  function shareText(withLink = true) {
    const rules = run.results.filter((r) => r && r.ruleHit).length;
    let t = `Odd One Out #${run.num}${run.mode === "archive" ? " (archive)" : ""}\n${gridText()}\n${run.score.toLocaleString()} pts · ${run.hearts}/${HEARTS} hearts · ${rules}/${ROUNDS} rules\n${rankFor(run.score)}`;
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
    const on = store.get("ooo2-sound", true);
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
      if (run.num !== todayNumber()) start(todayNumber(), "daily");
    }
  }

  // ---------- wire up ----------
  $("#home-play").addEventListener("click", playDaily);
  $("#home-endless").addEventListener("click", playEndless);
  $("#home-archive").addEventListener("click", showArchive);
  $("#home-stats").addEventListener("click", showStats);
  $("#home-help").addEventListener("click", () => $("#dlg-help").showModal());
  $("#brand").addEventListener("click", goHome);
  $("#brand").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); goHome(); } });
  $("#btn-next").addEventListener("click", next);
  $("#bonus-form").addEventListener("submit", submitBonus);
  $("#bonus-skip").addEventListener("click", () => { run.bonus = "skip"; save(); render(); });
  $("#btn-share").addEventListener("click", share);
  $("#btn-hint").addEventListener("click", useHint);
  $("#btn-reveal").addEventListener("click", reveal);
  $("#btn-practice").addEventListener("click", () => start(0, "unlimited"));
  $("#btn-home").addEventListener("click", goHome);
  $("#btn-help").addEventListener("click", () => $("#dlg-help").showModal());
  $("#btn-stats").addEventListener("click", showStats);
  $("#btn-archive").addEventListener("click", showArchive);
  $("#btn-sound").addEventListener("click", () => { store.set("ooo2-sound", !store.get("ooo2-sound", true)); renderSoundBtn(); sfx.tick(); });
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

  renderSoundBtn();
  start(todayNumber(), "daily");
  tick(); setInterval(tick, 100);
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
