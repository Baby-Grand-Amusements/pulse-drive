// Keep the card text, level limit and pool eligibility together. Each description
// shows the total effect at the offered level, also used in the build history.
const mods = {
  lance: {
    name: 'Sun lance',
    type: 'Weapon',
    rarity: 'Legendary',
    max: 1,
    text: () => 'Every four beats, a laser pierces the arena for 12 damage.',
  },
  warp: {
    name: 'Time warp',
    type: 'System',
    rarity: 'Legendary',
    max: 1,
    text: () => 'Every fourth beat slows enemies and their bullets by 75%.',
  },
  nova: {
    name: 'Supernova',
    type: 'Weapon',
    rarity: 'Legendary',
    max: 1,
    text: () => 'Every eighth kill explodes for 8 damage and clears nearby bullets.',
  },
  wings: {
    name: 'Wing guns',
    type: 'Weapon',
    max: 3,
    text: (n) => 'Fire two extra side shots every ' + ['', 'fourth', 'third', 'second'][n] + ' volley.',
  },
  drone: {
    name: 'Satellites',
    type: 'Weapon',
    max: 2,
    text: (n) =>
      n === 1
        ? 'An orbiting drone fires at the nearest enemy on each beat.'
        : 'Two orbiting drones fire at nearby enemies on each beat.',
  },
  tempo: {
    name: 'Overdrive',
    type: 'Weapon',
    max: 3,
    text: (n) => 'Your main weapon fires ' + 18 * n + '% faster.',
  },
  heavy: {
    name: 'Downbeat',
    type: 'Weapon',
    max: 2,
    text: (n) => 'The first volley each beat deals +' + n + ' damage per shot.',
  },
  bank: {
    name: 'Ricochet',
    type: 'Weapon',
    max: 2,
    text: (n) => 'Main shots bounce off arena walls ' + (n === 1 ? 'once.' : 'twice.'),
  },
  power: {
    name: 'Sonic boom',
    type: 'Weapon',
    max: Infinity,
    text: (n) => 'Pulse deals +' + 4 * n + ' damage to every enemy in range.',
  },
  echo: {
    name: 'Aftershock',
    type: 'Weapon',
    max: 2,
    text: (n) => 'Pulse repeats ' + (n === 1 ? 'once' : 'twice') + ' at half damage, one beat apart.',
  },
  ward: {
    name: 'Aegis',
    type: 'System',
    max: 1,
    text: () => 'Block the first hit of every wave and keep your streak.',
  },
  haul: {
    name: 'Tractor beam',
    type: 'System',
    max: 2,
    text: (n) => 'Pull in pickups from ' + (n + 1) + '× as far. Power-ups last ' + 2 * n + 's longer.',
  },
  boost: {
    name: 'Recharge',
    type: 'System',
    max: 3,
    text: (n) => fleet[player.id].skill + ' and Pulse cooldowns are ' + 12 * n + '% shorter.',
  },
  hull: {
    name: 'Reinforce',
    type: 'System',
    max: Infinity,
    text: (n) => 'Gain 1 life now. Raise your life cap to ' + (5 + n) + '.',
  },
  chain: {
    name: 'Encore',
    type: 'System',
    max: Infinity,
    text: (n) =>
      'Keep streaks for an extra ' +
      Number((0.6 * n).toFixed(1)) +
      's and earn ' +
      10 * n +
      '% more kill points.',
  },
  flare: {
    name: 'Starburst',
    ship: 0,
    max: 2,
    text: (n) => 'Fire a ring of ' + 12 * n + ' shots when you finish a Dash.',
  },
  ghost: {
    name: 'Phase shift',
    ship: 0,
    max: 2,
    text: (n) => 'Stay invincible for ' + 0.75 * n + 's longer after a Dash.',
  },
  relay: {
    name: 'Arc relay',
    ship: 1,
    max: 2,
    text: (n) => 'Arc jumps to ' + n * 2 + ' more enemies and reaches ' + n * 25 + '% farther.',
  },
  split: {
    name: 'Fracture',
    ship: 1,
    max: 2,
    text: (n) => 'Each rail shot sprays ' + 2 * n + ' shards on its first hit.',
  },
  coil: {
    name: 'Storm guard',
    ship: 2,
    max: 2,
    text: (n) => 'While guarding, zap the nearest enemy for ' + 3 * n + ' damage each beat.',
  },
  rear: {
    name: 'Tail guns',
    ship: 2,
    max: 2,
    text: (n) => 'Fire ' + (n === 1 ? 'a rear shot' : 'three rear shots') + ' with every volley.',
  },
};
const modIds = Object.keys(mods);
const rank = (id) => game.build[id] || 0;
const modLabel = (mod) => mod.type || fleet[mod.ship].name;
const cooldownScale = () => 1 - 0.12 * rank('boost');
const pulseTime = () => 5.2 * cooldownScale();
const chainTime = () => 2.45 + 0.6 * rank('chain');
const waveNumber = (n) => String(n).padStart(2, '0');

const rareMods = ['drone', 'heavy', 'echo', 'ward', 'flare', 'split', 'coil'];
for (const id of rareMods) mods[id].rarity = 'Rare';
const rarity = (id) => mods[id].rarity || 'Common';
const drawOne = (options) => options[floor(random() * options.length)];
function rollUpgrades() {
  const pool = modIds.filter((id) => {
    const mod = mods[id];
    return (mod.ship === undefined || mod.ship === player.id) && rank(id) < mod.max;
  });
  const boss = game.wave % 4 === 0;
  const cards = [null, null, null];
  const finishers = pool.filter(matchingRecipe);
  const legends = pool.filter((id) => rarity(id) === 'Legendary');
  // Reserve a matching half before rolling the other slots. A boss round can
  // offer both an evolution and a legendary, but the player still picks one.
  if (finishers.length && (boss || random() < 0.25)) {
    const id = drawOne(finishers);
    cards[mods[id].type === 'Weapon' ? 0 : mods[id].type === 'System' ? 1 : 2] = id;
  }
  const drop =
    game.wave > 2 && legends.length && (boss ? game.dryBosses >= 2 || random() < 0.28 : random() < 0.06);
  if (drop) {
    const options = legends.filter((id) => !cards[mods[id].type === 'Weapon' ? 0 : 1]);
    const id = drawOne(options.length ? options : legends);
    const slot = mods[id].type === 'Weapon' ? 0 : 1;
    cards[cards[slot] ? 2 : slot] = id;
  }
  function deal(slot, allowed, guarantee = false) {
    if (cards[slot]) return;
    const free = pool.filter((id) => !cards.includes(id) && rarity(id) !== 'Legendary');
    let options = free.filter(allowed);
    if (!options.length) options = free;
    const fresh = options.filter((id) => !game.lastOffer.includes(id));
    const rare = options.filter((id) => rarity(id) === 'Rare');
    const common = options.filter((id) => rarity(id) === 'Common');
    if (rare.length && (guarantee || !common.length || random() < (slot === 2 ? 0.4 : 0.21)))
      options = rare;
    else if (common.length) options = common;
    const preferred = options.filter((id) => fresh.includes(id));
    cards[slot] = drawOne(preferred.length ? preferred : options);
  }
  deal(0, (id) => mods[id].type === 'Weapon');
  deal(1, (id) => mods[id].type === 'System');
  const needsRare = boss && !cards.some((id) => id && rarity(id) !== 'Common');
  const signature = (id) => mods[id].ship !== undefined;
  if (needsRare) deal(2, (id) => rarity(id) === 'Rare', true);
  else if (!boss && pool.some(signature)) deal(2, signature);
  else if (random() < 0.6) deal(2, (id) => rank(id));
  else deal(2, () => true);
  return cards;
}
function openUpgrades() {
  cleanInput();
  game.offer = rollUpgrades();
  if (game.offer.some((id) => rarity(id) === 'Legendary')) game.dryBosses = 0;
  else if (game.wave % 4 === 0) game.dryBosses++;
  showUpgrades();
}
function chooseUpgrade(index) {
  if (mode !== 'play' || stopped || !game?.offer?.[index]) return;
  const id = game.offer[index];
  const recipe = matchingRecipe(id);
  if (recipe) game.evolved[recipe.key] = true;
  game.lastOffer = game.offer;
  game.offer = null;
  game.build[id] = rank(id) + 1;
  if (id === 'hull') player.hp++;
  if (id === 'boost') {
    const ratio = cooldownScale() / (cooldownScale() + 0.12);
    player.pulse *= ratio;
    player.cool *= ratio;
    player.wait *= ratio;
  }
  if (id === 'chain' && game.streak) game.chain = chainTime();
  player.immune = max(1, player.immune);
  game.previousBeat = beat;
  player.heavy = rank('heavy');
  cleanInput();
  $('draftPanel').close();
  nextWave();
  game.installed = mods[id].name.toUpperCase() + '  •  LV ' + rank(id);
  syncHud();
  ripple(player.x, player.y, 100 * U, fleet[player.id].color);
  if (recipe || rarity(id) === 'Legendary') {
    const color = recipe ? mint : gold;
    game.installed = (
      recipe ? 'EVOLVED  •  ' + recipe.name : 'LEGENDARY  •  ' + mods[id].name
    ).toUpperCase();
    game.banner = 2;
    ripple(player.x, player.y, 215 * U, color, 0.66, 40);
    blast(player.x, player.y, color, 48, 1.55);
    sound('arc');
  } else sound('item');
}
function bonusShot(x, y, a, damage = 1, origin = null) {
  const speed = 875 * U;
  shots.push({ x, y, a, vx: cos(a) * speed, vy: sin(a) * speed, damage, bonus: true, origin });
}
function bounce(b) {
  if (!b.bounces) return;
  const hitX = (b.x <= 0 && b.vx < 0) || (b.x >= w && b.vx > 0);
  const hitY = (b.y <= 0 && b.vy < 0) || (b.y >= h && b.vy > 0);
  if (!hitX && !hitY) return;
  if (hitX) b.vx *= -1;
  if (hitY) b.vy *= -1;
  b.x = clamp(b.x, 0, w);
  b.y = clamp(b.y, 0, h);
  b.a = atan2(b.vy, b.vx);
  if (evolved('prism')) {
    for (const offset of [-0.32, 0.32]) bonusShot(b.x, b.y, b.a + offset);
  }
  b.bounces--;
  b.bonus = true;
}
function satellite(i) {
  const a = game.t * 2.6 + PI * i;
  return { x: player.x + cos(a) * 50 * U, y: player.y + sin(a) * 50 * U, a };
}
function beatUpgrades() {
  const p = player;
  p.heavy = rank('heavy');
  legendaryBeat();
  for (let i = 0; i < rank('drone'); i++) {
    const d = satellite(i),
      e = closestFoe(d.x, d.y, Infinity);
    if (!e) break;
    if (evolved('choir')) fireLaser(d.x, d.y, e, 2, mint);
    const t = hypot(d.x - e.x, d.y - e.y) / (875 * U);
    bonusShot(d.x, d.y, atan2(e.y + e.vy * t - d.y, e.x + e.vx * t - d.x), 2);
  }
  if (p.guard && rank('coil')) {
    const seen = new Set();
    if (evolved('crown')) radialFire(p.x, p.y, 12, game.t * 2);
    for (let j = 0; j < (evolved('crown') ? 3 : 1); j++) {
      const e = closestFoe(p.x, p.y, Infinity, seen);
      if (!e) break;
      seen.add(e);
      addBeam(p.x, p.y, e.x, e.y, 'arc');
      specialHit(e, 3 * rank('coil'), gold);
    }
  }
}
function tickEcho(dt) {
  const echo = game.echo;
  if (!echo || (echo.beats -= (dt * bpm) / 60) > 0) return;
  const r = echo.radius * min(w, h),
    x = echo.x * w,
    y = echo.y * h;
  ripple(x, y, r, purple, 0.48, 48);
  pulseHit(x, y, r, echo.damage);
  if (evolved('quake')) radialFire(x, y, 18, game.t);
  if (--echo.left === 0) game.echo = null;
  else echo.beats += 1;
}
function drawUpgrades() {
  const p = player;
  if (!p.hp) return;
  if (p.ward) {
    for (let j = 0; j < 6; j++) {
      const a = game.t * 0.6 + (j * TAU) / 6;
      const points = [];
      for (let k of [-0.38, 0, 0.38]) points.push(p.x + cos(a + k) * 40 * U, p.y + sin(a + k) * 40 * U);
      path(points, null, '#ffdb7c', 2.2 * U);
    }
  }
  for (let i = 0; i < rank('drone'); i++) {
    const d = satellite(i);
    c.save();
    c.translate(d.x, d.y);
    c.rotate(d.a);
    glow(0, 0, (19 + thump * 8) * U, ice, 0.75);
    c.scale(U, U);
    poly([0, -10, 7, 0, 0, 10, -7, 0], '#153988', ice, 1.7);
    circle(0, 0, 2.7, '#efffff');
    c.restore();
  }
}
