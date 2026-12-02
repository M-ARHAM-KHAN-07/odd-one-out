# Odd One Out

Four segments, each with its own daily run of 5 rounds: **Pictures** (emoji, good for kids), **Words** (categories and general knowledge), **Numbers** (patterns) and **Wordplay** (hidden words and double meanings). A run only ever contains its own kind of puzzle. Each round shows 5 items: four share a hidden rule, one doesn't. Tap the odd one before the clock runs out. Rounds get harder (Warm-up, Easy-ish, Tricky, Devious, Brutal) and harder rounds give you more time (20s, 25s, 30s, 35s, 40s).

- 3 hearts per run. A wrong tap or a timeout costs one.
- Score = base (100 x round) + speed bonus + 50 for a first-try spot + 150 if you name the rule.
- Rule guesses forgive one typo (e.g. "palindorm" counts as "palindrome").
- Stuck? **Hint** (H key) shows a clue for -50 pts. **Reveal answer** shows the odd one and the rule: 0 pts but no heart lost (⬜ in the share grid).
- After each round you see the rule, and for wordplay puzzles what each item hides (e.g. "Scatter → cat").
- Emoji tiles have a caption underneath, so they always make sense (and still work on phones that can't draw an emoji).
- Reloading mid-round doesn't pause the clock.

Modes:
- **Daily runs**: one per segment, 5 rounds each, one per difficulty tier. Same puzzles for everyone on the same day. Any finished segment keeps your streak going.
- **Archive** (calendar icon): replay any segment from the last 60 days. Doesn't affect your streak.
- **Endless**: pick a segment and keep going until you run out of hearts. Two Warm-up rounds, then three each of Easy-ish, Tricky and Devious, then Brutal from round 12. Win a heart back every 5 rounds. Prefers puzzles you haven't seen.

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
- `puzzles.js`: puzzle format, the segment list, and the caption for every emoji
- `puzzles-pictures.js`, `puzzles-words.js`, `puzzles-numbers.js`, `puzzles-wordplay.js`: the puzzles, one file per segment, tiers 1-5 inside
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

Add puzzles with `addPuzzles("segment", tier, [...])` in that segment's file. Tier 1 is something a child knows; tier 5 is hard but fair (an "aha" you can find by looking closely, not obscure facts). Pictures, Words and Numbers use the plain meaning of things; double meanings and letter tricks go in Wordplay. Everything must suit all ages: no alcohol, gambling, violence or adult themes (the checker flags common words).

Make every board fair: whichever 4 items and odd one get picked, there must be exactly one sensible answer. The usual trap is an item that is "the only animal" or "the only body part" while the other four form an obvious group. If the items are mixed types, use a fixed set of 4. Number rounds are checked automatically (odd/even, digit count, ends in 0 or 5, squares, primes).

Emoji must be from Emoji 12.0 (2019) or older, and need a caption in `EMOJI_NAMES` in `puzzles.js`. Newer emoji don't show on Windows 10 or older phones.

The daily schedule uses each tier's whole pool before repeating a puzzle, and never puts two puzzles of one family in a run (e.g. two "hide a ..." puzzles). Each segment has its own schedule. Adding or removing puzzles reshuffles future days (and past days in the archive). That's fine, but a run already in progress keeps its puzzles.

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

## Supporter (premium) and ads
All paid features hang off one switch, `isSupporter()` in `app.js`:
- No ads, streak freeze (one a week, up to 2), puzzle packs (`puzzles-packs.js`, segments marked `pack: true` in `puzzles.js`), full archive (free players get the last 14 days), detailed stats and themes.
- Payments aren't connected yet, so the Supporter screen says "coming soon". To preview everything on your own device, open the site with `#supporter-preview` at the end of the address (`#supporter-off` to undo). Set `SUPPORTER_PREVIEW = false` when payments go live.
- Going live (once you have a domain and a small server): use a checkout provider (e.g. Lemon Squeezy, Paddle or Gumroad). After payment, the provider tells your server, the server gives the player a licence key, and the game checks the key with your server and calls `setSupporter(true, "purchase")`. Don't do the check only in the browser, since anyone could fake it.

Ads use Google AdSense and only appear on the results screen, never during a round, and never for Supporters:
1. Buy a domain and point it at the site (GitHub Pages supports custom domains).
2. Apply at adsense.google.com with that domain. When approved, create a display ad unit.
3. Put your publisher ID (`ca-pub-...`) and the ad unit's slot ID in `ADSENSE` at the top of `app.js`.
4. Add an `ads.txt` file at the root of the site with the line AdSense gives you.
5. In AdSense, open Blocking controls > Sensitive categories and block anything you don't want (e.g. dating, gambling, alcohol). Block individual ads in the Ad review center.
