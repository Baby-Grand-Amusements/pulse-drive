// The spectrum is measured before the mute control, so audio-reactive play also works silently.
const spectrum = new Float32Array(96),
  samples = new Uint8Array(1024),
  levels = new Uint8Array(512);
let ac,
  master,
  analyser,
  fxBus,
  noise,
  track,
  source,
  started = 0,
  offset = 0,
  bpm = 150,
  downbeat = 0.36;
let muted = get('mute', '0') === '1',
  titleMusicPending = true,
  playing = false,
  loading = 0,
  beatPosition = 0,
  beat = 0,
  thump = 0,
  bass = 0,
  high = 0,
  mid = 0,
  custom = false;
// Suspending Web Audio while resume() is pending can freeze currentTime
// even when the browser reports "running". Finish the current transition
// before applying the latest request from the pause menu or map preview.
let audioTransition = null,
  resuming = false,
  audioWanted = true;

// Request the music playback route on iOS. Give it back when the player
// mutes or pauses so the game doesn't keep other media interrupted.
function syncPlaybackSession() {
  try {
    const session = globalThis.navigator?.audioSession;
    const type = playing && audioWanted && !muted ? 'playback' : 'auto';
    if (session && session.type !== type) session.type = type;
  } catch {
    // The optional Audio Session API can be unavailable in embedded browsers.
  }
}
function audioBlocked() {
  return ac?.state === 'suspended' || ac?.state === 'interrupted';
}
function showAudioRetry() {
  $('soundRetry').hidden = !playing || muted || stopped || !audioWanted || !audioBlocked();
}
function retryAudio() {
  if (!playing || !audioWanted || stopped || !audioBlocked()) return;
  setAudioRunning(true, true);
}
function setAudioRunning(running, gesture = false) {
  if (!ac) return;
  audioWanted = running;
  syncPlaybackSession();
  // A refused resume leaves the context suspended without firing statechange.
  showAudioRetry();
  // A blocked resume may stay pending until a fresh user gesture. Retry only
  // that same operation, never overlap suspend with resume.
  if (audioTransition && !(gesture && running && resuming && audioBlocked())) return audioTransition;
  resuming = running;
  const change = running ? ac.resume() : ac.suspend();
  const pending = change
    .catch(() => {})
    .then(() => {
      if (audioTransition !== pending) return;
      audioTransition = null;
      if (audioWanted !== running) return setAudioRunning(audioWanted);
    });
  audioTransition = pending;
  return audioTransition;
}
// Let the browser start a permitted context. If it stays suspended, wait
// for a gesture before claiming the playback session or decoding the mix.
function startTitleMusic(gesture = false) {
  if (!titleMusicPending || mode !== 'title' || muted || document.hidden) return;
  if (!gesture) {
    try {
      initAudio(false);
    } catch {
      return;
    }
    if (ac.state !== 'running') return;
  }
  play(true);
}
function initAudio(resume = true) {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    ac.onstatechange = () => {
      showAudioRetry();
      if (ac.state === 'running' && titleMusicPending) startTitleMusic();
    };
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.82;
    master.connect(ac.destination);
    analyser = ac.createAnalyser();
    analyser.fftSize = 1024;
    analyser.minDecibels = -82;
    analyser.maxDecibels = -21;
    analyser.smoothingTimeConstant = 0.56;
    const song = ac.createGain();
    song.gain.value = 0.86;
    analyser.connect(song);
    song.connect(master);
    fxBus = ac.createGain();
    fxBus.gain.value = 0.38;
    fxBus.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate * 0.55, ac.sampleRate);
    const ar = noise.getChannelData(0);
    for (let i = 0; i < ar.length; i++) ar[i] = rand(-1, 1);
  }
  if (resume && audioBlocked() && !stopped) setAudioRunning(true);
}
// All four recordings are synchronized on a common 150 BPM clock. The gains
// compensate for the measured loudness, leaving a small lift at each level.
const library = [
  { title: 'Night Circuit', style: 'Electro', level: 1, seconds: 83.2, color: '#52faff' },
  { title: 'Ion Storm', style: 'Acid breaks', level: 0.495, seconds: 51.2, color: '#ab89ff' },
  { title: 'Solar Flare', style: 'Trance', level: 0.548, seconds: 51.2, color: '#ffca62' },
  { title: 'Redline', style: 'Drum & bass', level: 0.55, seconds: 51.2, color: '#ff498f' },
];
const milestones = [0, 8, 18, 32],
  decoded = [],
  decks = new Map();
const BAR = 1.6;
const paceOptions = [8, 12, 24];
let paceBars = Number(get('musicPace', '12'));
if (!paceOptions.includes(paceBars)) paceBars = 12;
let choice = -1,
  audible = 0,
  planned = null,
  mixScreen = '',
  changedBar = 0,
  lowerSince = null,
  trackOrigin = 0,
  localName = '';
function builtin(i) {
  if (!decoded[i]) {
    const binary = atob(songs[i]),
      bytes = new Uint8Array(binary.length);
    for (let j = 0; j < bytes.length; j++) bytes[j] = binary.charCodeAt(j);
    decoded[i] = ac.decodeAudioData(bytes.buffer);
  }
  return decoded[i];
}
function musicTime() {
  return playing && source ? max(0, ac.currentTime - started) : offset;
}
function halt() {
  offset = musicTime();
  for (const { node, level } of decks.values()) {
    node.stop();
    node.disconnect();
    level.disconnect();
  }
  decks.clear();
  source = null;
  planned = null;
}
function songName() {
  return custom ? localName : library[audible].title;
}
function updateAudioUI() {
  showAudioRetry();
  icon('mute', muted ? 'muted' : 'audio', muted ? 'Unmute (M)' : 'Mute sound (M)');
  icon('listen', playing ? 'pause' : 'play', playing ? 'Pause music' : 'Play music');
  $('resetTrack').hidden = !custom;
  setText('track', songName());
  setText('tempo', titleMusicPending && !muted ? 'Tap for music' : (custom ? '≈ ' : '') + bpm + ' BPM');
  setText('mixLabel', choice === -1 ? 'Streak mix' : 'Tracks');
  $('info').title = 'Choose soundtrack · ' + songName();
  for (const row of document.querySelectorAll('[data-track]'))
    row.setAttribute('aria-pressed', String(+row.dataset.track === choice));
  $('local').setAttribute('aria-pressed', String(custom));
  $('localSong').textContent = custom ? localName : 'Load a local track';
  for (const option of document.querySelectorAll('[data-bars]'))
    option.setAttribute('aria-pressed', String(+option.dataset.bars === paceBars));
  setText('mixDetail', 'Game tracks play for at least ' + (paceBars * BAR).toFixed(1) + ' seconds');
  setText('runningSong', songName());
  $('runningSong').style.color = custom ? ice : library[audible].color;
}
function setMute(value) {
  muted = value;
  save('mute', muted ? '1' : '0');
  syncPlaybackSession();
  if (!muted) retryAudio();
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.82, ac.currentTime, 0.015);
  updateAudioUI();
}
function connectLoop(i, buffer, at, position) {
  const node = ac.createBufferSource(),
    level = ac.createGain();
  node.buffer = buffer;
  node.loop = true;
  // Ignore encoder padding on browsers that include it when decoding MP3s.
  node.loopEnd = i === -2 ? buffer.duration : min(buffer.duration, library[i].seconds);
  level.gain.value = i === audible ? (custom ? 1 : library[i].level) : 0;
  node.connect(level);
  level.connect(analyser);
  node.start(at, position % node.loopEnd);
  decks.set(i, { node, level });
  return node;
}
function runTrack() {
  if (!playing || !track || source) return;
  const start = ac.currentTime + 0.025;
  started = start - offset;
  resetCombatBeat();
  source = connectLoop(audible, track, start, max(0, offset - trackOrigin));
  if (choice !== -1) return;
  // Let the first track start immediately. The others join silently in phase.
  const owner = source;
  library.forEach(async (_, i) => {
    if (i === audible) return;
    try {
      const buffer = await builtin(i);
      if (source !== owner) return;
      const at = max(start, ac.currentTime + 0.03);
      connectLoop(i, buffer, at, at - started);
    } catch {
      if (source === owner) note('One mix track could not be decoded.');
    }
  });
}
async function play(on) {
  titleMusicPending = false;
  if (!on) halt();
  playing = on;
  syncPlaybackSession();
  try {
    if (on) initAudio();
    updateAudioUI();
    if (!on) return;
    if (!track) {
      const first = await builtin(0);
      if (!track) track = first;
    }
    runTrack();
  } catch {
    playing = false;
    syncPlaybackSession();
    updateAudioUI();
    note('Could not start music. Try a local audio file.');
  }
}

function restartMix() {
  mixScreen = '';
  changedBar = 0;
  lowerSince = null;
  trackOrigin = 0;
}
function mixStep() {
  if (!source || choice !== -1 || !playing) return;
  const now = ac.currentTime;
  if (planned) {
    if (now < planned.at) return;
    audible = planned.next;
    changedBar = planned.bar;
    track = decks.get(audible).node.buffer;
    trackOrigin = planned.origin;
    lowerSince = null;
    planned = null;
    updateAudioUI();
  }
  // Use elapsed audio time so pauses, frame drops and fast kills cannot
  // shorten the selected minimum. A title screen never forces a cut.
  const clock = musicTime(),
    screen = listening() ? 'player' : mode;
  if (mixScreen !== screen) {
    mixScreen = screen;
    changedBar = Math.ceil((clock - 0.00001) / BAR);
    lowerSince = null;
  }
  if (stopped || studio.open || game?.offer) return;
  const bar = floor(clock / BAR) + 1;
  let target = audible;
  if (screen === 'play' && game && !game.finished) {
    if (game.tier < audible) lowerSince ??= clock;
    else lowerSince = null;
    const elapsed = bar - changedBar;
    if (elapsed < paceBars || elapsed % 4 !== 0) return;
    // Walk the set one track at a time. Losing a streak briefly should not
    // undo a build, even when it happens right before a phrase boundary.
    if (game.tier > audible) target++;
    else if (lowerSince !== null && clock - lowerSince >= 4 * BAR) target--;
  } else if (screen === 'player') {
    if (bar - changedBar < Math.round(library[audible].seconds / BAR)) return;
    target = (audible + 1) % library.length;
  }
  if (target === audible || !decks.has(target)) return;
  const at = started + bar * BAR;
  if (at - now > 0.4 || at - now < 0.025) return;
  const outgoing = decks.get(audible).level.gain;
  // Start each incoming song from its intro, aligned to the common bar.
  const silent = decks.get(target);
  silent.node.stop();
  silent.node.disconnect();
  silent.level.disconnect();
  connectLoop(target, silent.node.buffer, at, 0);
  const incoming = decks.get(target).level.gain;
  // One bar, constant power at the midpoint, scheduled on the audio thread.
  outgoing.setValueAtTime(library[audible].level, at);
  incoming.setValueAtTime(0, at);
  for (let j = 1; j <= 16; j++) {
    const f = j / 16,
      when = at + f * BAR;
    outgoing.linearRampToValueAtTime(j === 16 ? 0 : library[audible].level * cos(f * PI * 0.5), when);
    incoming.linearRampToValueAtTime(library[target].level * sin(f * PI * 0.5), when);
  }
  planned = { next: target, at, bar, origin: bar * BAR };
}
async function selectTrack(file, index = -1) {
  initAudio();
  const id = ++loading;
  $('tempo').textContent = 'Loading…';
  try {
    const next = file
      ? await ac.decodeAudioData(await file.arrayBuffer())
      : await builtin(max(0, index));
    if (id !== loading) return;
    if (next.duration < 1) {
      note('Choose a track at least one second long.');
      return;
    }
    const timing = file ? tempoOf(next) : [150, 0.36];
    halt();
    offset = 0;
    restartMix();
    track = next;
    custom = !!file;
    localName = file ? file.name.replace(/\.[^.]+$/, '') : '';
    choice = custom ? -2 : index;
    audible = custom ? -2 : max(0, index);
    [bpm, downbeat] = timing;
    play(true);
  } catch {
    if (id === loading) note('Could not read this track. Try MP3 or WAV.');
  } finally {
    if (id === loading) updateAudioUI();
  }
}
// Measure onset energy in 5 ms windows, then choose the strongest periodicity and phase.
function tempoOf(buffer) {
  const a = buffer.getChannelData(0),
    step = Math.round(buffer.sampleRate / 200);
  const size = min(12000, floor(a.length / step)),
    onsets = new Float32Array(size);
  let slow = 0,
    prev = 0;
  for (let i = 0; i < size; i++) {
    let e = 0;
    for (let j = 0; j < step; j += 3) {
      slow += 0.049 * (a[i * step + j] - slow);
      e += slow * slow;
    }
    e = sqrt(e);
    onsets[i] = max(0, e - prev);
    prev = e;
  }
  let best = 0,
    lag = 0;
  for (let d = 63; d <= 150; d++) {
    let sum = 0;
    for (let i = d * 2; i < size; i++) sum += onsets[i] * (onsets[i - d] + onsets[i - 2 * d] * 0.5);
    if (sum > best) {
      best = sum;
      lag = d;
    }
  }
  if (!lag) return [120, 0];
  const rate = Math.round(12000 / lag),
    cycle = 12000 / rate;
  let at = 0;
  best = 0;
  for (let i = 0; i < lag; i++) {
    let total = 0;
    for (let j = i; j < size - 1; j += cycle) total += onsets[floor(j)] + onsets[floor(j) + 1];
    if (total > best) {
      best = total;
      at = i;
    }
  }
  return [rate, at / 200];
}
function analyse(dt) {
  mixStep();
  const live = playing && source;
  const t = live ? musicTime() : sceneTime;
  // Preserve the whole beat for combat and the fractional phase for visuals.
  // A local loop can end partway through a beat. Count the onsets in each
  // completed loop, then align the phase with the current pass through it.
  if (live && custom) {
    const loops = floor(t / track.duration);
    const beatsPerLoop = Math.ceil(((track.duration - downbeat) * bpm) / 60);
    beatPosition = loops * beatsPerLoop + (((t % track.duration) - downbeat) * bpm) / 60;
  } else {
    beatPosition = ((t - (live ? downbeat : 0)) * bpm) / 60;
  }
  beat = beatPosition - floor(beatPosition);
  thump = exp(-beat * 6.8);
  if (live) {
    analyser.getByteFrequencyData(levels);
    analyser.getByteTimeDomainData(samples);
    let low = 0,
      m = 0,
      hi = 0;
    for (let i = 1; i < 110; i++) {
      if (i < 5) low += levels[i];
      else if (i < 24) m += levels[i];
      else hi += levels[i];
    }
    bass = low / 1020;
    mid = m / (19 * 255);
    high = hi / (86 * 255);
  } else {
    bass = 0.36 + thump * 0.43;
    mid = 0.32 + 0.12 * sin(t * 5);
    high = 0.26 + 0.13 * cos(t * 6);
    for (let i = 0; i < 1024; i++)
      samples[i] =
        128 + sin(i * 0.025 + t * 4) * 32 + sin(i * 0.089 - t * 3) * 11 + cos(i * 0.19 + t * 6) * 7;
  }
  for (let i = 0; i < 96; i++) {
    const j = 1 + floor(pow(i / 96, 1.86) * 208);
    const amp = live
      ? (levels[j] + levels[j + 1]) / 510
      : 0.32 + 0.19 * sin(0.24 * i + t * 4) + 0.095 * cos(i * 2.21 - t * 8) + 0.21 * thump;
    spectrum[i] = lerp(spectrum[i], amp, clamp(dt * 20));
  }
}
const bars = [...$('eq').children];
function drawMeter() {
  bars.forEach(
    (b, i) =>
      (b.style.transform =
        'scaleY(' +
        clamp(playing ? spectrum[i * 8 + 1] * 1.25 : [0.3, 0.7, 1, 0.5, 0.85, 0.6, 0.32][i], 0.13, 1) +
        ')')
  );
}
// Synthesized, pitch-variable short envelopes respond directly to in-game events.
function sound(type, pan = 0) {
  if (!ac || muted || ac.state !== 'running') return;
  const t = ac.currentTime;
  function tone(kind, f, to, d, v, delay = 0) {
    const isNoise = kind === 'noise',
      n = isNoise ? ac.createBufferSource() : ac.createOscillator(),
      g = ac.createGain(),
      start = t + delay;
    let node = n;
    if (isNoise) {
      n.buffer = noise;
      node = ac.createBiquadFilter();
      node.type = 'lowpass';
      n.connect(node);
    } else n.type = kind;
    node.frequency.setValueAtTime(f, start);
    node.frequency.exponentialRampToValueAtTime(to, start + d);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(v, start + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, start + d);
    node.connect(g);
    if (pan && ac.createStereoPanner) {
      let p = ac.createStereoPanner();
      p.pan.value = clamp(pan, -0.8, 0.8);
      g.connect(p);
      p.connect(fxBus);
    } else g.connect(fxBus);
    n.start(start);
    n.stop(start + d + 0.01);
  }
  if (type === 'bossLock') {
    tone('triangle', 285, 930, 0.28, 0.12);
    tone('noise', 260, 2100, 0.23, 0.1);
  }
  if (type === 'bossBeam') {
    tone('sawtooth', 1220, 106, 0.32, 0.12);
    tone('noise', 7100, 650, 0.35, 0.21);
  }
  if (type === 'bossDrop') {
    tone('sine', 133, 35, 0.28, 0.27);
    tone('noise', 2000, 190, 0.22, 0.17);
  }
  if (type === 'bossShift') {
    tone('triangle', 69, 530, 0.48, 0.25);
    tone('noise', 6900, 95, 0.48, 0.25);
  }
  if (type === 'dash') {
    tone('noise', 5500, 320, 0.24, 0.27);
    tone('sine', 155, 920, 0.155, 0.21);
  }
  if (type === 'arc') {
    tone('sawtooth', 1540, 95, 0.27, 0.15);
    tone('noise', 10200, 490, 0.32, 0.27);
  }
  if (type === 'guard') {
    tone('triangle', 122, 410, 0.38, 0.34);
    tone('sine', 705, 365, 0.52, 0.23);
  }
  if (type === 'shot') tone('triangle', rand(1010, 1220), 188, 0.092, 0.115);
  if (type === 'hit') {
    tone('noise', rand(1900, 3900), 90, 0.225, 0.37);
    tone('sine', 155, 45, 0.19, 0.33);
  }
  if (type === 'hurt') {
    tone('sawtooth', 216, 38, 0.46, 0.2);
    tone('noise', 3600, 200, 0.49, 0.43);
  }
  if (type === 'pulse') {
    tone('sine', 256, 38, 0.65, 0.65);
    tone('noise', 6500, 62, 0.53, 0.46);
    tone('triangle', 750, 68, 0.33, 0.16);
  }
  if (type === 'item') {
    tone('sine', 530, 1100, 0.17, 0.36);
    tone('triangle', 1060, 1710, 0.21, 0.25, 0.08);
  }
  if (type === 'start') {
    tone('triangle', 154, 820, 0.25, 0.27);
    tone('sine', 688, 1490, 0.36, 0.18, 0.09);
  }
}
