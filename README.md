# Odd One Out

A daily run of 5 rounds. Each round shows 5 items: four share a hidden rule, one doesn't. Tap the odd one before the clock runs out. Rounds get harder (Warm-up, Easy-ish, Tricky, Devious, Brutal) and harder rounds give you more time (20s, 25s, 30s, 35s, 40s).

- 3 hearts per run. A wrong tap or a timeout costs one.
- Score = base (100 x round) + speed bonus + 50 for a first-try spot + 150 if you name the rule.
- Rule guesses forgive one typo (e.g. "palindorm" counts as "palindrome").
- Stuck? **Hint** (H key) shows a clue for -50 pts. **Reveal answer** shows the odd one and the rule: 0 pts but no heart lost (⬜ in the share grid).
- After each round you see the rule, and for wordplay puzzles what each item hides (e.g. "Scatter → cat").
- Emoji tiles have a caption underneath, so they always make sense (and still work on phones that can't draw an emoji).
- Reloading mid-round doesn't pause the clock.

Modes:
- **Daily run**: 5 rounds, one per difficulty tier. Same puzzles for everyone on the same day. Counts toward stats and streak.
- **Archive** (calendar icon): replay any of the last 60 daily runs. Doesn't affect your streak.
- **Endless**: keeps going until you run out of hearts. Two Warm-up rounds, then three each of Easy-ish, Tricky and Devious, then Brutal from round 12. Win a heart back every 5 rounds. Prefers puzzles you haven't seen.

Rewards:
- **Rank** for each run's score: Rookie, Sharp-eyed (400), Pattern hunter (900), Code breaker (1,500), Mastermind (2,100), Odd legend (2,700). Endless ranks go by rounds survived.
- **16 badges** (Flawless, Mind reader, Lightning, Brutal beaten, streaks, Endless milestones...). See them in Stats.
- **Level** from lifetime points (XP): Newcomer, Spotter, Observer, Sleuth, Detective...

## Run it
Open `index.html` in a browser. No build step, no dependencies.

When hosted on http/https it's also installable as an app and works offline (`manifest.webmanifest`, `sw.js`). The service worker always fetches fresh files first and only uses its cache offline. Bump `CACHE` in `sw.js` when you change the file list.

## Files
- `index.html`, `style.css`, `app.js`: the game
- `engine.js`: game logic with no DOM (seeded randomness, daily schedule, building a round, rule guesses). Shared by the game and the tests.
- `puzzles.js`: puzzle format, and the caption for every emoji
- `puzzles-1.js` ... `puzzles-5.js`: the puzzles, one file per difficulty tier
- `manifest.webmanifest`, `icon.svg`, `sw.js`: install/offline support
- `tests/`: automated checks (see below)

## Puzzles
```js
{ set: ["Scatter", "Pirate", "Slowly", "Pantry", "Shape"], // 4+ items that follow the rule; each round shows 4
  odd: ["Window", "Mirror"],                               // the item that doesn't (or a list to pick from)
  rule: "Hide an animal",
  keys: ["animal", "hidden", "hide", "cat"],               // a rule guess counts if one of these starts a word in it
  hint: "Look for a smaller word inside.",
  why: { Scatter: "cat", Pirate: "rat", ... } }             // optional: shown after the round
```

What goes in which tier:
1. **Warm-up**: everyday categories (fruits, colours, farm animals). No wordplay.
2. **Easy-ish**: narrower categories, light general knowledge, maybe one decoy.
3. **Tricky**: double meanings (things with keys), compound words (cup + cake), knowledge with a twist.
4. **Devious**: wordplay (hidden words, add a letter, sounds) and trivia with decoys.
5. **Brutal**: hard but fair "aha" puzzles you can solve by looking closely, not obscure facts.

Make every board fair: whichever 4 items and odd one get picked, there must be exactly one sensible answer. The usual trap is an item that is "the only animal" or "the only body part" while the other four form an obvious group. If the items are mixed types, use a fixed set of 4. Number rounds are checked automatically (odd/even, digit count, ends in 0 or 5, squares, primes).

Emoji must be from Emoji 12.0 (2019) or older, and need a caption in `EMOJI_NAMES` in `puzzles.js`. Newer emoji don't show on Windows 10 or older phones.

The daily schedule uses each tier's whole pool before repeating a puzzle, never puts two puzzles of one family in a run (e.g. two "hide a ..." puzzles), and uses at most 2 emoji and 1 number puzzle per run. Adding or removing puzzles reshuffles future days (and past days in the archive). That's fine, but a run already in progress keeps its puzzles.

Launch date (daily run #1) is `LAUNCH` at the top of `app.js`. Round timers are `LIMITS`.

## Tests
```
node tests/check-puzzles.js      # puzzle data, fairness, emoji age and captions, 2 years of daily schedules
node tests/run-e2e.js            # plays the game in headless Chrome (needs Chrome; set CHROME=... if not found)
node tests/run-e2e.js --shots    # same, plus phone-size screenshots in tests/.shots/
```
The browser tests play a messy daily run (wrong taps, hints, reveals, rule guesses), reload, cross midnight, play a perfect archive run, 12 rounds of Endless, a 3-day streak, an old saved run from the previous version, keyboard play, and check that every emoji can be drawn on the machine running the tests.

## Analytics
Set `GOATCOUNTER` at the top of `app.js` to your GoatCounter site code. Only active when hosted (not from a local file). No cookies, no personal data.
Events (under "Events" in the GoatCounter dashboard):
- `player-new`, `player-back-next-day`, `player-back-later`, `player-active-days-N`: retention
- `daily-start`, `daily-finish`, `daily-rank-*`, `daily-hearts-left-N`, `share`
- `endless-start`, `endless-finish`, `endless-rounds-*`, `archive-start`, `archive-finish`
- `hint-tier-N`, `reveal-tier-N`, `lost-tier-N-time|hearts`: which difficulty tiers are too hard

## Put it online (free)
Drag this folder onto https://app.netlify.com/drop, or push it to a GitHub repo and enable GitHub Pages.
