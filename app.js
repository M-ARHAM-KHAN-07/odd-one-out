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
  const FREE_ARCHIVE_DAYS = 14;                                // Supporters get every day since launch
  // Google AdSense. Fill these in once your AdSense account is approved (it needs your own domain):
  // client is your publisher ID ("ca-pub-..."), slot is the ID of a display ad unit.
  // Ads only show on the results screen, never during a round, and never to Supporters.
  const ADSENSE = { client: "", slot: "" };
  // Until payments are set up, the owner can preview Supporter features by opening the site with
  // #supporter-preview (and #supporter-off to go back). Set this to false when payments go live.
  const SUPPORTER_PREVIEW = true;
  const THEMES = [
    { id: "midnight", name: "Midnight", c: ["#8b5cff", "#3de8ff"] }, { id: "ocean", name: "Ocean", c: ["#2f7bff", "#3dffd8"] },
    { id: "sunset", name: "Sunset", c: ["#ff6a3d", "#ffcf4a"] }, { id: "forest", name: "Forest", c: ["#2fbf71", "#b8ff5c"] },
    { id: "rose", name: "Rose", c: ["#ff4f9a", "#ffb3d9"] }
  ];
  const RUN_VERSION = 4;
  const SEG_IDS = SEGMENTS.map((s) => s.id);
  const CORE = SEGMENTS.filter((s) => !s.pack).map((s) => s.id);   // the free segments
  const isPack = (id) => !CORE.includes(id);
  const segName = (id) => (SEGMENTS.find((s) => s.id === id) || { name: "Mixed" }).name;
  const K = {
    run: (seg) => "ooo4-run-" + seg,            // today's daily run for one segment
    history: "ooo4-history",                    // { day: { segment: { score, grid } } }
    bests: "ooo4-best",                         // { segment: best daily score }
    stats: "ooo2-stats", sound: "ooo2-sound", visits: "ooo2-visits",
    endlessBest: "ooo2-endless-best", endlessRounds: "ooo2-endless-round",
    seen: "ooo3-seen", xp: "ooo3-xp", badges: "ooo3-badges", counts: "ooo3-counts",
    supporter: "ooo4-supporter",                // { since, source } when the player is a Supporter
    theme: "ooo4-theme", detail: "ooo4-detail"  // chosen theme; per-segment accuracy and speed
  };
  // Before segments, each day had one mixed run. Keep those scores as a "classic" segment.
  (() => {
    const old = (() => { try { return JSON.parse(localStorage.getItem("ooo2-history")); } catch { return null; } })();
    if (!old || localStorage.getItem(K.history)) return;
    const h = {};
    for (const n in old) h[n] = { classic: old[n] };
    try { localStorage.setItem(K.history, JSON.stringify(h)); } catch {}
  })();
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
    { id: "allround", name: "All-rounder", desc: "Finish all four segments in one day", icon: "star", test: (c) => c.allToday },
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
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    pictures: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    words: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
    numbers: '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
    wordplay: '<path d="M4 6h4l8 12h4M4 18h4l2.5-3.75M13.5 9.75 16 6h4"/><path d="m18 4 2 2-2 2M18 16l2 2-2 2"/>'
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

  // ---------- Supporter ----------
  // One switch for every paid feature. When payments go live, the server confirms a purchase
  // and calls setSupporter(true, "purchase"); nothing else in the game needs to change.
  const isSupporter = () => !!store.get(K.supporter, null);
  function setSupporter(on, source) {
    if (on) store.set(K.supporter, { since: new Date().toISOString(), source });
    else { try { localStorage.removeItem(K.supporter); } catch {} }
    applyTheme();
  }
  const canPlay = (seg) => !isPack(seg) || isSupporter();
  function applyTheme() {
    const t = isSupporter() ? store.get(K.theme, "midnight") : "midnight";
    if (t === "midnight") document.documentElement.removeAttribute("data-theme"); else document.documentElement.dataset.theme = t;
  }
  if (SUPPORTER_PREVIEW && location.hash === "#supporter-preview") setSupporter(true, "preview");
  if (SUPPORTER_PREVIEW && location.hash === "#supporter-off") setSupporter(false);
  applyTheme();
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
  function closeDialog(d) { if (typeof d.close === "function") { if (d.open) d.close(); } else d.removeAttribute("open"); }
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
  const GAME = ENGINE.setup(PUZZLES, SEG_IDS, EMOJI_TRAITS);

  // ---------- state ----------
  // mode: "daily" (counts for stats, saved), "archive" (a past daily run), "unlimited" (endless, random)
  let run, puzzle, items, odd, tileEls = [], builtFor = "", scrolledFor = "", shown = 0, justLost = false, justGained = false, lastTickSec = 0;

  const newRun = (num, mode, seg) => ({
    v: RUN_VERSION, num, mode, seg, round: 0, hearts: HEARTS, score: 0, results: [], rounds: [],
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
      const c = GAME.pool[run.seg][tier].filter(ok);
      if (c.length) return c[Math.floor(Math.random() * c.length)];
    }
  }
  function setupRound() {
    let cur = run.rounds[run.round];
    if (!cur || !GAME.byId.has(cur.id)) {
      const p = endless() ? endlessPick(tierOf(run.round)) : GAME.byId.get(GAME.dailyIds(run.seg, run.num)[run.round]);
      const seed = endless() ? Math.floor(Math.random() * 4294967296) : ENGINE.hash(`${run.seg}:${run.num}:${run.round}`);
      cur = run.rounds[run.round] = ENGINE.makeRound(p, seed);
    }
    puzzle = GAME.byId.get(cur.id); items = cur.items; odd = cur.odd;
  }
  function markSeen(id) {
    const seen = store.get(K.seen, []);
    if (!seen.includes(id)) { seen.push(id); store.set(K.seen, seen.slice(-300)); }
  }
  function save() { if (run.mode === "daily") store.set(K.run(run.seg), run); }
  function bump(key, by = 1) { const c = store.get(K.counts, {}); c[key] = (c[key] || 0) + by; store.set(K.counts, c); }
  function loadSaved(seg, num) {
    const s = store.get(K.run(seg), null);
    return s && s.num === num && s.v === RUN_VERSION ? s : null;
  }

  function start(num, mode, seg) {
    const saved = mode === "daily" ? loadSaved(seg, num) : null;
    run = saved || newRun(num, mode, seg);
    shown = run.score; builtFor = "";
    if (run.phase !== "done") setupRound();
    if (run.phase === "intro" && !home) beginRound(); else render();
  }
  function beginRound() {
    run.phase = "play"; run.picks = []; run.bonus = null; run.hint = false;
    run.endAt = Date.now() + limitOf(run.round) * 1000;
    lastTickSec = 0; markSeen(puzzle.id);
    if (run.round === 0) track(`${endless() ? "endless" : run.mode}-start-${run.seg}`);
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
    if (run.mode === "daily") {
      updateStats();
      const b = store.get(K.bests, {}); b[run.seg] = Math.max(b[run.seg] || 0, run.score); store.set(K.bests, b);
    }
    if (run.mode === "archive") bump("archive");
    if (!endless()) {
      const h = store.get(K.history, {}), day = h[run.num] || (h[run.num] = {});
      if (!day[run.seg] || run.mode === "daily") day[run.seg] = { score: run.score, grid: gridText() };
      store.set(K.history, h);
    }
    // rewards: lifetime XP and badges
    run.xpBefore = store.get(K.xp, 0);
    store.set(K.xp, run.xpBefore + run.score);
    save(); // so badges that look at today's finished segments include this one
    run.newBadges = awardBadges(run);
    recordDetail(run);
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
      survived: r && r.mode === "unlimited" ? survivedOf(r) : 0,
      allToday: CORE.every((s) => { const d = todaysRun(s); return d && d.phase === "done"; })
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
    $("#puzzle-no").textContent = `${run.mode === "unlimited" ? "Endless" : run.mode === "archive" ? `Archive #${run.num}` : `Daily #${run.num}`} · ${segName(run.seg)}`;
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
  function todaysRun(seg) { const d = loadSaved(seg, todayNumber()); return d; }
  const nextSeg = () => SEG_IDS.filter(canPlay).find((s) => { const d = todaysRun(s); return !d || d.phase !== "done"; });
  // One card per segment: shows Play, Continue, or today's result.
  function segCard(seg, onPick, withStatus) {
    const s = SEGMENTS.find((x) => x.id === seg), d = withStatus ? todaysRun(seg) : null;
    const b = document.createElement("button"); b.type = "button"; b.className = "seg-card"; b.dataset.seg = seg;
    const top = document.createElement("span"); top.className = "seg-top";
    const nm = document.createElement("b"); nm.textContent = s.name;
    top.append(iconEl(seg), nm);
    const sub = document.createElement("small"); sub.className = "seg-sub";
    if (!canPlay(seg)) { // Supporter pack, locked
      b.classList.add("locked"); top.appendChild(iconEl("lock")); sub.textContent = "Supporter pack";
      b.append(top, sub); b.addEventListener("click", () => showSupporter());
      return b;
    }
    if (s.pack) b.classList.add("pack");
    if (d && d.phase === "done") { b.classList.add("done"); sub.append(squares(Array.from({ length: ROUNDS }, (_, i) => statusIcon(d.results[i])).join("")), fmt(d.score)); }
    else if (d && (d.round > 0 || d.phase !== "intro")) { b.classList.add("going"); sub.textContent = `Continue · round ${d.round + 1}`; }
    else sub.textContent = s.blurb;
    b.append(top, sub);
    b.addEventListener("click", () => onPick(seg));
    return b;
  }
  function renderHome() {
    const s = store.get(K.stats, emptyStats()), t = todayNumber();
    const segs = $("#home-segs"); segs.innerHTML = "";
    SEG_IDS.forEach((id) => segs.appendChild(segCard(id, playDaily, true)));
    const line = $("#home-stats-line"); line.innerHTML = "";
    const stat = (icon, value, text) => {
      const el = document.createElement("span"); el.className = "stat-pill"; el.title = `${value} ${text}`;
      const b = document.createElement("b"); b.textContent = value;
      const l = document.createElement("small"); l.textContent = text;
      el.append(iconEl(icon), b, l); line.appendChild(el);
    };
    const streak = streakNow(s, t);
    if (streak) stat("flame", streak, "day streak");
    if (s.best) stat("trophy", fmt(s.best), "best");
    const xp = store.get(K.xp, 0);
    if (xp) { const lv = levelOf(xp); stat("award", `Lv ${lv.L}`, lv.title); }
    $("#home-supporter-label").textContent = isSupporter() ? "Supporter" : "Become a Supporter";
    $("#home-supporter").classList.toggle("on", isSupporter());
    renderHomeSub();
  }
  function renderHomeSub() {
    const segs = SEG_IDS.filter(canPlay), done = segs.filter((s) => { const d = todaysRun(s); return d && d.phase === "done"; }).length;
    $("#home-sub").textContent = done === segs.length ? `All done today · new runs in ${untilMidnight()}`
      : `Daily #${todayNumber()} · ${done ? `${done} of ${segs.length} done` : "pick a segment"}`;
  }
  // Streak shown today. Supporters' streaks survive missed days while they have freezes left.
  function streakNow(s, t) {
    if (s.last >= t - 1) return s.streak;
    return isSupporter() && s.last && (s.freezes || 0) >= t - 1 - s.last ? s.streak : 0;
  }
  function refillFreezes() { // Supporters get one streak freeze a week, holding up to 2
    if (!isSupporter()) return;
    const s = store.get(K.stats, emptyStats()), wk = Math.floor(todayNumber() / 7);
    if (s.freezeWeek !== wk) { s.freezes = Math.min(2, (s.freezes || 0) + 1); s.freezeWeek = wk; store.set(K.stats, s); }
  }
  function showSupporter() {
    for (const id of ["dlg-endless", "dlg-archive", "dlg-stats"]) closeDialog($("#" + id));
    const on = isSupporter(), info = store.get(K.supporter, null);
    $("#sup-lead").textContent = on ? "Thank you for supporting the game! You have:" : "Support the game and unlock:";
    $("#sup-status").textContent = on ? (info && info.source === "preview" ? "Preview mode: everything is unlocked on this device only." : "Supporter since " + new Date(info.since).toLocaleDateString()) : "Payments aren't set up yet. Supporter is coming soon.";
    $("#sup-buy").hidden = on;
    openDialog($("#dlg-supporter"));
  }
  // Per-segment accuracy and speed, shown in Stats for Supporters (recorded for everyone).
  function recordDetail(r) {
    const all = store.get(K.detail, {});
    const d = all[r.seg] || (all[r.seg] = { runs: 0, rounds: 0, perfect: 0, won: 0, revealed: 0, lost: 0, hints: 0, rules: 0, secs: 0, timed: 0, tiers: [0, 0, 0, 0, 0], tiersWon: [0, 0, 0, 0, 0] });
    d.runs++;
    r.results.forEach((x) => {
      if (!x) return;
      d.rounds++; d[x.status] = (d[x.status] || 0) + 1;
      if (x.hintPen) d.hints++;
      if (x.ruleHit) d.rules++;
      if (won(x) && x.secs != null) { d.secs += x.secs; d.timed++; }
      const t = Math.min(5, x.tier || 1) - 1; d.tiers[t]++; if (won(x)) d.tiersWon[t]++;
    });
    store.set(K.detail, all);
  }
  function lockedCard(text) {
    const b = document.createElement("button"); b.type = "button"; b.className = "locked-card";
    b.append(iconEl("lock"), text); b.addEventListener("click", showSupporter);
    return b;
  }
  function renderDetail() {
    const box = $("#st-detail"); box.innerHTML = "";
    if (!isSupporter()) return box.appendChild(lockedCard("See your accuracy, speed and rules named for each segment"));
    const all = store.get(K.detail, {}), segs = SEG_IDS.filter((s) => all[s]);
    if (!segs.length) { box.textContent = "Finish a run to see your numbers here."; return; }
    const pct = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "-");
    const table = document.createElement("table"); table.className = "detail-table";
    table.innerHTML = "<thead><tr><th></th><th>Runs</th><th>First try</th><th>Solved</th><th>Avg time</th><th>Rules</th></tr></thead>";
    const tb = document.createElement("tbody");
    segs.forEach((s) => {
      const d = all[s], tr = document.createElement("tr");
      [segName(s), d.runs, pct(d.perfect, d.rounds), pct(d.perfect + d.won, d.rounds), d.timed ? (d.secs / d.timed).toFixed(1) + "s" : "-", d.rules].forEach((v, i) => {
        const td = document.createElement(i ? "td" : "th"); td.textContent = v; tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    table.appendChild(tb); box.appendChild(table);
    // solve rate by difficulty, all segments together
    const bars = document.createElement("div"); bars.className = "tier-bars";
    TIERS.forEach((name, i) => {
      const played = segs.reduce((a, s) => a + all[s].tiers[i], 0), got = segs.reduce((a, s) => a + all[s].tiersWon[i], 0);
      const row = document.createElement("div"); row.className = "tier-bar";
      const l = document.createElement("span"); l.textContent = name;
      const bar = document.createElement("i"); const fill = document.createElement("b"); fill.style.width = (played ? (got / played) * 100 : 0) + "%"; bar.appendChild(fill);
      const v = document.createElement("small"); v.textContent = pct(got, played);
      row.append(l, bar, v); bars.appendChild(row);
    });
    box.appendChild(bars);
  }
  function renderThemes() {
    const box = $("#st-themes"); box.innerHTML = "";
    const cur = store.get(K.theme, "midnight");
    THEMES.forEach((t) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "theme" + (isSupporter() && cur === t.id ? " on" : "");
      b.style.setProperty("--a", t.c[0]); b.style.setProperty("--b", t.c[1]);
      const dot = document.createElement("i"); const nm = document.createElement("span"); nm.textContent = t.name;
      b.append(dot, nm);
      if (!isSupporter() && t.id !== "midnight") b.appendChild(iconEl("lock"));
      b.addEventListener("click", () => {
        if (!isSupporter()) { if (t.id !== "midnight") showSupporter(); return; }
        store.set(K.theme, t.id); applyTheme(); renderThemes();
      });
      box.appendChild(b);
    });
  }
  function untilMidnight() {
    const n = new Date(), ms = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n, p = (x) => String(Math.floor(x)).padStart(2, "0");
    return `${p(ms / 36e5)}:${p(ms / 6e4 % 60)}:${p(ms / 1e3 % 60)}`;
  }
  function goHome() { home = true; render(); window.scrollTo(0, 0); }
  function playDaily(seg) { home = false; start(todayNumber(), "daily", seg); }
  function playEndless(seg) { closeDialog($("#dlg-endless")); home = false; start(0, "unlimited", seg); }
  function showEndless() {
    const box = $("#endless-segs"); box.innerHTML = "";
    SEG_IDS.forEach((id) => box.appendChild(segCard(id, playEndless, false)));
    openDialog($("#dlg-endless"));
  }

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
    return endless() ? store.get(K.endlessBest, 0) : store.get(K.bests, {})[run.seg] || 0;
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
    // When a round ends, bring the result card into view (once per round) so nobody has to scroll for it.
    if (resolved && scrolledFor !== builtFor) {
      scrolledFor = builtFor;
      requestAnimationFrame(() => { const r = $("#resolved").getBoundingClientRect(); if (r.bottom > innerHeight) $("#resolved").scrollIntoView({ behavior: "smooth", block: "nearest" }); });
    }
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
    const ns = run.mode === "daily" ? nextSeg() : null;
    $("#btn-practice").textContent = unlimited ? "Play again" : ns ? `Next: ${segName(ns)}` : "Endless mode";
    $("#next-wrap").hidden = run.mode !== "daily";
    renderAd();
  }

  // ---------- ads (Google AdSense) ----------
  let adScript = false;
  function renderAd() {
    const on = !!(ADSENSE.client && ADSENSE.slot) && !isSupporter() && /^https?:/.test(location.protocol);
    $("#ad-wrap").hidden = !on;
    if (!on) return;
    if (!adScript) {
      const s = document.createElement("script"); s.async = true; s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE.client)}`;
      document.head.appendChild(s); adScript = true;
    }
    const slot = $("#ad-slot"), ins = document.createElement("ins");
    ins.className = "adsbygoogle"; ins.style.display = "block";
    Object.assign(ins.dataset, { adClient: ADSENSE.client, adSlot: ADSENSE.slot, adFormat: "auto", fullWidthResponsive: "true" });
    slot.innerHTML = ""; slot.appendChild(ins);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
  }

  // ---------- stats, history & share ----------
  function emptyStats() { return { played: 0, best: 0, total: 0, streak: 0, max: 0, last: 0 }; }
  function updateStats() {
    // Every segment run counts as a run; the streak counts days with at least one finished run.
    const s = store.get(K.stats, emptyStats());
    s.played++; s.best = Math.max(s.best, run.score); s.total += run.score;
    if (s.last !== run.num) {
      const missed = run.num - s.last - 1;
      if (s.last === run.num - 1) s.streak++;
      else if (s.last && missed > 0 && isSupporter() && (s.freezes || 0) >= missed) { // a streak freeze covers the missed days
        s.freezes -= missed; s.streak++;
        setTimeout(() => toast(`Streak freeze used: your ${s.streak}-day streak is safe`, 2600), 1500);
      } else s.streak = 1;
      s.max = Math.max(s.max, s.streak); s.last = run.num;
    }
    store.set(K.stats, s);
  }
  function showStats() {
    const s = store.get(K.stats, emptyStats());
    $("#st-played").textContent = s.played;
    $("#st-best").textContent = fmt(s.best);
    $("#st-avg").textContent = s.played ? fmt(Math.round(s.total / s.played)) : "0";
    $("#st-streak").textContent = streakNow(s, todayNumber());
    const fz = $("#st-freeze"); fz.hidden = !isSupporter();
    fz.textContent = `Streak freezes ready: ${s.freezes || 0} of 2. You get a new one each week.`;
    renderDetail(); renderThemes();
    $("#st-max").textContent = s.max;
    $("#st-pool").textContent = PUZZLES.length;
    const h = store.get(K.history, {}), today = h[todayNumber()];
    $("#st-today").textContent = today ? fmt(SEG_IDS.reduce((sum, s) => sum + (today[s] ? today[s].score : 0), 0)) : "-";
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
    const rows = [];
    Object.keys(h).map(Number).sort((a, b) => b - a).forEach((n) => Object.keys(h[n]).forEach((s) => rows.push({ n, s, ...h[n][s] })));
    const recent = rows.slice(0, 10), top = Math.max(0, ...recent.map((x) => x.score));
    recent.forEach((x) => {
      const li = document.createElement("li"), l = document.createElement("span"), r = document.createElement("b");
      l.append(`#${x.n} · ${segName(x.s)}`, squares(x.grid)); r.textContent = fmt(x.score);
      if (x.score === top && top > 0) li.className = "is-best";
      li.append(l, r); ul.appendChild(li);
    });
    const nums = recent;
    if (!nums.length) { const li = document.createElement("li"); li.textContent = "No runs yet. Finish today's run to start your record."; ul.appendChild(li); }
    openDialog($("#dlg-stats"));
  }
  function showArchive() {
    const ul = $("#archive-list"), h = store.get(K.history, {}), t = todayNumber();
    ul.innerHTML = "";
    // One row per past day, with a button for each segment (its score if already played).
    // Free players get the last FREE_ARCHIVE_DAYS days; Supporters get every day since launch.
    const oldest = isSupporter() ? 1 : Math.max(1, t - FREE_ARCHIVE_DAYS);
    for (let n = t - 1; n >= oldest; n--) {
      const li = document.createElement("li"); li.className = "arch-day";
      const l = document.createElement("span"); l.className = "arch-date"; l.textContent = `#${n} · ${dateOf(n)}`;
      const row = document.createElement("span"); row.className = "arch-segs";
      SEG_IDS.filter(canPlay).forEach((s) => {
        const b = document.createElement("button"), got = h[n] && h[n][s];
        b.type = "button"; b.className = "arch-seg" + (got ? " done" : ""); b.title = segName(s);
        b.append(iconEl(s), got ? fmt(got.score) : "Play");
        b.addEventListener("click", () => { closeDialog($("#dlg-archive")); home = false; start(n, "archive", s); });
        row.appendChild(b);
      });
      li.append(l, row); ul.appendChild(li);
    }
    if (oldest > 1) { const li = document.createElement("li"); li.appendChild(lockedCard(`${oldest - 1} older day${oldest === 2 ? "" : "s"}: full archive for Supporters`)); ul.appendChild(li); }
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
    let t = `Odd One Out #${run.num} · ${segName(run.seg)}${run.mode === "archive" ? " (archive)" : ""}\n${gridText()}\n${fmt(run.score)} pts · ${run.hearts}/${HEARTS} hearts · ${rules}/${ROUNDS} rules\n${rankOf(run.score, RANKS).name}`;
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
      if (run.num !== todayNumber()) { home = true; start(todayNumber(), "daily", run.seg); }
    }
  }

  // ---------- wire up ----------
  $("#home-endless").addEventListener("click", showEndless);
  $("#home-supporter").addEventListener("click", showSupporter);
  $("#ad-remove").addEventListener("click", showSupporter);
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
  $("#btn-practice").addEventListener("click", () => {
    if (endless()) { home = false; start(0, "unlimited", run.seg); return; }
    const ns = run.mode === "daily" ? nextSeg() : null;
    if (ns) playDaily(ns); else showEndless();
  });
  $("#btn-home").addEventListener("click", goHome);
  $("#btn-help").addEventListener("click", () => openDialog($("#dlg-help")));
  $("#btn-stats").addEventListener("click", showStats);
  $("#btn-archive").addEventListener("click", showArchive);
  $("#btn-sound").addEventListener("click", () => { store.set(K.sound, !store.get(K.sound, true)); renderSoundBtn(); sfx.tick(); });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea") || document.querySelector("dialog[open]") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest("button, [role=button]") && (e.key === "Enter" || e.key === " ")) return; // native click handles it
    if (home) { if (e.key === "Enter") playDaily(nextSeg() || SEG_IDS[0]); return; }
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
  refillFreezes();

  renderSoundBtn();
  start(todayNumber(), "daily", nextSeg() || SEG_IDS[0]);
  tick(); setInterval(tick, 100);
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});

  // Test hook: only present when a test page sets window.__OOO_TEST__ before loading the game.
  if (window.__OOO_TEST__) Object.assign(window.__OOO_TEST__, {
    run: () => run, puzzle: () => puzzle, odd: () => odd, game: GAME, glyphOk, todayNumber, levelOf, BADGES, SEG_IDS, CORE,
    setSupporter: (on) => { setSupporter(on, "test"); refillFreezes(); render(); }, isSupporter, ADSENSE,
    force(id) { const p = GAME.byId.get(id); run.rounds[run.round] = ENGINE.makeRound(p, 1); setupRound(); builtFor = ""; render(); }
  });
})();
