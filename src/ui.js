let lastFrame = 0,
  lastInput = 0,
  frame = 0,
  which = '',
  skyTimer,
  needsRedraw = false;
const panel = $('panel');
// The shared scoreboard. Offline, a run waits on this device and the game carries on as usual.
const scores = ShwimpScores.create({ game: 'pulse-drive' }),
  scoreboard = document.querySelector('score-board');
let flight = null;

for (const kind of powerKinds) {
  const timer = document.createElement('span');
  timer.id = 'power-' + kind;
  timer.style.setProperty('--tint', powers[kind].color);
  timer.hidden = true;
  $('power').appendChild(timer);
}

function showAimMode() {
  document.body.classList.toggle('touch', touchUI);
  document.body.classList.toggle('moveRight', moveRight);
  document.body.classList.toggle('oneThumb', oneThumb);
  $('moveLeft').setAttribute('aria-pressed', String(!moveRight));
  $('moveRight').setAttribute('aria-pressed', String(moveRight));
  for (const mode of aimModes) $(mode + 'Aim').setAttribute('aria-pressed', String(mode === aimMode));
  $('twinTouch').setAttribute('aria-pressed', String(!oneThumb));
  $('singleTouch').setAttribute('aria-pressed', String(oneThumb));
  const moveSide = moveRight ? 'right' : 'left';
  const aimSide = moveRight ? 'left' : 'right';
  setText('moveTouch', oneThumb ? 'Drag anywhere' : 'Use the ' + moveSide + ' stick');
  setText('aimTouch', oneThumb ? 'Automatic' : 'Drag on the ' + aimSide);
  const controls = {
    free: 'Move the mouse',
    trackpad: 'Glide on the trackpad',
    auto: 'Automatic',
  };
  setText('aimHelp', controls[aimMode]);
  const tips = {
    free: 'Point to aim and fire without clicking.',
    trackpad: 'Glide to aim. Rest for a moment to resume auto aim.',
    auto: 'Target the nearest enemy. Hold left-click to aim.',
  };
  const touchTip = oneThumb
    ? 'Drag anywhere to move. Your ship aims and fires for you.'
    : 'Steer with the cyan stick. Drag on the ' + aimSide + ' to aim. Lift to auto aim.';
  setText('aimTip', touchUI ? touchTip : tips[aimMode] + ' Press Q to switch.');
}
function useLayout(touch) {
  if (touch === touchUI) return;
  touchUI = touch;
  showAimMode();
}
function chooseAim(mode) {
  aimMode = mode;
  mouse.active = mouse.held = false;
  save('aim', aimMode);
  showAimMode();
}
function chooseTouch(single) {
  oneThumb = single;
  moveStick = aimStick = null;
  save('touch', single ? 'single' : 'twin');
  showAimMode();
}
function chooseMoveSide(right) {
  moveRight = right;
  moveStick = aimStick = null;
  save('moveSide', right ? 'right' : 'left');
  showAimMode();
}
$('moveLeft').onclick = () => chooseMoveSide(false);
$('moveRight').onclick = () => chooseMoveSide(true);
for (const mode of aimModes) $(mode + 'Aim').onclick = () => chooseAim(mode);
$('twinTouch').onclick = () => chooseTouch(false);
$('singleTouch').onclick = () => chooseTouch(true);
$('help').before($('aimOptions'));
showAimMode();

function pollPad() {
  let device;
  try {
    device = navigator.getGamepads?.().find((pad) => pad && pad.mapping === 'standard');
  } catch {
    // Embedded games may have gamepad access disabled.
    readPad(null);
    return;
  }
  const pressed = readPad(device);
  if (!pressed || game.finished || $('recipeBook').open || jukebox.open) return;
  if (pressed & padButtons.pause) {
    pause();
    return;
  }
  if (stopped) return;
  if (game.offer) {
    if (pressed & padButtons.previous) focusUpgrade(true);
    else if (pressed & padButtons.next) focusUpgrade(false);
    else if (pressed & padButtons.confirm) {
      const at = [...$('choices').children].indexOf(document.activeElement);
      if (at >= 0) chooseUpgrade(at);
      else focusUpgrade(false);
    }
    return;
  }
  if (pressed & padButtons.pulse) pulse();
  if (pressed & padButtons.skill) useSkill();
}
function resize() {
  if (!innerWidth || !innerHeight) return;
  const ow = w,
    oh = h,
    oldU = U;
  w = innerWidth;
  h = innerHeight;
  wideTitle = h <= 570 && w / h >= 1.4;
  $('title').classList.toggle('wide', wideTitle);
  $('hud').style.setProperty('--reach', stickRadius() + 'px');
  U = clamp(min(w / 1260, h / 780), 0.62, 1.95);
  dpr = min(window.devicePixelRatio || 1, 2, 2400 / w);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (game && ow && oh) {
    if (ow > oh !== w > h) {
      moveStick = aimStick = null;
      mouse.active = mouse.held = false;
    }
    for (let obj of [player, ...enemies, ...pickups, ...shots, ...hostile]) {
      obj.x *= w / ow;
      obj.y *= h / oh;
      if (obj.r) obj.r *= U / oldU;
      if (obj.v) obj.v *= U / oldU;
      if (obj.vx) obj.vx *= U / oldU;
      if (obj.vy) obj.vy *= U / oldU;
    }
    player.tail.length = 0;
  }
  if (game?.beams)
    for (const beam of game.beams) {
      beam.x *= w / ow;
      beam.x2 *= w / ow;
      beam.y *= h / oh;
      beam.y2 *= h / oh;
    }
  needsRedraw = true;
  if (!sky) makeSky();
  else {
    clearTimeout(skyTimer);
    skyTimer = setTimeout(() => {
      makeSky();
      needsRedraw = true;
    }, 125);
  }
}
function uiMode(name) {
  // Crossfade inside a run, but never carry old scenery into another mode.
  lastScene = -1;
  blending = -1;
  releaseDrive();
  mixScreen = '';
  mode = name;
  document.body.dataset.mode = name;
  $('game').classList.remove('quiet');
  cleanInput();
  lastInput = performance.now();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function menu() {
  hidePanel();
  if ($('draftPanel').open) $('draftPanel').close();
  if (game) {
    writeBest();
    sendScore();
  }
  game = null;
  uiMode('title');
}
function begin(practice = -1) {
  hidePanel();
  uiMode('play');
  freshGame(practice);
  flight = practice < 0 ? scores.start() : null;
  play(true);
  sound('start');
}
function writeBest() {
  if (game.practice >= 0) return;
  if (game.score > record) {
    record = game.score;
    save('best', String(record));
  }
  setText('best', num(record));
}
function sendScore() {
  flight?.finish({ score: game.score });
  flight = null;
}
// Fetches the scoreboard while the ship is still blowing up, so it is there when the panel opens.
function readyScores() {
  if (!flight) return;
  sendScore();
  const period = scoreboard.getAttribute('period') ?? 'today',
    limit = matchMedia('(max-aspect-ratio: 1/1)').matches ? 3 : 5; // upright, it goes below the result
  scoreboard.setAttribute('rows', limit);
  const stop = scores.watch('score', { period, limit }, () => {});
  setTimeout(stop, 2000); // by then the panel is open and the scoreboard does this itself
}
function endRun() {
  writeBest();
  uiMode('over');
  openPanel('over');
}
function openPanel(kind) {
  if (panel.open) return;
  which = kind;
  const help = kind === 'help',
    over = kind === 'over';
  const training = !help && game.practice >= 0;
  $('moreBosses').hidden = !training;
  $('guide').hidden = !help;
  $('aimOptions').hidden = over;
  if (help) $('manualControls').querySelector('h3').after($('aimOptions'));
  else $('accept').before($('aimOptions'));
  $('swapShip').hidden = !over;
  if (help) {
    const hull = fleet[pilotId];
    setText('skillHelp', hull.name + ' · ' + hull.skill);
    setText('skillTap', 'Tap ' + hull.skill);
    $('guideSkill').innerHTML =
      '<b>' + hull.name + '</b> · ' + hull.move + ' <b>On beat</b> · ' + hull.bonus + '.';
  }
  $('summary').hidden = help;
  $('home').hidden = help;
  $('changeLook').hidden = kind !== 'pause';
  $('changeSong').hidden = kind !== 'pause';
  $('close').hidden = over;
  setText(
    'kicker',
    help
      ? 'Flight manual'
      : training
      ? game.boss.style.name + ' · Practice'
      : over && game.score > game.oldRecord
      ? 'New high score'
      : 'Pulse Drive'
  );
  setText(
    'heading',
    help ? 'How to play' : over ? (training && player.hp > 0 ? 'Victory' : 'Game over') : 'Paused'
  );
  if (!help) {
    showBuild(over);
    if (training) {
      $('showRecipes').hidden = true;
      $('nextUpgrade').hidden = true;
    } else $('showRecipes').hidden = false;
    setText('total', num(game.score));
    setText(
      'stats',
      (training ? Math.floor(game.t) + 's' : 'Wave ' + waveNumber(game.wave)) +
        '   ·   ' +
        game.kills +
        (game.kills === 1 ? ' kill' : ' kills') +
        '   ·   Best streak ' +
        game.bestStreak
    );
  }
  $('accept').firstElementChild.textContent = help
    ? 'Start game'
    : over
    ? training
      ? 'Rematch'
      : 'Play again'
    : 'Resume';
  const ranked = over && !training;
  panel.classList.toggle('ranked', ranked);
  panel.classList.toggle('later', ranked);
  panel.showModal();
  panel.scrollTop = 0;
  const reveal = () => {
    panel.classList.remove('later');
    // Focusing the bottom button scrolls the flight controls offscreen on iOS.
    if (which === kind) $(help ? 'heading' : 'accept').focus({ preventScroll: true });
  };
  if (ranked) requestAnimationFrame(() => requestAnimationFrame(reveal));
  else reveal();
}
function hidePanel() {
  if (panel.open) panel.close();
  $('aimOptions').hidden = false;
  $('help').before($('aimOptions'));
  which = '';
  if (stopped) {
    resetCombatBeat();
    stopped = false;
    lastFrame = performance.now();
    setAudioRunning(true);
  }
}
function pause() {
  if (mode !== 'play' || game.finished) return;
  if (stopped) {
    hidePanel();
    cleanInput();
    return;
  }
  cleanInput();
  stopped = true;
  setAudioRunning(false);
  openPanel('pause');
}
function goBack() {
  if (panel.open) {
    if (which === 'over') menu();
    else hidePanel();
  } else if (mode === 'play') pause();
  else if (mode === 'ride') leaveRide();
  else if (mode === 'viz') menu();
}
function cycle(n) {
  const riding = mode === 'ride';
  if (n) {
    if (riding) preset = stepIn(roads, preset, n);
    else selectEffect(stepIn(classic, preset, n));
  }
  releaseDrive();
  $('roadHint').hidden = reduce || !riding;
  $('preset').title = riding ? 'Return to maps (B)' : 'Choose an effect (B)';
  $('preset').setAttribute('aria-label', riding ? 'Return to game maps' : 'Choose an effect');
  $('prev').setAttribute('aria-label', riding ? 'Previous road' : 'Previous visualizer');
  $('next').setAttribute('aria-label', riding ? 'Next road' : 'Next visualizer');
  setText('preset', presets[preset]);
  wake();
}
function wake() {
  lastInput = performance.now();
  if (listening()) $('game').classList.remove('quiet');
}
function startViz() {
  uiMode('viz');
  visualTimer = 0;
  preset = visualChoice === -1 ? 3 : visualChoice;
  cycle(0);
  play(true);
}
async function full() {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      let root = document.documentElement;
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    }
  } catch {
    note('Fullscreen is unavailable in this browser.');
  }
}
function showFullState() {
  let now = document.fullscreenElement || document.webkitFullscreenElement;
  icon('full', now ? 'exit' : 'full', now ? 'Exit fullscreen (F)' : 'Enter fullscreen (F)');
}
$('full').hidden = !(
  document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen
);
$('full').onclick = full;
$('pause').onclick = pause;
$('soundRetry').onclick = retryAudio;
// A touch is a user activation on release. Recover before the next frame,
// without resuming a paused game or changing the player's mute preference.
canvas.addEventListener('pointerup', retryAudio);
// The transport buttons already start, pause or mute music on click.
document.addEventListener('pointerup', (e) => {
  if (titleMusicPending && e.isPrimary && e.button === 0 && !e.target.closest('#listen, #mute, #start, #viz'))
    startTitleMusic(true);
});
$('mute').onclick = () => {
  setMute(!muted);
  if (!muted) startTitleMusic(true);
};
$('start').onclick = () => begin();
$('viz').onclick = startViz;
$('back').onclick = goBack;
$('prev').onclick = () => cycle(-1);
$('next').onclick = () => cycle(1);
$('listen').onclick = () => play(!playing);
const jukebox = $('jukebox');
function openMusic() {
  releaseDrive();
  $('game').classList.remove('quiet');
  jukebox.showModal();
  const row = jukebox.querySelector('[aria-pressed="true"]') || $('local');
  row.focus({ preventScroll: true });
}
function closeMusic() {
  if (jukebox.open) jukebox.close();
  wake();
}
library.forEach((song, index) => {
  const row = document.createElement('button');
  row.className = 'songRow';
  row.dataset.track = index;
  row.style.setProperty('--record', song.color);
  row.innerHTML =
    '<b>0' + (index + 1) + '</b><span>' + song.title + '<small>' + song.style + '</small></span><i></i>';
  $('album').appendChild(row);
});
for (const pace of document.querySelectorAll('[data-bars]')) {
  pace.onclick = () => {
    paceBars = +pace.dataset.bars;
    save('musicPace', String(paceBars));
    updateAudioUI();
  };
}
for (const row of document.querySelectorAll('[data-track]')) {
  row.onclick = () => {
    closeMusic();
    selectTrack(null, +row.dataset.track);
  };
}
$('queue').onclick = $('info').onclick = $('changeSong').onclick = openMusic;
$('closeMusic').onclick = closeMusic;
$('local').onclick = () => {
  closeMusic();
  $('file').click();
};
jukebox.oncancel = () => wake();
jukebox.onclick = (e) => {
  if (e.target !== jukebox) return;
  const r = jukebox.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    closeMusic();
};
$('load').onclick = () => $('file').click();
$('resetTrack').onclick = () => selectTrack(null);
$('file').onchange = (ev) => {
  const file = ev.target.files[0];
  ev.target.value = '';
  if (file) selectTrack(file);
};
$('help').onclick = () => openPanel('help');
$('close').onclick = goBack;
$('home').onclick = menu;
$('accept').onclick = () => (which === 'pause' ? pause() : begin(which === 'over' ? game.practice : -1));
panel.oncancel = (e) => {
  e.preventDefault();
  // Escape while choosing a name only leaves the name box.
  if (document.activeElement.localName === 'score-entry') $('accept').focus({ preventScroll: true });
  else goBack();
};
$('pulse').onpointerdown = (e) => {
  e.preventDefault();
  pulse();
};
$('pulse').onclick = (e) => {
  if (e.detail === 0) pulse();
};
window.addEventListener('resize', resize);
window.addEventListener('blur', () => {
  releaseDrive();
  cleanInput();
  if (!studio.open && mode === 'play' && !stopped && !game.finished) pause();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) startTitleMusic();
  if (document.hidden && !studio.open && mode === 'play' && !stopped && !game.finished) pause();
});
document.addEventListener('fullscreenchange', showFullState);
document.addEventListener('webkitfullscreenchange', showFullState);
document.addEventListener('keydown', (e) => {
  const key = e.code;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  wake();
  if (titleMusicPending && !e.repeat && key !== 'KeyM' && !e.target.closest('#listen, #mute'))
    startTitleMusic(true);
  if ($('bossRoom').open) {
    bossRoomKeys(e);
    return;
  }
  if ($('recipeBook').open) {
    if (key === 'KeyE' && !e.repeat) $('recipeBook').close();
    return;
  }
  if (hangar.open) {
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      e.preventDefault();
      pickShip((draftShip + (key === 'ArrowLeft' ? 2 : 1)) % 3, true);
    }
    if (key === 'Enter' && document.activeElement !== $('exitHangar')) {
      e.preventDefault();
      if (!e.repeat) equipShip();
    }
    return;
  }
  if (jukebox.open) return;
  if (studio.open) {
    if (key === 'KeyM' && !e.repeat) {
      setMute(!muted);
      updateStudio();
    }
    if (key === 'BracketLeft' || key === 'BracketRight') {
      e.preventDefault();
      walkScenes(key === 'BracketLeft' ? -1 : 1);
    }
    return;
  }
  if (
    key === 'KeyE' &&
    game?.practice < 0 &&
    !e.repeat &&
    (game?.offer || (panel.open && which !== 'help'))
  ) {
    e.preventDefault();
    openRecipes();
    return;
  }
  if (game?.offer && !panel.open) {
    upgradeKeys(e);
    return;
  }
  if (key === 'KeyB' && !e.repeat && (which === '' || which === 'pause')) {
    e.preventDefault();
    if (mode === 'ride') leaveRide();
    else openStudio();
    return;
  }
  if (!panel.open && mode === 'play' && !e.repeat && (key === 'BracketRight' || key === 'BracketLeft')) {
    e.preventDefault();
    quickBackground(key === 'BracketRight' ? 1 : -1);
    return;
  }
  if (key === 'KeyT' && !e.repeat && (mode === 'title' || listening() || stopped)) {
    openMusic();
    return;
  }
  if (key === 'KeyQ' && !e.repeat && (mode === 'title' || (mode === 'play' && !game.finished))) {
    useLayout(false);
    chooseAim(aimModes[(aimModes.indexOf(aimMode) + 1) % aimModes.length]);
    if (!panel.open) {
      const hints = {
        free: 'Mouse · Point to aim',
        trackpad: 'Trackpad · Glide to aim, rest for auto aim',
        auto: 'Auto aim · Hold click to aim',
      };
      note(hints[aimMode]);
    }
    return;
  }
  if (panel.open) {
    if (which === 'help' && document.activeElement === $('heading') && key === 'Enter' && !e.repeat) {
      e.preventDefault();
      begin();
      return;
    }
    if (key === 'KeyP' && stopped && !e.repeat) pause();
    if (key === 'KeyM' && !e.repeat) setMute(!muted);
    // Choosing a name or a period leaves nothing focused, or the panel itself. Enter still means another run.
    if (
      key === 'Enter' &&
      which === 'over' &&
      !e.repeat &&
      [document.body, panel].includes(document.activeElement)
    )
      $('accept').click();
    return;
  }
  if (
    ['Enter', 'Space'].includes(key) &&
    document.activeElement instanceof HTMLButtonElement &&
    document.activeElement.matches(':focus-visible') &&
    mode !== 'play'
  )
    return;
  if (['Space', 'Enter', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'Escape'].includes(key))
    e.preventDefault();
  if (e.repeat) return;
  if (key === 'KeyF') {
    full();
    return;
  }
  if (key === 'KeyM') {
    $('mute').click();
    return;
  }
  if (key === 'Escape') {
    goBack();
    return;
  }
  if (mode === 'title') {
    if (key === 'Enter' || key === 'Space') begin();
    if (key === 'KeyV') startViz();
    if (key === 'KeyH') openHangar();
    if (key === 'KeyR') openBossRoom();
    return;
  }
  if (listening()) {
    if (onRoad() && (key === 'ShiftLeft' || key === 'ShiftRight')) {
      drive.shift = true;
      showThrottle();
    }
    if (key === 'ArrowRight') cycle(1);
    if (key === 'ArrowLeft') cycle(-1);
    if (key === 'Space') $('listen').click();
    if (key === 'KeyV') goBack();
    return;
  }
  if (mode === 'play' && !game.finished) {
    useLayout(false);
    if (key === 'ShiftLeft' || key === 'ShiftRight') {
      e.preventDefault();
      useSkill();
      return;
    }
    if (key === 'KeyP') {
      pause();
      return;
    }
    if (key.startsWith('Arrow') || /^Key[IJKL]$/.test(key)) mouse.active = false;
    if (key === 'Space') pulse();
    keys.add(key);
  }
});
document.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (drive.shift && !e.shiftKey) {
    drive.shift = false;
    showThrottle();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseDrive();
});
function steer(e) {
  drive.x = clamp(e.clientX / w);
  drive.y = clamp(e.clientY / h);
}
window.addEventListener('pointermove', wake, { passive: true });
window.addEventListener(
  'pointerdown',
  (e) => {
    wake();
    // An iPad or a convertible can alternate between touch and a pointing device.
    if (!panel.open && !$('aimOptions').contains(e.target)) useLayout(e.pointerType !== 'mouse');
  },
  { passive: true, capture: true }
);
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (onRoad() && e.button === 0 && drive.finger === null) {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drive.finger = e.pointerId;
    steer(e);
    showThrottle();
    return;
  }
  if (mode !== 'play' || stopped || game.offer || game.finished) return;
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  if (e.pointerType === 'mouse') {
    if (e.button === 2) {
      pulse();
      return;
    }
    if (e.button !== 0) return;
    mouse.held = true;
    pointMouse(e.clientX, e.clientY);
  } else {
    const box = $(moveSideAt(e.clientX) ? 'movePad' : 'aimPad').getBoundingClientRect();
    const center = box.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
    startStick(e.pointerId, e.clientX, e.clientY, center);
  }
};
canvas.onpointermove = (e) => {
  if (e.pointerId === drive.finger) {
    steer(e);
    return;
  }
  if (mode !== 'play' || stopped || game.offer || game.finished) return;
  if (e.pointerType === 'mouse') {
    useLayout(false);
    pointMouse(e.clientX, e.clientY);
  } else slideStick(e.pointerId, e.clientX, e.clientY);
};
canvas.onpointerleave = (e) => {
  if (e.pointerType === 'mouse' && !mouse.held) mouse.active = false;
};
canvas.onlostpointercapture =
  canvas.onpointerup =
  canvas.onpointercancel =
    (e) => {
      if (e.pointerId === drive.finger) {
        drive.finger = null;
        drive.x = drive.y = 0.5;
        showThrottle();
      }
      if (e.pointerType === 'mouse') {
        mouse.held = false;
        const outside = e.clientX < 0 || e.clientX >= w || e.clientY < 0 || e.clientY >= h;
        if (aimMode === 'auto' || outside || e.type === 'pointercancel') mouse.active = false;
      }
      releaseStick(e.pointerId);
    };
function syncStick(name, stick) {
  $(name + 'Cap').style.transform = stick ? `translate(${stick.dx}px, ${stick.dy}px)` : '';
  $(name + 'Pad').classList.toggle('engaged', !!stick);
}
function render(time) {
  requestAnimationFrame(render);
  const dt = clamp((time - lastFrame) / 1000, 0, 0.08);
  lastFrame = time;
  if (document.hidden) return;
  if ($('bossRoom').open) {
    drawBossRoom(time);
    return;
  }
  if (hangar.open) {
    drawHangar(time);
    return;
  }
  if (studio.open) {
    renderStudio(dt);
    return;
  }
  if (mode === 'play') pollPad();
  if (mode === 'play' && touchUI) {
    syncStick('move', moveStick);
    syncStick('aim', aimStick);
  }
  canvas.classList.toggle('tracking', mouse.active && !game?.finished);
  if (stopped || mode === 'over') {
    if (needsRedraw) {
      c.drawImage(sky, 0, 0, w, h);
      drawBattle(reduce ? 0 : sceneTime);
      needsRedraw = false;
    }
    return;
  }
  needsRedraw = false;
  sceneTime += dt;
  frame++;
  analyse(dt);
  let t = reduce ? 0 : sceneTime;
  if (mode === 'play') {
    let left = dt;
    while (left > 0 && mode === 'play' && !game.offer) {
      const step = min(1 / 90, left);
      update(step);
      left -= step;
    }
    if (game?.finished) readyScores();
    if (mode === 'play' && frame % 3 === 0) syncHud();
  }
  c.drawImage(sky, 0, 0, w, h);
  stars(t);
  if (mode === 'title') titleScene(t);
  else if (listening()) {
    if (mode === 'viz' && visualChoice === -1 && !reduce && playing) {
      visualTimer += (dt * bpm) / 60;
      if (visualTimer >= 32) {
        visualTimer %= 32;
        preset = stepIn(classic, preset, 1);
        setText('preset', presets[preset]);
      }
    }
    if (!jukebox.open && time - lastInput > 3200 && !document.querySelector('button:focus-visible'))
      $('game').classList.add('quiet');
    paintScene(preset, t, false, 100, 0, { x: w * 0.5, y: h * 0.5 }, []);
  } else drawBattle(t);
  if (frame % 4 === 0 && (mode === 'title' || listening())) drawMeter();
}
resize();
setText('best', num(record));
updateAudioUI();
analyse(0.08);
requestAnimationFrame(render);
// The standalone build appends the embedded songs after the UI code.
queueMicrotask(startTitleMusic);
