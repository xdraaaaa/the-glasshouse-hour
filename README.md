# The Glasshouse Hour

A spot-the-difference hunt in five hand-painted rooms, from a morning
glasshouse to a midnight rooftop observatory. Each room is shown twice —
ORIGINAL on the left, TWIN on the right — and seven quiet changes hide in
the twin: a cat slipped away, a clock gained an hour, Saturn lost its ring.

## How to play

- Click either picture where the two disagree. Found changes get a numbered
  green ring on **both** panels, and the counter always shows how many remain.
- Quick finds build a **streak bonus** (+25 per streak step on top of 100).
- A wrong click costs **25 points and 5 seconds**.
- Three **hints** per room pulse a golden ring around one unfound change
  (−50 points each). Unused hints and a fast finish pay bonuses; rooms award
  up to three stars and unlock the next.
- Keyboard: arrows/WASD aim a mirrored crosshair, Enter/Space marks,
  H hint, P/Esc pause, M sound, F fullscreen, L room list, 1–5 pick a room.
- Mouse and touch work too, with an aiming ring mirrored to the other panel.
  Narrow screens stack the twins vertically. Progress saves in localStorage.

## How it is built

No libraries, no network, no image or audio files. Every room is painted
procedurally on canvas from the same code twice — the twin pass flips seven
small branches (a colour swapped, an object gone, a hand nudged) — and all
texture comes from a seeded generator reseeded per pass, so everything else
lands identically and the hunt is always fair. Sounds are WebAudio
oscillators created on the first user gesture.

- `game/index.html` — page shell: counter, stats, tools, twin panels
- `game/styles.css` — brass-and-botanical chrome, responsive stacking
- `game/js/paintkit.js` — shared brushes: seeded rng, leaves, clocks, cats
- `game/js/rooms.js` — the five room painters and their seven differences
- `game/js/sound.js` — gesture-guarded WebAudio chimes
- `game/js/main.js` — engine: state, input, markers, particles, overlays,
  plus `window.render_game_to_text()`, `window.advanceTime(ms)`, `?seed=`
  and `?shot=cover|hint|streak|win|platform|observatory` staged states for screenshots

Run it with any static server, e.g. `node serve.ts` then
http://localhost:8080. `main.ts` (Node 22) copies `game/` and
`screenshots/` to `/output` and writes the dossier via the vendored
make.fun library in `vendor/makefun-game.ts`.

MIT licensed — see `LICENSE`.
