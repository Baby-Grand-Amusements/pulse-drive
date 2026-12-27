// Scenes never enter the combat simulation or share its random stream.
// The sprite sheet and saved solo maps use stable scene IDs. A rotation
// stores a negative ID, so wave changes never overwrite a pinned map.
const classic = [8, 6, 9, 5, 10, 7, 1, 4, 3, 2, 0],
  roads = [11, 12, 13];
const atlas = [-1, ...roads, ...classic];
const sequence = [...classic, ...roads];
const mapOptions = [-2, ...roads, -1, ...classic];
const effectOptions = [-1, ...classic];
const rotation = (index) => (index === -2 ? roads : classic);
const optionName = (index, effect = false) =>
  index === -2 ? 'Rainbow Run' : index === -1 ? (effect ? 'Auto' : 'Classic') : presets[index];
const stepIn = (list, from, dir) => list[(list.indexOf(from) + dir + list.length) % list.length];
let visualChoice = Number(get('visual', '3')),
  visualTimer = 0;
if (!effectOptions.includes(visualChoice)) visualChoice = 3;
preset = visualChoice === -1 ? 3 : visualChoice;
let pickingEffect = false,
  rideDraft = null;

const lookNotes = [
  'A spectrum over a scrolling neon floor.',
  'Bass pushes the tunnel outward. Treble shapes the rim.',
  'Interlaced light orbits follow the spectrum.',
  'Rockets bloom on the beat above a fan of lasers.',
  'A rotating knot woven from frequency bands.',
  'Bass expands the shadow. Treble lights the accretion disk.',
  'Light from the last frame curls into the next.',
  'A tenfold mirror folds sound into stained glass.',
  'Ride between mountains shaped by the spectrum.',
  'Fly through spinning gates that follow the ship.',
  'Layers of luminous silk ripple with the waveform.',
  'Bank past a ringed planet. Streaks speed up the ride.',
  'Two ribbons of light twist around a solar eclipse.',
  'Fly under arches that trace the audio spectrum.',
];
const studio = $('studio'),
  demo = $('demo'),
  preview = demo.getContext('2d', { alpha: false });
const testShow = fireworkShow(2);
const demoShip = { x: 0, y: 0 };
const initialStyle = { index: -1, power: reduce ? 18 : 62, grid: true, flares: !reduce };
let savedTour;
let appearance = { ...initialStyle },
  draft,
  previewingGame = true,
  previewClock = 0,
  autoIndex = 0,
  autoTime = 0,
  startedPreview = false;
try {
  const pref = JSON.parse(get('scenes', 'null'));
  if (
    pref &&
    Number.isInteger(pref.index) &&
    mapOptions.includes(pref.index) &&
    Number.isFinite(pref.power)
  ) {
    appearance = {
      index: pref.index,
      power: clamp(pref.power, 0, 100),
      grid: !!pref.grid,
      flares: !!pref.flares,
    };
  }
} catch {}
function displayChoices() {
  setText('currentMap', optionName(appearance.index));
  setText('currentEffect', optionName(visualChoice, true));
}
function selectEffect(id) {
  visualChoice = id;
  visualTimer = 0;
  preset = id === -1 ? 3 : id;
  save('visual', String(id));
  displayChoices();
}
displayChoices();
function persist(style) {
  appearance = { ...style };
  save('scenes', JSON.stringify(style));
  displayChoices();
}
function sceneIndex(style, trial = false) {
  if (style.index >= 0) return style.index;
  const order = rotation(style.index);
  return order[(trial ? autoIndex : game.wave - 1) % order.length];
}
const layer = surface(2, 2),
  paint = layer.getContext('2d'),
  held = surface(2, 2);
let pixels,
  layerStamp = -100,
  lastScene = -1,
  blending = -1,
  pixelQuality = 1,
  slowFrames = 0;
function toCanvas(context, width, height, scale, render) {
  const C = c,
    W = w,
    H = h,
    S = U,
    D = dpr;
  c = context;
  w = width;
  h = height;
  dpr = scale;
  U = clamp(min(w / 1260, h / 780), 0.5, 2);
  c.save();
  try {
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    render();
  } finally {
    c.restore();
    c = C;
    w = W;
    h = H;
    U = S;
    dpr = D;
  }
}
function paintScene(index, t, battle, power, heat, pilot, waves) {
  const factor = min(dpr, (battle ? 1220 : 1660) / max(w, h)),
    width = max(2, Math.round(w * factor)),
    height = max(2, Math.round(h * factor));
  const resize = layer.width !== width || layer.height !== height;
  if (resize) {
    layer.width = width;
    layer.height = height;
    blending = -1;
  }
  const changing = lastScene !== index;
  if (changing && !resize && !reduce && lastScene >= 0) {
    held.width = width;
    held.height = height;
    held.getContext('2d').drawImage(layer, 0, 0);
    blending = t;
  }
  const delta = t - layerStamp,
    shader = (index >= 5 && index <= 7) || index >= 11;
  if (delta < 0) blending = -1;
  // Reuse the background between updates. Combat and input always run at display speed.
  if (changing || resize || delta < 0 || delta >= (battle ? 0.027 : 0.014)) {
    if (shader && !changing && delta > 0 && delta < 0.4 && !resize) {
      slowFrames = clamp(slowFrames + (delta > 0.052 ? 2 : delta < 0.039 ? -1 : 0), 0, 18);
      if (slowFrames > 12 && pixelQuality > 0.49) {
        pixelQuality = max(0.48, pixelQuality * 0.72);
        slowFrames = 0;
      }
    }
    toCanvas(paint, w, h, factor, () => {
      c.clearRect(0, 0, w + 1, h + 1);
      if (index < 5) legacyScene(t, index);
      else if (index === 8) horizon(t);
      else if (index === 9) starDrive(t, heat, pilot.x / w, pilot.y / h);
      else if (index === 10) aurora(t);
      else if (index >= 11) route(index, t, battle, heat, pilot.x / w, pilot.y / h);
      else {
        try {
          if (pixels === undefined) pixels = makePixelEngine();
          if (!pixels || !pixels(index, t, battle, heat, pilot.x / w, pilot.y / h, waves))
            vectorField(index, t);
        } catch (error) {
          console.warn('Using vector renderer', error.message);
          pixels = null;
          vectorField(index, t);
        }
      }
    });
    lastScene = index;
    layerStamp = t;
  }
  const strength = battle
    ? clamp(
        (power / 100) * (index === 3 ? 0.86 : index === 11 ? 0.55 : index === 12 ? 0.63 : 0.74) +
          heat * 0.042,
        0,
        0.83
      )
    : 1;
  const alpha = blending < 0 ? 1 : clamp((t - blending) / (studio.open ? 0.32 : 0.84));
  c.save();
  c.globalCompositeOperation = index === 5 ? 'source-over' : 'lighter';
  if (alpha < 1) {
    c.globalAlpha = strength * (1 - alpha);
    c.drawImage(held, 0, 0, w, h);
  } else blending = -1;
  c.globalAlpha = strength * alpha;
  c.drawImage(layer, 0, 0, w, h);
  c.restore();
}
function quickBackground(dir) {
  persist({ ...appearance, index: stepIn(sequence, sceneIndex(appearance), dir) });
  note(presets[appearance.index]);
}
function updateStudio() {
  const current = sceneIndex(draft, true);
  for (const tile of $('tiles').children)
    tile.setAttribute('aria-pressed', String(+tile.dataset.id === draft.index));
  const mix = draft.index < 0;
  setText('lookName', mix ? optionName(draft.index, pickingEffect) : presets[current]);
  const description = pickingEffect
    ? 'Switch between the 11 effects every 32 beats.'
    : draft.index === -2
    ? 'Rotate the three rainbow roads, one per wave.'
    : 'Rotate the 11 original maps, one per wave.';
  setText('lookDesc', mix ? description : lookNotes[current]);
  $('mixRule').hidden = !mix;
  setText(
    'mixRule',
    pickingEffect
      ? '11 effects · Every 32 beats'
      : draft.index === -2
      ? '3 roads · One per wave'
      : '11 maps · One per wave'
  );
  $('ride').hidden = pickingEffect || mode !== 'title' || !roads.includes(current);
  $('ride').title = 'Try ' + presets[current] + ' without enemies';
  icon('demoMute', muted ? 'muted' : 'audio', muted ? 'Unmute' : 'Mute');
  if (pickingEffect) return;
  $('intensity').value = draft.power;
  $('intensity').style.setProperty('--level', draft.power + '%');
  setText('value', draft.power + '%');
  $('mesh').checked = draft.grid;
  $('flares').checked = draft.flares;
  $('arenaView').setAttribute('aria-pressed', String(previewingGame));
  $('fullView').setAttribute('aria-pressed', String(!previewingGame));
}
function chooseLook(index) {
  draft.index = index;
  autoTime = 0;
  if (index < 0) autoIndex = pickingEffect ? classic.indexOf(3) : mode === 'play' ? game.wave - 1 : 0;
  updateStudio();
}
function walkScenes(direction) {
  chooseLook(stepIn(pickingEffect ? classic : sequence, sceneIndex(draft, true), direction));
}
function openStudio(effect = mode === 'viz', returning = null) {
  if (game?.finished && mode === 'play') return;
  cleanInput();
  releaseDrive();
  savedTour = { ...tour, boost: 0 };
  pickingEffect = effect;
  draft = returning ? returning.map : effect ? { index: visualChoice } : { ...appearance };
  previewingGame = returning ? returning.previewingGame : !effect;
  previewClock = sceneTime;
  autoTime = 0;
  autoIndex = returning
    ? returning.autoIndex
    : effect
    ? classic.indexOf(mode === 'viz' ? preset : 3)
    : mode === 'play'
    ? game.wave - 1
    : 0;
  studio.dataset.kind = effect ? 'effect' : 'map';
  $('controls').hidden = $('viewModes').hidden = effect;
  setText('studioHeading', effect ? 'Visualizer' : 'Game maps');
  setText('applyLook', effect ? 'Use effect' : 'Use map');
  $('stepBack').setAttribute('aria-label', effect ? 'Previous effect' : 'Previous map');
  $('stepNext').setAttribute('aria-label', effect ? 'Next effect' : 'Next map');
  buildTiles(effect ? effectOptions : mapOptions);
  studio.showModal();
  updateStudio();
  $('tiles').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  startedPreview = returning ? returning.startedPreview : !playing;
  if (stopped && ac) ac.resume().catch(() => {});
  if (startedPreview && !returning) play(true);
}
function closeStudio(commit, keepMusic = false) {
  if (commit) {
    if (pickingEffect) {
      selectEffect(draft.index);
      if (mode === 'viz') cycle(0);
    } else persist(draft);
  }
  Object.assign(tour, savedTour);
  if (startedPreview && !keepMusic) play(false);
  blending = -1;
  lastScene = -1;
  if (stopped && ac) ac.suspend().catch(() => {});
  studio.close();
  resetCombatBeat();
  cleanInput();
  wake();
  lastFrame = performance.now();
  needsRedraw = true;
  if (mode === 'play' && !stopped && document.hidden) pause();
}
function renderStudio(dt) {
  previewClock += dt;
  autoTime += dt;
  analyse(dt);
  if (!reduce && draft.index < 0 && autoTime > 4.8) {
    autoIndex = (autoIndex + 1) % rotation(draft.index).length;
    autoTime = 0;
    updateStudio();
  }
  const width = demo.clientWidth,
    height = demo.clientHeight;
  if (width < 1 || height < 1) return;
  const scale = min(1.5, devicePixelRatio || 1, 1620 / max(width, height));
  if (demo.width !== Math.round(width * scale) || demo.height !== Math.round(height * scale)) {
    demo.width = Math.round(width * scale);
    demo.height = Math.round(height * scale);
  }
  const t = reduce ? 1.8 : previewClock;
  toCanvas(preview, width, height, scale, () => {
    c.drawImage(sky, 0, 0, w, h);
    stars(t);
    if (!previewingGame) {
      paintScene(sceneIndex(draft, true), t, false, 100, 0, { x: w * 0.5, y: h * 0.5 }, []);
      return;
    }
    demoShip.x = w * (0.44 + 0.075 * sin(t));
    demoShip.y = h * (0.58 + 0.08 * cos(t * 0.91));
    const pos = demoShip;
    arena(t, true);
    if (draft.flares && !reduce) {
      if (t < testShow.last || t - testShow.last > 1.7) {
        testShow.last = t;
        const n = testShow.count++;
        launch(testShow, t - 0.23, n % 2 ? 0.28 : 0.7, 0.42, 0.163, n % 4, n % 6);
      }
      drawShells(testShow, t, 0.52);
    }
    const tx = w * 0.79,
      ty = h * (0.31 + 0.065 * sin(t * 0.89)),
      angle = atan2(ty - pos.y, tx - pos.x);
    rock(w * 0.23, h * 0.34, U * 39, t * 0.29, 6);
    rock(w * 0.76, h * 0.68, U * 26, -t * 0.34, 8);
    foe(tx, ty, U * 23, angle + PI, 1, t);
    foe(w * 0.19, h * (0.66 + 0.06 * sin(t)), 20 * U, 0.3, 1, t);
    foe(w * 0.59, h * 0.27, 18 * U, 1.81, 2, t);
    for (let i = 0; i < 4; i++) {
      const f = ((t * 1.26 + i * 0.25) % 1) * 0.85 + 0.08;
      const x = lerp(pos.x, tx, f),
        y = lerp(pos.y, ty, f);
      glow(x, y, 14 * U, ice, 0.67);
      path([x, y, x - 16 * U * cos(angle), y - 16 * U * sin(angle)], null, ice, 3.5 * U);
    }
    ship(pos.x, pos.y, angle, 25 * U, t, 1.2);
  });
}
function buildTiles(options) {
  $('tiles').replaceChildren();
  for (const index of options) {
    const slot = atlas.indexOf(index);
    const tile = document.createElement('button');
    tile.dataset.id = index;
    const name = optionName(index, pickingEffect);
    tile.innerHTML = '<i aria-hidden="true"></i><span>' + name + '</span>';
    tile.firstElementChild.style.backgroundPosition =
      (slot % 3) * 50 + '% ' + (floor(slot / 3) * 100) / 4 + '%';
    if (index < 0) {
      tile.title = pickingEffect
        ? 'Rotate all 11 effects'
        : index === -2
        ? 'Rotate all 3 rainbow roads'
        : 'Rotate all 11 classic maps';
      tile.firstElementChild.innerHTML =
        '<svg viewBox="0 0 50 40"><path d="M4 10h6q6 0 10 7l4 6q4 7 11 7h10m-7-7 7 7-7 7M4 30h6q4 0 8-6m9-9q3-5 8-5h10M38 3l7 7-7 7"/></svg>';
    }
    tile.onclick = () => chooseLook(index);
    $('tiles').appendChild(tile);
  }
}
$('studioCancel').onclick = () => closeStudio(false);
$('applyLook').onclick = () => closeStudio(true);
$('arenaView').onclick = () => {
  previewingGame = true;
  updateStudio();
};
$('fullView').onclick = () => {
  previewingGame = false;
  updateStudio();
};
$('stepBack').onclick = () => walkScenes(-1);
$('stepNext').onclick = () => walkScenes(1);
$('demoMute').onclick = () => {
  setMute(!muted);
  updateStudio();
};
$('intensity').oninput = (e) => {
  draft.power = +e.target.value;
  previewingGame = true;
  updateStudio();
};
$('mesh').onchange = (e) => {
  draft.grid = e.target.checked;
  previewingGame = true;
  updateStudio();
};
$('flares').onchange = (e) => {
  draft.flares = e.target.checked;
  previewingGame = true;
  updateStudio();
};
studio.oncancel = (e) => {
  e.preventDefault();
  closeStudio(false);
};
$('looks').onclick = $('changeLook').onclick = () => openStudio(false);
$('effects').onclick = () => openStudio(true);
$('preset').onclick = () => (mode === 'ride' ? leaveRide() : openStudio(true));
$('ride').onclick = () => {
  // A test drive never commits a map or changes the music-only preset.
  rideDraft = { map: { ...draft }, previewingGame, startedPreview, autoIndex, previousPreset: preset };
  preset = sceneIndex(draft, true);
  closeStudio(false, true);
  uiMode('ride');
  cycle(0);
};
function leaveRide() {
  const resume = rideDraft;
  if (!resume) return;
  rideDraft = null;
  preset = resume.previousPreset;
  uiMode('title');
  openStudio(false, resume);
}
