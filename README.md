[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/toirant/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/toirant/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Mossgrove — A Season in the Garden

A cozy, original gardening game built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). You inherit a small walled garden in Mossgrove and have one season of Spring — 28 days — to raise 600 coins and save it.

## How to play

Serve the `game/` folder with any static server and open `game/index.html` in a desktop browser (Chrome). No build step, no network requests, no installs.

- **Plant** — pick a seed in the Seed Store (or press 5–9), then click a plot with the trowel (1).
- **Water** — the watering can (2) is always in hand; click a bed to pour. Dry soil stalls growth, so keep the beds damp. Refill free at the pond.
- **Harvest** — pick ripe crops with the basket (3). Ripe crops say READY.
- **Sell** — click a crop in the Harvest Basket, or sell everything at the market stall. Every 7th day is market day: +25% prices.
- **Weeds & grubs** — weeds sprout overnight and slow their neighbours; grubs move in and eat crops if left alone. Clear both with the shears (4).
- **End the day** — press Space or the End Day button. Crops grow overnight if their soil stayed damp; rain waters every bed for free.

Five crops pay off on different schedules: quick Sunpetals in two days, steady Lettuce, thirsty Ember Peppers, slow Moonmelons, and the eight-day Golden Pumpkin — the season star. The calendar strip shows all 28 days, market days marked, with a three-day weather forecast.

## Files

- `game/` — the playable game (static files, canvas, Web Audio synth sounds and music, no assets downloaded)
- `game/src/` — one job per file: `config.js` (crops, season, tuning), `state.js` (game state), `garden.js` (planting, watering, growth, weeds), `economy.js` (shop, stall, goal), `weather.js` (forecast), `layout.js` (screen geometry), `input.js` (mouse and keyboard), `render.js` (all drawing), `audio.js` (synthesized sounds and music), `shots.js` (screenshot scenes), `main.js` (loop and day turns)
- `screenshots/` — real renders of the game
- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `buildDossier`

## License

MIT — see [LICENSE](LICENSE).
