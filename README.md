# Pulse Drive

**[Play in your browser](https://baby-grand-amusements.github.io/pulse-drive/)** · [Download for offline play](https://github.com/dills122/pulse-drive/releases/latest/download/pulse-drive.html) · [Deployment status](https://github.com/dills122/pulse-drive/actions/workflows/pages.yml)

Pick a ship, try to keep a kill streak alive and build an arsenal two waves at a time. The beat drives enemy reinforcements, your special moves and the lights behind the arena.

[![Vector dodging enemies above the rainbow track](docs/gameplay.png)](https://baby-grand-amusements.github.io/pulse-drive/)

## First flight

Move with **WASD**. Your ship fires automatically, so you can turn in place or strafe past a target while keeping your fire on it. Tap **Space** on the beat for a bigger Pulse blast. Hit **Shift** for your ship’s special move.

Press **Q** to cycle through the three aim modes. You can also choose a mode in **How to play** or **Pause**. The game remembers your pointer and touch preferences separately.

| Mode | How to aim |
| --- | --- |
| Mouse | Point anywhere to fire in that direction. No click needed. |
| Trackpad | Glide to aim. After 0.85 seconds of rest your ship resumes automatic targeting. |
| Auto aim | Your ship tracks nearby enemies. Hold left-click to aim manually. |

For keyboard-only play, use **WASD** to fly and **IJKL** or the arrow keys to fire in eight directions. Release the aim keys to resume automatic targeting.

| Ship | Weapon | Special move | Beat bonus |
| --- | --- | --- | --- |
| Vector | Auto cannon | Dash through enemies and bullets | Half the cooldown |
| Nova | Piercing rail | Chain Arc lightning between targets | Three extra jumps |
| Bastion | Scatter cannon | Guard, reflect shots and ram enemies | Longer Guard |

### Phones and tablets

In **How to play** or **Pause**, set **Move stick** to **Left** or **Right**. The game remembers your choice. Press or drag the cyan stick to steer, then lift your thumb to stop. You can also start a drag anywhere on that half of the screen.

- **Twin sticks** shows a pink aim stick opposite the cyan movement stick in landscape. Press the ring to fire in that direction or drag anywhere on that side to aim. In portrait, the pink guide fades after a few seconds and you can still drag to aim. Lift your aiming thumb for automatic targeting.
- **One thumb** lets you steer from either side with automatic aim and fire.

The special move and Pulse buttons sit opposite the movement stick so you can keep steering while you tap. Rotate at any time to switch layouts. Your run continues and the sticks reset to neutral. Lift and touch again to steer.

The title music starts automatically when the browser allows it. If you see **Tap for music**, tap the background or choose a menu option to start listening. The speaker button toggles sound and the game remembers mute. If the browser interrupts playback, touch the arena or choose **Tap for sound** to restart audio.

### Controller

On a standard gamepad, move with the left stick and aim with the right. Use **LB** for Pulse, **RB** for your special and **Start** to pause. Highlight an upgrade with the **D-pad** and press **A** to install it.

## Power-ups

The first two drops in wave one introduce these pickups in random order. Collect both to combine them. You can still aim your main weapon while they fire.

- **Cyclone** spins two opposing streams of pink shots through a full turn on each beat for five seconds. Reduced motion keeps the ship facing your aim.
- **Halo** fires a ring of 20 mint shots immediately, then pulses on the beat for six seconds. Each ring covers the gaps in the previous one.

Watch the timers on the HUD. Each level of Tractor Beam adds two seconds to both pickups.

## Bosses

Every fourth wave brings a boss. The order repeats after wave 16, with more health as you progress. Each fight changes at half health. Watch the four beat lights below the health bar. A lock counts down for two beats before a laser, charge or impact hits.

[![Choose Helix, Vesper, Ramjet or Eclipse for a practice fight](docs/bosses.png)](https://baby-grand-amusements.github.io/pulse-drive/)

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
| Mouse or trackpad | Point to aim and fire |
| IJKL or arrow keys | Aim in eight directions |
| Q | Cycle through Mouse, Trackpad and Auto aim |
| Hold left-click | Override Auto aim |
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

`npm run test:browser` opens the built file offline in Chromium with desktop, phone and tablet viewports. It checks saved controls, trackpad handoff, simultaneous touches, rotation, the canvas, fonts, abilities, pause and resume, Evolutions guide, Vesper practice, main menu and Visualizer. Uncaught errors and external requests outside the scoreboard service fail the test. Look in `test-results/` for a screenshot of a failed run. Rebuild with `npm run check` after changing source files.

Open `dist/index.html` directly in a browser. The standalone file contains the scripts, styles, music, map previews, fonts and licenses. It works offline. Only the public scoreboard needs a connection.

- `src/controls.js` combines mouse, keyboard, touch and gamepad input.
- `src/combat.js`, `src/fleet.js` and `src/powerups.js` handle waves, weapons, abilities and timed pickups.
- `src/bosses.js` handles attack timing and collision geometry. `src/boss-art.js` draws the ships and warnings. `src/boss-room.js` handles practice and the boss HUD.
- `src/upgrades.js` deals cards. `src/evolutions.js` defines the recipes and special effects, and `src/draft.js` renders the cards and guide.
- `src/audio.js` manages Web Audio playback, analysis and transitions.
- `src/studio.js` controls scene selection. The renderers include Canvas and WebGL effects.
- The scoreboard is [Scorecade](https://www.npmjs.com/package/scorecade). `src/ui.js` sets it up and `src/scores.css` gives it the game's colors. The build puts it into the standalone file.
- The seeded simulations in `tests/` check boss timing, phase changes, rewards, draft rules, combat effects, combinations and replay resets.

## Deployment

[GitHub Actions](.github/workflows/pages.yml) checks pull requests targeting `main`. Pushes to `main` deploy `dist/` to GitHub Pages after the simulation and browser tests pass. On a browser failure, the workflow saves screenshots in the `browser-failures` artifact for seven days. To redeploy, run the workflow manually on `main`. On a fork, select **GitHub Actions** under **Settings → Pages**.

## Credits and license

The [MIT license](LICENSE) covers the original game code and build script. The [asset notice](NOTICE.md) covers the music, artwork, logo and screenshots. Orbitron and Oxanium are included under the SIL Open Font License 1.1. The scoreboard library, Scorecade, uses the MIT license.
