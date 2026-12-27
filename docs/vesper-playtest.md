# Vesper on phones

[Issue #3](https://github.com/dills122/pulse-drive/issues/3) asked whether portrait players need more room to dodge. The clearest problems were the contrast of the dashed laser edges on bright maps and the size of the countdown. **v1.1.2 improves the warnings and keeps the same two beats, beam widths, angles and damage.**

| v1.1.1 at 320 × 568 | v1.1.2 at 320 × 568 |
| --- | --- |
| ![Faint orange lanes crossing the bright track and a small countdown](vesper-before.png) | ![Brighter dashes over shaded lanes, a larger lock cue and a gap beside the score](vesper-after.png) |

## Practice checks

In Chromium, each ship flew against Vesper on Afterglow at 15% intensity and Prism Run at 100%. The checks used emulated touch gestures on five phone layouts and keyboard controls on desktop. Across the 36 combinations, including retries, we saw both phases, the three- and five-lane patterns and both countdown steps. WebKit also passed the practice and menu checks in both small phone orientations.

- **Countdown** — At 320 × 568 the score touched the health bar. At 568 × 320 Vesper could move behind the beat lights. The phone countdown measured 6.5–7.9 CSS pixels. It now has a dark backing and a 12-pixel minimum. The small portrait score leaves room for the health bar.
- **Laser edges** — The original dashed edges were less than one CSS pixel wide on phones. They faded into the track. A dark strip and 1.6-pixel amber dashes now mark each lane in small arenas.
- **Controls** — At 320 × 568 the two action buttons overlapped about 5–7% of sampled safe positions. With an estimated thumb footprint, the total was about 7–10%. The controls now let more of the warning show through while a boss locks on. Their sizes and positions stay the same.

For the overlap estimate, we sampled ship centers on a four-pixel grid from 35% of screen height down, excluding points inside the beam hit radius plus the ship radius. We checked the remaining points against the actual button rectangles and a 27-pixel radius around the simulated touch position. The estimate describes screen coverage. Grip, reach and comfort still need hands-on phone testing.

## Balance check

A separate seeded simulation used 15 practice runs per layout, five per ship. The pilot moved right, down, left and up in sequence, triggered skills on the beat and used Pulse near enemies. These results reproduce the original portrait and desktop counts. They do not predict human win rates.

| Viewport | Scripted clears out of 15 |
| --- | ---: |
| 320 × 568 | 10 |
| 390 × 844 | 9 |
| 430 × 932 | 11 |
| 568 × 320 | 13 |
| 932 × 430 | 11 |
| 1280 × 720 | 12 |

To repeat the visibility check, select a ship in the Hangar, choose a map, then open **Bosses → Vesper**. Drag to move and aim, then try Pulse and the ship ability. Watch **Lock 2 → Lock 1 → Dodge** before and after half health. Check the lane edges near both thumbs and under the action buttons, especially where the rainbow track crosses the fan. Rotate and repeat with the other ships.
