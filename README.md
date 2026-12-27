# Pulse Drive

**[Play in your browser](https://dills122.github.io/pulse-drive/)** · [Download for offline play](https://github.com/dills122/pulse-drive/releases/latest/download/pulse-drive.html) · [Deployment status](https://github.com/dills122/pulse-drive/actions/workflows/pages.yml)

Pick a ship, try to keep a kill streak alive and build an arsenal two waves at a time. The beat drives enemy reinforcements, your special moves and the lights behind the arena.

[![Vector dodging enemies above the rainbow track](docs/gameplay.png)](https://dills122.github.io/pulse-drive/)

## First flight

Move with **WASD**. Your ship aims and fires automatically. Tap **Space** on the beat for a bigger Pulse blast. When things get crowded, hit **Shift** to use your ship’s special move.

| Ship | Weapon | Special move | Beat bonus |
| --- | --- | --- | --- |
| Vector | Auto cannon | Dash through enemies and bullets | Half the cooldown |
| Nova | Piercing rail | Chain Arc lightning between targets | Three extra jumps |
| Bastion | Scatter cannon | Guard, reflect shots and ram enemies | Longer Guard |

On a touchscreen, drag the left side to move and the right side to aim. Tap the buttons at the bottom for Pulse and your special move.

## Bosses

Every fourth wave brings a boss. The order repeats after wave 16, with more health as you progress. Each fight changes at half health. Watch the four beat lights below the health bar. A lock counts down for two beats before a laser, charge or impact hits.

[![Choose Helix, Vesper, Ramjet or Eclipse for a practice fight](docs/bosses.png)](https://dills122.github.io/pulse-drive/)

| First wave | Boss | How to dodge |
| --- | --- | --- |
| 4 | Helix | Weave between its spirals. The arms reverse in phase two. |
| 8 | Vesper | Move between the dashed laser lanes before they light up. |
| 12 | Ramjet | Move across the charge path, then dodge the burst at the end. |
| 16 | Eclipse | Leave the marked circles, then fly through gaps in the bullet rings. |

See the [Vesper phone playtest](docs/vesper-playtest.md) for the controls and laser visibility checks.

Choose **Bosses** on the title screen or press **R**, then select a portrait or press **1–4**. Practice uses your equipped ship with no drafted upgrades and the same starting boss health for all four fights. Practice results do not affect your high score.

## Build a ship

Combat freezes every two waves. Choose one of three cards. Pick the same card again to raise its level, or combine two different cards to unlock an evolution. A new run starts with a clean ship.

![Downbeat completes Laser Choir, alongside Recharge and the legendary Supernova](docs/evolutions.png)

- **Common** and **Rare** upgrades form nine pairs. Six work on every ship, and each ship has one exclusive pair. The Evolutions guide tracks both halves. Green text on a card previews an evolution you can complete now.
- Try **Satellites + Downbeat** for Laser Choir. Your drones fire piercing lasers on every beat. On Vector, **Starburst + Phase Shift** turns a Dash into two rings of guided shots.
- A boss arrives every fourth wave. If you have an unfinished pair, a boss clear offers its other half.
- **Legendary** upgrades stand alone. Sun Lance fires a piercing beam, Time Warp slows the enemy fleet and Supernova makes every eighth kill explode. After two boss clears without a legendary offer, the next boss offers one if any remain.

## High scores

Every run lands on a public scoreboard for today, this week and all time. It appears beside your result. Leaving a run through the main menu counts too, as it does for the high score on the title screen. Boss practice never counts.

- **A name is optional.** The game asks after your first run, never before you play. Choose **Skip** and the score stays on your device.
- **Everyone can see your name and scores**, so don't use your full name. **Change name** beside your result also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The game plays the same without a connection.** Your own best is always kept on your device. A run that started online and couldn't be posted is sent the next time you open the game, if that is within a day.

The game contacts `scores.shwimp.dev` when it shows a scoreboard, starts a run or posts a score. If you choose a name, the service stores that name, your best scores, and your runs from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

## Controls

| Key | Action |
| --- | --- |
| WASD | Move |
| Arrow keys or hold the left mouse button | Aim manually |
| Shift | Use the ship’s special move |
| Space or right-click | Pulse |
| 1, 2, 3 | Choose an upgrade |
| E | View evolutions while choosing upgrades or paused |
| Esc or P | Pause and inspect your build |
| B or [ and ] | Open the map picker or switch maps |
| M or F | Toggle mute or fullscreen |
| R | Open boss practice from the title screen |
| H or V | Open the hangar or visualizer from the title screen |

## Music and maps

Play over a classic visualizer or a winding rainbow track. Streak Mix builds through four tracks as your streak grows. Choose a single track or adjust the pace from the soundtrack menu.

Open **Visualizer** from the title screen for music and lights without combat. Its scene selection is independent of the game map. Use **Load track** to play a local audio file in your browser.

## Build and test

Use Node.js 22 and npm.

~~~sh
npm ci --ignore-scripts
npm run check
npx playwright install --only-shell chromium
npm run test:browser
~~~

`npm run check` builds the standalone file and runs the seeded simulation tests. On a fresh Linux runner, use `npx playwright install --with-deps --only-shell chromium` for the browser install step to include the system libraries.

`npm run test:browser` opens the built file offline in Chromium with desktop keyboard controls and a 320 × 568 touch viewport. It checks the canvas, fonts, abilities, pause and resume, Evolutions guide, Vesper practice, main menu and Visualizer. Uncaught errors fail the test, and so do external requests other than to the scoreboard. Look in `test-results/` for a screenshot of a failed run. Rebuild with `npm run check` after changing source files.

Open `dist/index.html` directly in a browser. The standalone file contains the scripts, styles, music, map previews, fonts and licenses. It works offline. Only the public scoreboard needs a connection.

- `src/combat.js` and `src/fleet.js` handle waves, weapons and abilities.
- `src/bosses.js` handles attack timing and collision geometry. `src/boss-art.js` draws the ships and warnings. `src/boss-room.js` handles practice and the boss HUD.
- `src/upgrades.js` deals cards. `src/evolutions.js` defines the recipes and special effects, and `src/draft.js` renders the cards and guide.
- `src/audio.js` manages Web Audio playback, analysis and transitions.
- `src/studio.js` controls scene selection. The renderers include Canvas and WebGL effects.
- `vendor/` holds a built copy of the scoreboard library, which has its own repository. To update it, run `npm run build` there and copy `dist/shwimp-scores.js`. That repository's browser tests also play this game.
- The seeded simulations in `tests/` check boss timing, phase changes, rewards, draft rules, combat effects, combinations and replay resets.

## Deployment

[GitHub Actions](.github/workflows/pages.yml) checks pull requests targeting `main`. Pushes to `main` deploy `dist/` to GitHub Pages after the simulation and browser tests pass. On a browser failure, the workflow saves screenshots in the `browser-failures` artifact for seven days. To redeploy, run the workflow manually on `main`. On a fork, select **GitHub Actions** under **Settings → Pages**.

## Credits and license

The [MIT license](LICENSE) covers the original game code and build script. The [asset notice](NOTICE.md) covers the music, artwork, logo and screenshots. Orbitron and Oxanium are included under the SIL Open Font License 1.1. The scoreboard library, shwimp-scores, uses the MIT license.
