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

## Build a ship

Combat freezes every two waves. Choose one of three cards. Pick the same card again to raise its level, or combine two different cards to unlock an evolution. A new run starts with a clean ship.

![Downbeat completes Laser Choir, alongside Recharge and the legendary Supernova](docs/evolutions.png)

- **Common** and **Rare** upgrades form nine pairs. Six work on every ship, and each ship has one exclusive pair. The Evolutions guide tracks both halves. Green text on a card previews an evolution you can complete now.
- Try **Satellites + Downbeat** for Laser Choir. Your drones fire piercing lasers on every beat. On Vector, **Starburst + Phase Shift** turns a Dash into two rings of guided shots.
- A boss arrives every fourth wave. If you have an unfinished pair, a boss clear offers its other half.
- **Legendary** upgrades stand alone. Sun Lance fires a piercing beam, Time Warp slows the enemy fleet and Supernova makes every eighth kill explode. After two boss clears without a legendary offer, the next boss offers one if any remain.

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
| H or V | Open the hangar or visualizer from the title screen |

## Music and maps

Play over a classic visualizer or a winding rainbow track. Streak Mix builds through four tracks as your streak grows. Choose a single track or adjust the pace from the soundtrack menu.

Open **Visualizer** from the title screen for music and lights without combat. Its scene selection is independent of the game map. Use **Load track** to play a local audio file in your browser.

## Build and test

Use Node.js 22 and npm.

~~~sh
npm ci --ignore-scripts
npm run check
~~~

Open `dist/index.html` directly in a browser. The standalone file contains the scripts, styles, music, map previews, fonts and licenses. It works offline.

- `src/combat.js` and `src/fleet.js` handle waves, weapons and abilities.
- `src/upgrades.js` deals cards. `src/evolutions.js` defines the recipes and special effects, and `src/draft.js` renders the cards and guide.
- `src/audio.js` manages Web Audio playback, analysis and transitions.
- `src/studio.js` controls scene selection. The renderers include Canvas and WebGL effects.
- `tests/upgrades.test.cjs` checks draft rules, combat effects, combinations and replay resets using a seeded simulation.

## Deployment

[GitHub Actions](.github/workflows/pages.yml) checks pull requests targeting `main`. Pushes to `main` build and deploy `dist/` to GitHub Pages. To redeploy, run the workflow manually on `main`. On a fork, select **GitHub Actions** under **Settings → Pages**.

## Credits and license

The [MIT license](LICENSE) covers the original game code and build script. The [asset notice](NOTICE.md) covers the music, artwork, logo and screenshots. Orbitron and Oxanium are included under the SIL Open Font License 1.1.
