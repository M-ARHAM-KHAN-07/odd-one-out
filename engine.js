// Game logic with no DOM: puzzle setup, seeded randomness, the daily schedule and building a round.
// Loaded by index.html before app.js, and by tests/check-puzzles.js in Node, so both use the same code.
const ENGINE = (() => {
  "use strict";

  function rng(seed) { // mulberry32: small, fast, seedable
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function hash(str) { // FNV-1a, turns "day:12" into a well-mixed seed
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function shuffle(arr, r) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function* combos(arr, k, from = 0, acc = []) {
    if (acc.length === k) { yield acc.slice(); return; }
    for (let i = from; i < arr.length; i++) { acc.push(arr[i]); yield* combos(arr, k, i + 1, acc); acc.pop(); }
  }
  const isEmoji = (t) => /\p{Extended_Pictographic}/u.test(t);
  const isNumber = (t) => /^\d+$/.test(t);
  const slug = (s) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // ---- fairness check for number rounds ----
  // Numbers have obvious surface features (odd/even, digit count, ends in 0 or 5...). If one of those
  // picks out a member of the set instead of the odd one, the round has two answers, so we skip it.
  const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const TRAITS = [
    (n) => n % 2 === 0, (n) => n % 5 === 0, (n) => n % 10 === 0,
    (n) => Number.isInteger(Math.sqrt(n)), isPrime,
    (n) => n < 10, (n) => n >= 10 && n < 100, (n) => n >= 100 && n < 1000, (n) => n >= 1000
  ];
  function misleads(members, odd) {
    const all = members.concat(odd).map(Number), o = Number(odd);
    return TRAITS.some((f) => {
      const yes = all.filter(f);
      const lone = yes.length === 1 ? yes[0] : yes.length === all.length - 1 ? all.find((n) => !f(n)) : null;
      return lone != null && lone !== o;
    });
  }
  // Same idea for animals: obvious traits (lives in water, flies, scales...) must not single out
  // an animal that isn't the odd one. Only used when every item on the board has traits.
  function traitMisleads(members, odd, traits) {
    const all = members.concat(odd);
    return [..."wfsueli"].some((k) => {
      const yes = all.filter((t) => traits[t].includes(k));
      const lone = yes.length === 1 ? yes[0] : yes.length === all.length - 1 ? all.find((t) => !traits[t].includes(k)) : null;
      return lone != null && lone !== odd;
    });
  }
  const fair = (p, members, odd) =>
    p.kind === "number" ? !misleads(members, odd) : p.traits ? !traitMisleads(members, odd, p.traits) : true;

  // Pick 4 members + 1 odd item and shuffle them. Same seed = same round for everyone.
  function makeRound(p, seed) {
    const r = rng(seed);
    for (let i = 0; i < 60; i++) {
      const members = shuffle(p.set, r).slice(0, 4), odd = p.odds[Math.floor(r() * p.odds.length)];
      if (fair(p, members, odd)) return { id: p.id, odd, items: shuffle(members.concat(odd), r) };
    }
    for (const odd of p.odds) for (const m of combos(p.set, 4)) if (fair(p, m, odd)) return { id: p.id, odd, items: shuffle(m.concat(odd), r) };
    return { id: p.id, odd: p.odds[0], items: shuffle(p.set.slice(0, 4).concat(p.odds[0]), r) };
  }

  // ---- rule guesses ----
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

  // pool[segment][tier] -> puzzles. Each segment has its own daily schedule.
  function setup(puzzles, segments, traits = {}) {
    const byId = new Map(), pool = {};
    segments.forEach((s) => { pool[s] = { 1: [], 2: [], 3: [], 4: [], 5: [] }; });
    puzzles.forEach((p) => {
      p.id = p.id || slug(p.rule);
      p.odds = [].concat(p.odd);
      const all = p.set.concat(p.odds);
      p.kind = all.every(isNumber) ? "number" : all.some(isEmoji) ? "emoji" : "word";
      if (p.kind === "emoji" && all.every((t) => t in traits)) p.traits = traits;
      p.fam = p.fam || p.rule.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).join(" ");
      byId.set(p.id, p);
      if (pool[p.seg] && pool[p.seg][p.d]) pool[p.seg][p.d].push(p);
    });

    // Daily schedule: day by day from day 1, each tier takes its least recently used puzzle
    // (so nothing repeats until that tier's whole pool has been used), ties broken by a seeded
    // shuffle, skipping any pick that would repeat a family in the same run.
    const sched = {};
    function dailyIds(seg, num) {
      const s = sched[seg] || (sched[seg] = { days: [null], last: new Map() });
      while (s.days.length <= num) {
        const d = s.days.length, r = rng(hash(`${seg}:day:${d}`)), picks = [], fams = new Set();
        for (let t = 1; t <= 5; t++) {
          const order = pool[seg][t].map((p) => [p, s.last.get(p.id) || 0, r()]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]);
          const p = order.find((q) => !fams.has(q.fam)) || order[0];
          picks.push(p.id); fams.add(p.fam); s.last.set(p.id, d);
        }
        s.days.push(picks);
      }
      return s.days[num];
    }
    return { byId, pool, dailyIds };
  }

  return { rng, hash, shuffle, combos, isEmoji, isNumber, misleads, fair, makeRound, setup, norm, isVague, matchesRule };
})();
