# Odd One Out

A daily run of 5 rounds. Each round shows 5 items: four share a hidden rule, one doesn't. Tap the odd one before the clock runs out. Rounds get harder (Warm-up, Easy-ish, Tricky, Devious, Brutal).

- 3 hearts per run. A wrong tap or a timeout costs one.
- Score = base (100 x round) + speed bonus + 50 for a first-try spot + 150 if you name the rule.
- Rule guesses forgive one typo (e.g. "palindorm" counts as "palindrome").
- Stuck? **Hint** (H key) shows a clue for -50 pts. **Reveal answer** shows the odd one and the rule: 0 pts but no heart lost (⬜ in the share grid).
- After spotting the odd one you can guess the rule or tap "Just show me the rule".
- Reloading mid-round doesn't pause the clock.

Modes:
- **Daily run**: 5 rounds, one per difficulty tier. Counts toward stats and streak.
- **Archive** (calendar icon): replay any of the last 60 daily runs. Doesn't affect your streak.
- **Endless**: keeps going until you run out of hearts. Moves up a difficulty tier every 2 rounds (Brutal from round 9) and the clock drops 1s per round, from 25s down to 10s. Saves your best score. Prefers puzzles you haven't seen yet.

Also: sound effects (speaker icon to mute), vibration on phones, keyboard play (1-5 and Enter), streak reminder on the start screen.

## Run it
Open `index.html` in a browser. No build step, no dependencies. Fonts (including the emoji font) load from Google Fonts when online and fall back to system fonts offline.

When hosted on http/https it's also installable as an app and works offline (`manifest.webmanifest`, `sw.js`). Bump `CACHE` in `sw.js` when you change files so players get the update.

## Files
- `index.html`, `style.css`, `app.js`: the game
- `puzzles.js`, `puzzles-more.js`, `puzzles-hard.js`, `puzzles-extra.js`: the puzzle vault (246 puzzles)
- `manifest.webmanifest`, `icon.svg`, `sw.js`: install/offline support

## Add puzzles
Add an entry to `puzzles-extra.js` (or any `puzzles*.js` file):

```js
{ d: 4,                                    // difficulty 1-5 (round number it appears in)
  set: ["Bread", "Plate", "Brain", "Chair"], // four items that follow the rule
  odd: "Spoon",                             // the one that doesn't
  rule: "Drop the first letter and you get a new word",
  keys: ["first letter", "drop", "remove"], // lowercase fragments; any one in a player's guess counts
  hint: "Subtract one letter." }
```

- Numbers (`"7"`) and emoji (`"🐟"`) automatically get bigger tiles.
- A key matches at the start of a word, so `"row"` matches "top row" but not "brown". Make sure the rule text itself would match one of its own keys.
- The best puzzles have a red herring: an odd one that looks like it fits (e.g. "Almond" among Pea/Dough/Chest/Hazel + "nut").
- Add new puzzles at the end of the files. Puzzle ids are their position in the list, and the "seen" tracking for unlimited mode uses them.
- Launch date (daily run #1) is `LAUNCH` at the top of `app.js`. Round timers are `LIMITS`.

Tier sizes: 1: 37 · 2: 55 · 3: 62 · 4: 60 · 5: 32. The daily run cycles each tier's pool, so tier 5 repeats first (about a month).

## Analytics
Set `GOATCOUNTER` at the top of `app.js` to your GoatCounter site code. Only active when hosted (not from a local file). No cookies, no personal data.
Events (under "Events" in the GoatCounter dashboard):
- `player-new`, `player-back-next-day`, `player-back-later`, `player-active-days-N`: retention
- `daily-start`, `daily-finish`, `daily-rank-*`, `daily-hearts-left-N`, `share`
- `endless-start`, `endless-finish`, `endless-rounds-*`, `archive-start`, `archive-finish`
- `hint-tier-N`, `reveal-tier-N`, `lost-tier-N-time|hearts`: which difficulty tiers are too hard

## Put it online (free)
Drag this folder onto https://app.netlify.com/drop, or push it to a GitHub repo and enable GitHub Pages.
