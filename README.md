# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Dansam97/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Dansam97/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two pictures hang side by side under the festival lanterns. They look the
same. They are not. **Twin Lanterns** is a hand-drawn spot-the-difference
hunt through three original, procedurally painted scenes — a lantern night
market, a harbour at dusk, and a glasshouse garden — with 7, 8 and then 10
differences hiding in the detail: a cat that wandered off a rooftop, a
lighthouse lamp gone dark, a butterfly that changed its colours.

Built for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## How to play

- Study **Picture A** and **Picture B** side by side.
- Click a difference in **either** picture — a gold ring and tick mark it
  in both, with a sparkle burst and a rising score floater.
- The big counter at the top always shows how many differences are **left**.
- Wrong clicks cost **5 seconds** and reset your combo; quick finds in a
  row build a combo worth bonus points.
- **Hint** rings the area of one hidden difference (never the exact spot),
  three per scene, for −50 points.
- Beat the timer in all three scenes to light the full lantern festival.
  Clearing a scene banks a time bonus; best scene scores are remembered.

Keyboard: `1`–`3` choose scene, `Enter` start/confirm, `H` hint, `P` pause,
`M` mute, `R` restart, `?` help. Sound is a soft WebAudio synth — chimes,
misses and a gentle plucked arpeggio — with no audio files.

## Run it

The game is plain static files in `game/` with no build step and no network
requests. Serve it locally:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in check (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/index.html` + `game/style.css` — page shell around the 1280×720 canvas.
- `game/js/main.js` — game state, input, timer, scoring, render loop.
- `game/js/scenes.js` — the three scenes and their difference tables; each
  scene is drawn twice from the same code, once with its changes applied.
- `game/js/drawing.js` — shared procedural painting primitives (lanterns,
  cats, boats, plants…) with a seeded generator for stable detail.
- `game/js/markers.js` — found rings, hint rings, miss ripples, sparkles.
- `game/js/hud.js` — counter, timer bar, buttons and overlay screens.
- `game/js/audio.js` — WebAudio synth chimes and ambient arpeggio.
- `main.ts` — hand-in program; `vendor/makefun-game.ts` is the kit library.

## License

MIT — see [LICENSE](LICENSE).

---

Built with [make.fun](https://make.fun) — join with referral code `p62m1pd8`:
https://make.fun/?ref=p62m1pd8
