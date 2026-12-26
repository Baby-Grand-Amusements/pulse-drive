// The second half of a pair adds a passive effect. Both cards keep their
// ordinary effects and can still gain levels. No separate save state is needed.
const recipes = [
  {
    key: 'prism',
    pair: ['wings', 'bank'],
    name: 'Prism storm',
    text: 'Each wall bounce splits off two extra shots.',
  },
  {
    key: 'choir',
    pair: ['drone', 'heavy'],
    name: 'Laser choir',
    text: 'Drones also fire piercing lasers on every beat.',
  },
  {
    key: 'quake',
    pair: ['power', 'echo'],
    name: 'Supercell',
    text: 'Each Pulse echo fires a ring of 18 plasma bolts.',
  },
  {
    key: 'reversal',
    pair: ['ward', 'hull'],
    name: 'Reversal',
    text: 'When Aegis breaks, redirect enemy bullets at nearby targets and blast nearby foes.',
  },
  {
    key: 'jackpot',
    pair: ['haul', 'chain'],
    name: 'Jackpot',
    text: 'Each pickup fires a 12-shot burst and pays 500 points times your multiplier.',
  },
  {
    key: 'redline',
    pair: ['tempo', 'boost'],
    name: 'Redline',
    text: 'Your special move also grants rapid fire and spread for 2 seconds.',
  },
  {
    key: 'binary',
    pair: ['flare', 'ghost'],
    name: 'Twin suns',
    text: 'Dash fires a second starburst at takeoff. Both rings steer toward enemies.',
  },
  {
    key: 'storm',
    pair: ['split', 'relay'],
    name: 'Thunderhead',
    text: 'Each target struck by Arc erupts into eight rail shards.',
  },
  {
    key: 'crown',
    pair: ['coil', 'rear'],
    name: 'Tesla crown',
    text: 'Guard fires a rotating 12-shot barrage and zaps up to three enemies per beat.',
  },
];
const byIngredient = Object.fromEntries(
  recipes.flatMap((recipe) => recipe.pair.map((id) => [id, recipe]))
);
const evolved = (key) => !!game.evolved[key];
function matchingRecipe(id) {
  const recipe = byIngredient[id];
  if (!recipe || rank(id)) return null;
  return recipe.pair.some((part) => rank(part)) ? recipe : null;
}
function availableRecipes() {
  return recipes.filter((r) =>
    r.pair.every((id) => mods[id].ship === undefined || mods[id].ship === player.id)
  );
}

const mint = '#66ffba';
function radialFire(x, y, count, a = 0, seek = false, origin = null) {
  for (let j = 0; j < count; j++) {
    bonusShot(x, y, a + (j * TAU) / count, 1, origin);
    if (seek) shots.at(-1).seek = 0.62;
  }
}
function steerBolt(b, dt) {
  b.seek -= dt;
  const target = closestFoe(b.x, b.y, 600 * U);
  if (!target) return;
  const angle = atan2(target.y - b.y, target.x - b.x) - b.a;
  b.a += clamp(atan2(sin(angle), cos(angle)), -dt * 7, dt * 7);
  b.vx = cos(b.a) * 875 * U;
  b.vy = sin(b.a) * 875 * U;
}
function reversal() {
  const p = player;
  for (const b of hostile) {
    const target = closestFoe(b.x, b.y, Infinity);
    const a = target ? atan2(target.y - b.y, target.x - b.x) : b.a + PI;
    bonusShot(b.x, b.y, a, 4);
  }
  hostile.length = 0;
  ripple(p.x, p.y, 215 * U, mint, 0.42, 52);
  pulseHit(p.x, p.y, 215 * U, 8);
}
function fireLaser(x, y, target, damage, color) {
  if (!target) return;
  const a = atan2(target.y - y, target.x - x),
    dx = cos(a),
    dy = sin(a),
    length = hypot(w, h) * 1.1;
  addBeam(x, y, x + length * dx, y + length * dy, 'laser');
  const beam = game.beams.at(-1);
  beam.color = color;
  beam.duration = beam.ttl = 0.22;
  for (const e of enemies.slice()) {
    if (e.dead) continue;
    const ex = e.x - x,
      ey = e.y - y;
    if (ex * dx + ey * dy >= 0 && abs(ex * dy - ey * dx) < e.r + 6 * U) specialHit(e, damage, color);
  }
}
function legendaryBeat() {
  const p = player;
  if (game.beats % 4 === 0) {
    if (rank('warp')) {
      game.slow = 60 / bpm;
      ripple(p.x, p.y, min(w, h) * 0.55, '#a4aeff', game.slow);
    }
    if (rank('lance')) fireLaser(p.x, p.y, closestFoe(p.x, p.y, Infinity), 12, gold);
  }
  game.beats++;
}
// Drain on the next simulation tick so a nova that kills a crowd can't
// recursively re-enter kill() and process a half-finished enemy split.
function tickNovas() {
  if (!game.novas.length) return;
  for (const { x, y } of game.novas.splice(0)) {
    ripple(x, y, 204 * U, gold, 0.43, 46);
    blast(x, y, gold, 40, 1.6);
    pulseHit(x, y, 204 * U, 8);
  }
}
function drawRelics() {
  if (!player.hp) return;
  if (game.slow > 0) {
    c.save();
    c.translate(player.x, player.y);
    for (let k = 0; k < 12; k++) {
      c.rotate(TAU / 12);
      path([60 * U, 0, (k % 3 ? 65 : 70) * U, 0], null, '#c4b6ff', 2.4 * U);
    }
    circle(0, 0, 58 * U, '#6d58ff12', '#938fff94', 1.4 * U);
    c.restore();
  }
  if (rank('nova') || rank('lance')) {
    c.save();
    c.translate(player.x, player.y);
    c.rotate(reduce ? 0 : game.t * 0.87);
    const n = rank('nova') ? 8 : 4;
    for (let i = 0; i < n; i++) {
      c.rotate(TAU / n);
      const ready = i < (rank('nova') ? game.novaKills : game.beats % 4 || 4);
      const d = 50 * U;
      if (ready) glow(d, 0, 8 * U, gold, 0.7);
      circle(d, 0, (ready ? 2.6 : 1.5) * U, ready ? '#ffe5a3' : '#b98e55');
    }
    c.restore();
  }
}
