# Momo's Light — a tiny lighthouse tale

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/201371KKP/makefun-point-and-click-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/201371KKP/makefun-point-and-click-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure game, entered in the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## Run it

```sh
python3 -m http.server --directory game 8000
# then open http://localhost:8000 in a desktop browser
```

A complete, original point-and-click adventure game, built for the make.fun
"Make the best point and click game" bounty. It runs offline in a desktop
browser from its own static files: open `game/index.html`, no network needed.

## The game

Momo the cat keeps the lighthouse. Tonight the great lamp is dark, a storm is
coming, and a ship is waiting offshore. Talk to Captain Gull, gather lamp oil
and the copper lantern, borrow a flame from the brazier, and light the great
lamp before the ship reaches the rocks.

- A painted dusk scene: sky, sea, ship, lighthouse, deck — all drawn in code
- One character who walks where you click, and an NPC gull who remembers
  whether you have met him
- Three obvious hotspots (gull, oil can, brazier) plus the lantern hook and
  the great lamp itself
- A dialogue line for everything you do, and an inventory strip with two
  objects: the oil can and the copper lantern
- Puzzles solved from the story, not by combining everything with
  everything: oil first, then a flame, then the lamp
- Keyboard and mouse: click to walk and use, Space advances a line,
  R restarts after the ending
- Synthesised sounds (Web Audio, no files): clicks, pickups, the lantern
  catching, the lamp lighting

## Play

Serve the `game/` folder with any static server and open `index.html`, or
open it directly in a desktop browser. Screenshot scenes are staged with
`?shot=start|play|puzzle|end`, which plays the real rules forward from a
fresh world, so every screenshot is a real render of the game.

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`, copied from the kit unchanged)
- `game/index.html` — the page
- `game/src/config.js` — sizes, colours, hotspots, dialogue lines
- `game/src/world.js` — state, Momo's walk, and every puzzle action
- `game/src/render.js` — the painted scene, the cat, the gull, the UI band
- `game/src/input.js` — mouse hover/clicks and keyboard
- `game/src/audio.js` — synthesised sound effects
- `game/src/main.js` — the game loop and wiring
- `game/src/shots.js` — screenshot staging through the real rules
- `screenshots/` — 4 real renders (1280×720 PNG): title, play, puzzle, ending

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
