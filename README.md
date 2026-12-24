# Tidebound Atlas — Chart the Lantern Isles

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/cunong05/tidebound-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/cunong05/tidebound-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world sailing adventure in plain canvas JavaScript. A storm has
unlit the five lanterns of the Lantern Isles. You are the chartmaker: walk the
harbor town, take Mara's brass compass, sail the dashed gold route between five
biome isles (harbor town, pine forest, coral desert, snow isle, volcanic ruin),
relight each lighthouse, defeat the Reef Warden, and finish by relighting the
Grand Lantern at home.

## Features

- A world far larger than the screen (5600×3400) with a following camera
- On foot (walk, sprint, sword) and by sailboat (board with F, wake and billowing sail)
- 7-step quest chain with tracker, distance readout and a beacon of light
- Always-on minimap plus a full sailing chart (M) with dashed route and landmarks
- Six named NPCs with dialog, five enemy kinds with simple AI, and a boss
  with ember-spit projectiles and a health bar
- Coins, chart-stars and hearts to collect; HUD with hearts, stamina and counters
- Day/night cycle, per-biome weather (petals, snow, embers, sea squalls),
  birds, clouds, rotating lighthouse beams
- Procedural WebAudio ambient melody, surf and sound effects (starts on first input)
- Progress saved in localStorage; title, how-to-play and victory screens
- No libraries, no network requests: every file lives under `game/`

## How to play

Serve the `game/` folder with any static server and open it in a desktop browser:

```sh
npx serve game        # or: python3 -m http.server -d game
```

| Key | Action |
| --- | --- |
| WASD / arrow keys | Move (on foot or under sail) |
| Shift | Sprint (drains stamina) |
| E | Talk, take the compass, relight a lantern |
| F | Board / leave the sailboat |
| Mouse click / Space | Swing your sword toward the cursor |
| M / Esc | Open / close the full sailing chart |
| Enter | Start / continue |

## Screenshots

The four renders in `screenshots/` are real frames of the game: the harbor town
with quest tracker and minimap, sailing the gold route toward the Coral
Lantern, the full chart with route and landmarks, and the night boss fight
against the Reef Warden in the Ember Ruin.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/world.js` — isles, route, landmarks, deterministic decor
- `game/src/entities.js` — NPCs, enemies, boss, pickups and their AI
- `game/src/quests.js` — the seven-step quest chain
- `game/src/render.js` — all procedural canvas art
- `game/src/ui.js` — HUD, minimap, full chart, dialog, title and victory
- `game/src/audio.js` — procedural music and sound effects
- `game/src/input.js` — keyboard and mouse
- `game/src/main.js` — game state, loop, combat, sailing, saving
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`

Entered in make.fun's "Make the best open world game" bounty:
https://make.fun/bounty/best-open-world-game-20261224-0000
