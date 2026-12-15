# twin-harbor

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/19556523308ding-ship-it/twin-harbor/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/19556523308ding-ship-it/twin-harbor/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Harbor** — a spot-the-difference game of four hand-drawn (in code)
pictures: a harbor at dawn, a market at noon, a glasshouse, and a night
festival. Each twin picture hides 7–9 quiet changes — a moon turned around,
a cat's collar gone, a ferris-wheel cabin vanished. Click either picture to
mark a change; gold rings bloom on both twins, the counter of still-hidden
changes ticks down, and every find is named in words.

- **Four original scenes**, every object drawn with canvas code — no image
  assets, no network, plain static files under `game/`.
- **Mouse or keyboard**: click either panel, or move the magnifier with the
  arrow keys, `Tab` to switch pictures, `Enter` to mark.
- **Hints** light a lantern glow near one hidden change (−40); wrong clicks
  cost 25 and shake the frame. A clock, a score, level dots, found-pips and
  a 1–3 star grade with speed bonus keep the hunt honest.
- Synthesised chimes for finds, hints and victories; progress unlocks the
  next picture and is remembered between visits.

## Run it

```sh
node serve.ts
```

Then open the printed address in a desktop browser. To hand the game in the
way the grader does: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=r5k9102r&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
