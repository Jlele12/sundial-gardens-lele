# sundial-gardens-lele

A small, complete gardening game played with keyboard and mouse in a desktop
browser, built as an entry for make.fun's "Make the best gardening game"
bounty ($100 in USDC).

Tend twelve beds across the turning seasons: plant Moonpeas, Emberroots,
Duskfruit, Solarcrowns and Gloamkins, keep them watered from a four-charge
watering can you refill at the well, watch them grow from sprout to young to
budding to ripe, and sell what you harvest for half again as much while the
crop is in its home season. The calendar on the right shows every day of the
season; a crop that pays off slowly is a bet on the seasons ahead.

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Jlele12/sundial-gardens-lele/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Jlele12/sundial-gardens-lele/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

## Play

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. No build step, no network: the
game is plain static files under game/.

- Keys 1-4 pick the hand, watering can, seed pouch or shovel; the seed pouch
  cells choose which seed you sow.
- Click a bed to use the held tool, click the well to refill the can, click
  shop cells to buy seeds, press Space (or the button) to end the day.
- Watered beds grow overnight; unwatered soil dries out and stalls.

## Hand-in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`screenshots/` holds four real renders of the game (its own `?shot=` scenes,
listed in `shots.json`). `vendor/makefun-game.ts` is the kit's copy,
unchanged. Everything runs offline from its own files.

## Source layout

| file | job |
| --- | --- |
| game/index.html | page shell, canvas, module bootstrap |
| game/src/config.js | grid, clock, tools, palette, layout constants |
| game/src/crops.js | the seed catalog: costs, values, stages, seasons |
| game/src/random.js | seeded PRNG so a seed replays the same garden |
| game/src/world.js | rules: planting, water, growth, harvest, the day turn |
| game/src/render.js | beds, plants at every stage, well, carried tool |
| game/src/ui.js | calendar, purse, toolbar, seed pouch, shop, journal |
| game/src/input.js | mouse and keyboard mapped to world commands |
| game/src/audio.js | tiny synthesised chimes, no audio files |
| game/src/shots.js | the deterministic screenshot scenes |
| game/src/main.js | boot: build the world, wire input, paint every frame |

MIT licensed; see LICENSE.
