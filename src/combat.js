const keys = new Set(),
  mouse = { x: 0, y: 0, held: false };
let leftStick = null,
  rightStick = null;
let game,
  player,
  enemies,
  shots,
  hostile,
  sparks,
  pickups,
  ripples,
  popups,
  record = Number(get('best', 0)) || 0;
function cleanInput() {
  keys.clear();
  mouse.held = false;
  leftStick = null;
  rightStick = null;
}
function freshGame(practice = -1) {
  cleanInput();
  enemies = [];
  shots = [];
  hostile = [];
  sparks = [];
  pickups = [];
  ripples = [];
  popups = [];
  game = {
    practice,
    wave: practice >= 0 ? 4 * practice + 3 : 0,
    build: {},
    evolved: {},
    dryBosses: 0,
    beats: 0,
    slow: 0,
    novaKills: 0,
    novas: [],
    offer: null,
    lastOffer: [],
    echo: null,
    kills: 0,
    score: 0,
    combo: 1,
    streak: 0,
    bestStreak: 0,
    heat: 0,
    tier: 0,
    beams: [],
    accent: false,
    chain: 0,
    t: 0,
    shake: 0,
    damage: 0,
    previousBeat: null,
    hitDelay: 0,
    finished: 0,
    oldRecord: record,
  };
  player = {
    id: pilotId,
    wait: 0,
    guard: 0,
    warnAt: -1,
    tail: [],
    x: w / 2,
    y: h / 2,
    vx: 0,
    vy: 0,
    r: 11 * U,
    a: -PI / 2,
    hp: pilotId === 2 ? 4 : 3,
    immune: 2,
    pulse: 0,
    cool: 0,
    rapid: 0,
    spread: 0,
    shield: 0,
    fire: 0,
    heavy: 0,
    volley: 0,
  };
  initFlightHUD();
  nextWave();
  syncHud();
}
function nextWave() {
  game.wave++;
  game.installed = '';
  player.ward = rank('ward');
  const n = game.wave,
    boss = n % 4 === 0;
  game.boss = null;
  game.transition = 0;
  game.toSpawn = boss ? 0 : min(25 + 4 * n, 68);
  game.delay = 0;
  game.banner = 1.5;
  game.wait = 0;
  game.waveTime = 0;
  if (boss) summonBoss(n);
  else squad(true);
}
function spawn(kind, x, y, size = 1) {
  let speed = 1 + min(0.75, (game.wave - 1) * 0.055),
    r = [34, 19, 23, 15, 58][kind] * size * U;
  if (x === undefined) {
    for (let i = 0; i < 12; i++) {
      const edge = floor(random() * 4),
        p = rand(0.05, 0.95);
      x = edge === 0 ? -r : edge === 2 ? w + r : w * p;
      y = edge === 1 ? -r : edge === 3 ? h + r : h * p;
      if (hypot(x - player.x, y - player.y) > min(w, h) * 0.4) break;
    }
  }
  const a = atan2(player.y - y, player.x - x) + rand(-0.36, 0.36);
  const v = ([98, 144, 103, 219, 80][kind] + rand(-9, 16)) * U * speed * (size < 1 ? 1.49 : 1);
  const e = {
    x,
    y,
    kind,
    size,
    r,
    life: 0,
    a,
    rot: rand(0, TAU),
    v,
    vx: cos(a) * v,
    vy: sin(a) * v,
    spin: rand(-1.5, 1.5),
    id: floor(rand(1, 25)),
    hp: [size === 1 ? 4 : 1, 2, 4, 1, 95][kind],
    cd: rand(1.25, 2.5),
    flash: 0,
  };
  enemies.push(e);
  return e;
}
function squad(initial = false) {
  const num = min(game.toSpawn, initial ? 8 : floor(rand(4, 6.7) + min(2, game.wave * 0.28)));
  for (let j = 0; j < num; j++) {
    let p = random(),
      kind = p < 0.23 ? 0 : p < 0.38 && game.wave > 1 ? 2 : p < 0.56 ? 3 : 1;
    if (initial && j < 2) kind = j;
    if (game.wave === 1 && !initial && j === 2 && game.waveTime > 3) kind = 2;
    spawn(kind);
    game.toSpawn--;
  }
  game.delay = max(1.02, 1.65 - 0.074 * game.wave);
}
function blast(x, y, col, n, force = 1) {
  const lim = min(n, 610 - sparks.length);
  for (let i = 0; i < lim; i++) {
    const a = rand(0, TAU),
      v = rand(48, 430) * U * force,
      d = rand(0.19, 0.65);
    sparks.push({
      x,
      y,
      vx: cos(a) * v,
      vy: sin(a) * v,
      d,
      life: d,
      col: i % 5 === 0 ? '#fff5e9' : col,
      width: rand(1.2, 3.5) * U,
    });
  }
}
function ripple(x, y, r, col, life = 0.43, str = 22) {
  if (ripples.length > 11) ripples.shift();
  ripples.push({ x, y, max: r, col, r: 0, age: 0, life, str: str * U });
}
function label(x, y, text, col, d = 0.85) {
  popups.push({
    x: clamp(x, 65 * U, w - 65 * U),
    y: clamp(y, 60 * U, h - 25 * U),
    text,
    col,
    life: d,
    d,
  });
}
function kill(e) {
  if (e.dead) return;
  e.dead = true;
  game.kills++;
  if (rank('nova') && ++game.novaKills >= 8) {
    game.novaKills = 0;
    game.novas.push({ x: e.x, y: e.y });
  }
  game.streak++;
  game.bestStreak = max(game.bestStreak, game.streak);
  const level = milestones.indexOf(game.streak);
  if (level > 0) {
    game.tier = level;
    if (e.kind !== 4) celebrate(e.x, e.y, level);
    label(player.x, player.y - 55 * U, game.streak + ' KILLS', library[level].color, 1.2);
  }
  game.chain = chainTime();
  game.combo = min(10, 1 + floor(game.streak / 4));
  const base = [e.size === 1 ? 160 : 65, 100, 240, 80, 2500][e.kind] * game.combo;
  const value = Math.round(base * (1 + rank('chain') / 10));
  game.score += value;
  const col = [purple, hot, gold, '#ff493d', hot][e.kind],
    boss = e.kind === 4;
  blast(e.x, e.y, col, boss ? 115 : 20, boss ? 2.4 : 1);
  ripple(e.x, e.y, e.r * 2.5, col, 0.36);
  game.shake = max(game.shake, boss ? 12 : 2);
  if (game.hitDelay <= 0 || boss) {
    sound(boss ? 'pulse' : 'hit', (e.x / w) * 2 - 1);
    game.hitDelay = 0.046;
  }
  if (e.x >= 0 && e.x <= w && e.y >= 0 && e.y < h) label(e.x, e.y - e.r, '+' + value, col, 0.62);
  if (e.kind === 0 && e.size === 1) {
    for (let i of [-1, 1]) {
      const piece = spawn(0, e.x, e.y, 0.49),
        a = e.a + i * rand(0.5, 1.24);
      piece.vx = cos(a) * piece.v;
      piece.vy = sin(a) * piece.v;
    }
  }
  if (boss) {
    e.charge = null;
    celebrate(e.x, e.y, game.tier, true);
    if (e.style) ripple(e.x, e.y, 280 * U, e.style.color, 0.72, 50);
    hostile.length = 0;
    for (let z of enemies) {
      if (!z.dead) {
        z.dead = true;
        blast(z.x, z.y, hot, 14);
      }
    }
  }
  if ((game.kills % 11 === 6 || boss) && pickups.length < 4) {
    const kind =
      boss && player.hp < 4 + rank('hull')
        ? 'repair'
        : ['spread', 'rapid', 'shield', player.hp < 3 + rank('hull') ? 'repair' : 'spread'][
            floor(random() * 4)
          ];
    pickups.push({ x: clamp(e.x, 30 * U, w - 30 * U), y: clamp(e.y, 48 * U, h - 48 * U), kind, t: 9 });
  }
}
function collect(p) {
  if (evolved('jackpot')) {
    radialFire(player.x, player.y, 12, player.a);
    game.score += 500 * game.combo;
    label(p.x, p.y - 58 * U, '+' + 500 * game.combo, gold);
  }
  if (p.kind === 'repair') player.hp = min(5 + rank('hull'), player.hp + 1);
  else player[p.kind] = (p.kind === 'shield' ? 7 : 9) + 2 * rank('haul');
  sound('item');
  blast(p.x, p.y, ice, 22);
  label(player.x, player.y - 30 * U, p.kind === 'repair' ? '+1 LIFE' : p.kind.toUpperCase(), ice, 1.2);
  ripple(player.x, player.y, 90 * U, ice);
}
function hurt() {
  if (player.immune > 0 || player.shield > 0 || player.guard > 0 || game.finished) return;
  if (player.ward) {
    player.ward = 0;
    if (evolved('reversal')) reversal();
    player.immune = 1.25;
    ripple(player.x, player.y, 135 * U, gold);
    label(player.x, player.y - 42 * U, 'BLOCKED', gold);
    sound('item');
    return;
  }
  player.hp--;
  game.combo = 1;
  game.streak = 0;
  game.tier = 0;
  game.chain = 0;
  game.accent = false;
  game.shake = 11;
  game.damage = 0.4;
  sound('hurt');
  blast(player.x, player.y, ice, 50, 1.3);
  ripple(player.x, player.y, 175 * U, ice);
  player.immune = 2.25;
  player.pulse = 0;
  for (let b of hostile) if (hypot(b.x - player.x, b.y - player.y) < 135 * U) b.dead = true;
  if (player.hp === 0) {
    game.finished = 0.8;
    blast(player.x, player.y, hot, 68, 1.75);
    cleanInput();
  }
}
function pulse() {
  if (mode !== 'play' || stopped || game.offer || game.finished || player.pulse > 0) return;
  const onBeat = onDownbeat(),
    r = min(w, h) * (onBeat ? 0.61 : 0.405);
  player.pulse = pulseTime();
  player.immune = max(0.45, player.immune);
  ripple(player.x, player.y, r, onBeat ? ice : purple, 0.55, 74);
  blast(player.x, player.y, ice, 70, 1.8);
  game.shake = 7;
  sound('pulse');
  if (onBeat) label(player.x, player.y - 40 * U, 'ON BEAT!', ice, 1.1);
  const damage = (onBeat ? 13 : 6) + 4 * rank('power');
  pulseHit(player.x, player.y, r, damage);
  if (rank('echo'))
    game.echo = {
      x: player.x / w,
      y: player.y / h,
      radius: r / min(w, h),
      beats: 1,
      damage: damage / 2,
      left: rank('echo'),
    };
}
function pulseHit(x, y, r, damage) {
  for (let e of enemies.slice())
    if (!e.dead && hypot(e.x - x, e.y - y) < r + e.r) {
      e.hp -= damage;
      e.flash = 0.13;
      if (e.hp <= 0) kill(e);
    }
  hostile = hostile.filter((b) => hypot(b.x - x, b.y - y) > r);
}
function moveShip(dt) {
  const p = player;
  for (let k of ['pulse', 'immune', 'fire', 'rapid', 'spread', 'shield', 'cool', 'guard'])
    p[k] = max(0, p[k] - dt);
  let dx = Number(keys.has('KeyD')) - Number(keys.has('KeyA')),
    dy = Number(keys.has('KeyS')) - Number(keys.has('KeyW'));
  if (leftStick) {
    dx = leftStick.dx / (40 * U);
    dy = leftStick.dy / (40 * U);
  }
  const craft = fleet[p.id];
  const speed = (craft.speed * U) / max(1, hypot(dx, dy)),
    ease = 1 - exp(-dt * 17);
  p.vx = lerp(p.vx, dx * speed, ease);
  p.vy = lerp(p.vy, dy * speed, ease);
  p.x = clamp(p.x + p.vx * dt, 17 * U, w - 17 * U);
  p.y = clamp(p.y + p.vy * dt, 17 * U, h - 17 * U);
  const prev = p.tail.at(-1);
  if (!prev || game.t - prev.t > 0.014) p.tail.push({ x: p.x, y: p.y, t: game.t });
  while (p.tail.length > 1 && p.tail[0].t < game.t - 0.33) p.tail.shift();
  let ax = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft')),
    ay = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
  if (mouse.held) {
    ax = mouse.x - p.x;
    ay = mouse.y - p.y;
  }
  if (rightStick) {
    ax = rightStick.dx;
    ay = rightStick.dy;
  }
  let firing = !!(ax || ay);
  const shotSpeed = craft.velocity * U;
  if (!firing) {
    let target,
      dist = Infinity;
    for (let e of enemies) {
      if (
        e.dead ||
        e.x < -e.r * 0.51 ||
        e.y < -e.r * 0.51 ||
        e.x > w + e.r * 0.51 ||
        e.y > h + e.r * 0.51
      )
        continue;
      const d = hypot(e.x - p.x, e.y - p.y) - e.r * 0.8;
      if (d < dist) {
        dist = d;
        target = e;
      }
    }
    if (target) {
      const travel = dist / shotSpeed;
      ax = target.x + target.vx * travel - p.x;
      ay = target.y + target.vy * travel - p.y;
      firing = true;
    }
  }
  if (firing) p.a = atan2(ay, ax);
  else if (dx || dy) p.a = atan2(dy, dx);
  if (firing && p.fire <= 0) {
    p.fire = (craft.interval * (p.rapid ? 0.56 : 1)) / (1 + 0.18 * rank('tempo'));
    sound('shot', p.x / w - 0.5);
    const pattern = p.id === 2 ? [0, 0.205, -0.205] : [0];
    p.volley++;
    if (rank('wings') && p.volley % (5 - rank('wings')) === 0) pattern.push(0.29, -0.29);
    if (rank('rear')) pattern.push(PI);
    if (rank('rear') === 2) pattern.push(PI - 0.21, PI + 0.21);
    if (p.spread) {
      const angle = p.id === 2 ? 0.365 : 0.18;
      pattern.push(angle, -angle);
    }
    if (game.accent) {
      pattern.push(0.085, -0.085);
      game.accent = false;
    }
    for (let delta of pattern) {
      const a = p.a + delta;
      shots.push({
        x: p.x + cos(a) * 14 * U,
        y: p.y + sin(a) * 14 * U,
        damage: (p.id === 1 ? 2 : 1) + p.heavy,
        bonus: !!p.heavy,
        bounces: rank('bank'),
        passed: p.id === 1 ? new Set() : null,
        vx: cos(a) * shotSpeed,
        vy: sin(a) * shotSpeed,
        a,
      });
    }
    p.heavy = 0;
  }
}
function fireAt(e, a, speed) {
  const v = speed * U;
  hostile.push({ x: e.x, y: e.y, vx: cos(a) * v, vy: sin(a) * v, a, r: 5.5 * U });
}
function moveEnemies(dt, cross, clockStep = dt) {
  const p = player;
  for (const e of enemies) {
    if (e.dead) continue;
    e.life += dt;
    e.flash -= dt;
    e.cd -= dt;
    const x = p.x - e.x,
      y = p.y - e.y,
      d = hypot(x, y) || 1,
      a = atan2(y, x);
    if (e.kind === 4) {
      bossStep(e, dt, cross, a, clockStep);
    } else if (e.kind === 0) {
      e.rot += dt * e.spin;
      if (e.life > 1) {
        if ((e.x < e.r && e.vx < 0) || (e.x > w - e.r && e.vx > 0)) e.vx *= -1;
        if ((e.y < e.r && e.vy < 0) || (e.y > h - e.r && e.vy > 0)) e.vy *= -1;
      }
      if (e.life > 8) {
        e.vx = lerp(e.vx, cos(a) * e.v, dt * 1.5);
        e.vy = lerp(e.vy, sin(a) * e.v, dt * 1.5);
      }
    } else {
      let turn = 0,
        approach = 1;
      if (e.kind === 1) turn = sin(4 * e.life + e.id) * 0.53;
      if (e.kind === 2) {
        if (d < 245 * U && e.x > 25 && e.x < w - 25 && e.y > 25 && e.y < h - 25) {
          turn = 1.26;
          approach = 0.78;
        }
        if (e.cd <= 0 && cross) {
          fireAt(e, a, 243);
          e.cd = 1.65;
        }
      }
      if (e.kind === 3) approach = 0.9 + thump * 0.54;
      e.a = a + turn;
      const response = e.kind === 3 ? 2.4 : 5;
      e.vx = lerp(e.vx, cos(e.a) * e.v * approach, dt * response);
      e.vy = lerp(e.vy, sin(e.a) * e.v * approach, dt * response);
    }
    if (e.dead) continue;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (p.guard > 0 && e.kind !== 4 && d < e.r + 46 * U) {
      specialHit(e, 9, fleet[p.id].color);
    } else if (hypot(p.x - e.x, p.y - e.y) < e.r * 0.83 + p.r) {
      hurt();
      if (e.kind !== 4) {
        e.dead = true;
        blast(e.x, e.y, hot, 12);
      }
    }
  }
}
function projectiles(dt) {
  for (const b of shots) {
    if (b.seek > 0) steerBolt(b, dt);
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.bounces) bounce(b);
    for (let e of enemies) {
      if (e.dead || e === b.origin || b.passed?.has(e)) continue;
      if ((b.x - e.x) ** 2 + (b.y - e.y) ** 2 < (e.r + 5 * U) ** 2) {
        e.hp -= b.damage;
        if (e.kind === 4 && game.streak) game.chain = chainTime();
        e.flash = 0.08;
        if (e.hp <= 0) kill(e);
        else blast(b.x, b.y, fleet[player.id].color, 4, 0.5);
        if (b.passed) {
          if (!b.passed.size && rank('split')) {
            for (let j = 1; j <= rank('split'); j++) {
              bonusShot(b.x, b.y, b.a + j * 0.53, 1, e);
              bonusShot(b.x, b.y, b.a - j * 0.53, 1, e);
            }
          }
          b.passed.add(e);
          if (b.passed.size < 3) continue;
        }
        b.dead = true;
        break;
      }
    }
  }
  const hostileStep = game.slow > 0 ? dt * 0.25 : dt;
  for (const b of hostile) {
    b.x += b.vx * hostileStep;
    b.y += b.vy * hostileStep;
    if (b.dead || reflectShot(b)) continue;
    if (hypot(b.x - player.x, b.y - player.y) < player.r + b.r) {
      b.dead = true;
      hurt();
    }
  }
  const inBounds = (b) => !b.dead && b.x >= -40 && b.y >= -40 && b.x <= w + 40 && b.y <= h + 40;
  shots = shots.filter(inBounds);
  hostile = hostile.filter(inBounds);
  enemies = enemies.filter((e) => !e.dead);
  for (let p of pickups) {
    p.t -= dt;
    const d = hypot(p.x - player.x, p.y - player.y);
    if (d < 110 * U * (1 + rank('haul'))) {
      p.x += (player.x - p.x) * dt * 7;
      p.y += (player.y - p.y) * dt * 7;
    }
    if (d < 29 * U) {
      collect(p);
      p.t = 0;
    }
  }
  pickups = pickups.filter((p) => p.t > 0);
}
// Pauses, preview screens and fresh playback can move the audio clock
// independently of combat. Start a fresh warning window on return.
function resetCombatBeat() {
  if (!game) return;
  game.previousBeat = null;
  const b = game.boss;
  if (b?.charge && !b.charge.active) b.charge.at = b.count + 2;
}
function consumeCombatBeat() {
  const previous = game.previousBeat;
  game.previousBeat = beatPosition;
  if (previous === null) return false;
  const elapsed = floor(beatPosition) - floor(previous);
  if (elapsed <= 0) return false;

  const b = game.boss;
  const releaseDue = b?.charge && !b.charge.active && b.count + elapsed >= b.charge.at;
  // A single boundary counts even if the fractional phase increased. Only
  // release a lock in the downbeat window, and never start a late warning.
  if (elapsed === 1 && beat <= 0.5 && (!releaseDue || onDownbeat())) return true;
  // Advance the pattern without replaying missed attacks on recovery.
  game.beats += elapsed;
  if (b && !b.dead && game.waveTime >= 1.25) {
    b.count += elapsed;
    b.charge = null;
  }
  return false;
}
function update(dt) {
  if (game.offer) return;
  game.t += dt;
  game.banner -= dt;
  game.shake *= exp(-dt * 11);
  game.damage = max(0, game.damage - dt);
  for (let a of sparks) {
    a.life -= dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.vx *= 1 - 3 * dt;
    a.vy *= 1 - 3 * dt;
  }
  for (let a of popups) {
    a.life -= dt;
    a.y -= dt * 48 * U;
  }
  for (let a of ripples) {
    a.age += dt;
    a.r = a.max * (1 - (1 - a.age / a.life) ** 2);
  }
  sparks = sparks.filter((a) => a.life > 0);
  ripples = ripples.filter((a) => a.age < a.life);
  popups = popups.filter((a) => a.life > 0);
  if (game.finished) {
    game.finished -= dt;
    if (game.finished <= 0) endRun();
    return;
  }
  const cross = consumeCombatBeat();
  game.delay -= dt;
  game.hitDelay -= dt;
  if (!game.transition) game.chain -= dt;
  game.beams = game.beams.filter((b) => (b.ttl -= dt) > 0);
  game.heat = lerp(game.heat, clamp(game.streak / milestones[3]), 1 - exp(-dt * (game.tier ? 6 : 2.4)));
  if (cross && game.tier === 3) game.accent = true;
  game.waveTime += dt;
  if (game.chain < 0) {
    game.combo = 1;
    game.streak = 0;
    game.tier = 0;
    game.accent = false;
  }
  if (game.toSpawn > 0 && game.delay <= 0 && cross) squad();
  if (game.boss && !game.boss.dead && game.delay <= 0 && cross) {
    spawn(1);
    game.delay = 2.9;
  }
  game.slow = max(0, game.slow - dt);
  tickNovas();
  tickEcho(dt);
  if (cross) beatUpgrades();
  moveShip(dt);
  moveEnemies(game.slow > 0 ? dt * 0.25 : dt, cross, dt);
  projectiles(dt);
  if (!game.toSpawn && !enemies.length && !game.finished) {
    if (!game.transition) {
      game.transition = 1.8;
      if (game.streak) game.chain = chainTime();
      if (!game.boss) celebrate(w * 0.5, h * 0.32, game.tier);
      game.score += game.wave * 500;
      hostile.length = 0;
      sound('item');
    }
    game.transition -= dt;
    if (game.transition <= 0) {
      game.transition = 0;
      if (game.practice >= 0) endRun();
      else if (game.wave % 2 === 0) openUpgrades();
      else nextWave();
    }
  }
}
function lettering(text, x, y, size, col, bold = false) {
  c.save();
  c.translate(x, y);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = (bold ? '900 ' : '700 ') + size + 'px ' + (bold ? 'Orbitron' : 'Oxanium');
  if (bold) c.transform(1, 0, -0.14, 1, 0, 0);
  c.lineWidth = size * 0.18;
  c.strokeStyle = '#090325';
  c.strokeText(text, 0, 0);
  c.fillStyle = col;
  c.fillText(text, 0, 0);
  c.restore();
}
function drawBattle(t) {
  arena(t);
  const craft = fleet[player.id];
  c.save();
  if (!reduce) c.translate(rand(-1, 1) * game.shake * U, rand(-1, 1) * game.shake * U);
  if (game.boss && !game.boss.dead) drawBossField(game.boss);
  c.globalCompositeOperation = 'lighter';
  for (let j = 1; j < player.tail.length; j++) {
    const a = player.tail[j - 1],
      b = player.tail[j],
      k = clamp(1 - (game.t - a.t) / 0.33);
    if (hypot(a.x - b.x, a.y - b.y) < 0.18) continue;
    c.globalAlpha = 0.36 * k;
    path([a.x, a.y, b.x, b.y], null, craft.engine, k * 19 * U);
    c.globalAlpha = 0.86 * k;
    path([a.x, a.y, b.x, b.y], null, craft.color, k * 4 * U);
    if (game.heat > 0.15 && !reduce) {
      const angle = atan2(b.y - a.y, b.x - a.x) + PI / 2;
      const size = game.heat * U * (6 + sin(k * PI) * 10 + thump * 5);
      const dx = cos(angle) * size,
        dy = sin(angle) * size;
      for (let side of [-1, 1])
        path(
          [a.x + dx * side, a.y + dy * side, b.x + dx * side, b.y + dy * side],
          null,
          side > 0 ? hot : gold,
          k * U * 2.3
        );
    }
  }
  c.globalAlpha = 1;
  for (let a of ripples) {
    c.globalAlpha = (1 - a.age / a.life) * 0.85;
    circle(a.x, a.y, a.r, null, a.col, a.str > 40 * U ? 4 * U : 1.6 * U);
    if (a.str > 40 * U) {
      circle(a.x, a.y, a.r * 0.93, null, ice, 1.3 * U);
      circle(a.x, a.y, a.r * 0.8, null, ice, 0.9 * U);
    }
  }
  for (let a of sparks) {
    c.globalAlpha = a.life / a.d;
    path([a.x, a.y, a.x - a.vx * 0.055, a.y - a.vy * 0.055], null, a.col, a.width);
  }
  c.globalAlpha = 1;
  for (let b of shots) {
    glow(b.x, b.y, (b.reflected ? 23 : 16) * U, b.bonus ? '#7bff9d' : craft.color, 0.58);
    const ends = [b.x, b.y, b.x - b.vx * 0.024, b.y - b.vy * 0.024];
    path(
      ends,
      null,
      b.bonus ? '#65ffb1' : b.reflected ? ice : craft.engine,
      (b.passed || b.reflected ? 8 : 5) * U
    );
    path(ends, null, '#e0ffff', 2.25 * U);
  }
  c.globalCompositeOperation = 'source-over';
  for (let a of pickups) {
    c.save();
    c.translate(a.x, a.y);
    glow(0, 0, 46 * U, '#42ffa8', 0.58);
    const r = U * (14 + 2 * sin(t * 7));
    circle(0, 0, r, '#072937', '#6affa9', 2 * U);
    lettering({ repair: '+', rapid: 'R', spread: 'S', shield: '◆' }[a.kind], 0, 1, 18 * U, '#94ffcb');
    if (a.t < 4) {
      c.beginPath();
      c.arc(0, 0, r + 4 * U, -PI / 2, -PI / 2 + (a.t / 4) * TAU);
      c.strokeStyle = ice;
      c.stroke();
    }
    c.restore();
  }
  for (let e of enemies) {
    if (e.kind === 2 && e.cd < 0.45) {
      circle(e.x, e.y, e.r * 1.32, null, gold + '8a', 1.4 * U);
      const a = atan2(player.y - e.y, player.x - e.x);
      path([e.x, e.y, e.x + cos(a) * 53 * U, e.y + sin(a) * 53 * U], null, gold + '94', 2 * U);
    }
    if (e.kind === 0) rock(e.x, e.y, e.r, e.rot, e.id);
    else if (e.kind === 4) bossArt(e);
    else foe(e.x, e.y, e.r, e.a, e.kind, t);
    if (e.flash > 0) glow(e.x, e.y, e.r * 1.6, '#fffaff', e.flash * 6);
  }
  for (let b of hostile) {
    glow(b.x, b.y, 23 * U, '#ff3617', 0.96);
    circle(b.x, b.y, b.r * 1.25, '#ff5727', '#ffdb3d', 1.6 * U);
    circle(b.x, b.y, b.r * 0.6, '#fffcd2');
  }
  drawSkills(t);
  drawUpgrades();
  drawRelics();
  if (player.hp > 0) {
    const p = player;
    if (p.immune > 0 || p.shield > 0) {
      const col = p.shield ? '#67ffb1' : ice;
      circle(p.x, p.y, U * (29 + 2 * sin(t * 9)), col + '1e', col, 1.7 * U);
      circle(p.x, p.y, 34 * U, null, col + '75', U);
    }
    if (mouse.held) {
      circle(mouse.x, mouse.y, 11 * U, null, ice, 1.6 * U);
      circle(mouse.x, mouse.y, 2 * U, ice);
    }
    glow(p.x, p.y, 57 * U, craft.engine, 0.55);
    circle(p.x, p.y, 22 * U, '#040426b8');
    ship(p.x, p.y, p.a, 23 * U, t, 0.56 + hypot(p.vx, p.vy) / (420 * U), false, p.id);
  }
  for (let l of popups) {
    c.globalAlpha = clamp(l.life * 3.7);
    lettering(l.text, l.x, l.y, 16 * U, l.col);
  }
  c.globalAlpha = 1;
  c.restore();
  if (game.damage > 0 && !reduce) {
    const grad = c.createRadialGradient(w / 2, h / 2, h * 0.32, w / 2, h / 2, hypot(w, h) * 0.55);
    grad.addColorStop(0, '#ff105100');
    grad.addColorStop(1, '#ff1051ae');
    c.globalAlpha = game.damage * 1.65;
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 1;
  }
  if ((game.banner > 0 || game.transition > 0) && !game.finished) {
    c.globalAlpha = clamp((game.transition || game.banner) * 2.1);
    const txt = game.transition
      ? 'WAVE CLEAR'
      : game.boss
      ? game.boss.style.name.toUpperCase()
      : 'WAVE ' + String(game.wave).padStart(2, '0');
    lettering(txt, w * 0.5, h * 0.32, 38 * U, game.boss ? game.boss.style.color : '#f2fdff', true);
    lettering(
      game.transition
        ? game.practice >= 0
          ? 'BOSS DEFEATED'
          : '+' + game.wave * 500 + (game.wave % 2 === 0 ? '   •   UPGRADE READY' : '')
        : game.boss
        ? game.boss.style.cue.toUpperCase()
        : game.wave === 1
        ? matchMedia('(pointer:coarse)').matches
          ? 'DRAG LEFT SIDE TO MOVE  •  AUTO-FIRE'
          : 'WASD TO MOVE  •  AUTO-FIRE'
        : game.installed || 'MULTIPLIER ×' + game.combo,
      w * 0.5,
      h * 0.32 + 37 * U,
      16 * U,
      ice
    );
    c.globalAlpha = 1;
  }
  for (let stick of [leftStick, rightStick]) {
    if (!stick) continue;
    const d = min(1, (46 * U) / (hypot(stick.dx, stick.dy) || 1));
    circle(stick.x, stick.y, 54 * U, '#0b133f80', '#afffff88', 1.5);
    circle(stick.x + stick.dx * d, stick.y + stick.dy * d, 20 * U, '#82edff91', ice);
  }
}
function setText(id, t) {
  if ($(id).textContent !== t) $(id).textContent = t;
}
function syncHud() {
  const color = library[game.tier].color;
  $('heatHud').style.setProperty('--accent', color);
  $('heatMeter').firstElementChild.style.transform =
    'scaleX(' + clamp(game.streak / milestones[3]) + ')';
  setText('chainValue', 'Streak ' + game.streak);
  setText('nextLevel', game.tier === 3 ? 'MAX' : '/ ' + milestones[game.tier + 1]);
  setText('score', num(game.score));
  setText('combo', game.combo > 1 ? '×' + game.combo : '');
  if ($('ships').dataset.lives !== String(player.hp)) {
    $('ships').dataset.lives = player.hp;
    $('ships').innerHTML = player.hp > 5 ? '<i></i> ×' + player.hp : '<i></i>'.repeat(player.hp);
  }
  syncBossHud();
  $('pulse').style.setProperty('--pct', 100 * (1 - player.pulse / pulseTime()) + '%');
  $('pulse').classList.toggle('cool', player.pulse > 0);
  $('pulse').style.color = !player.pulse && onDownbeat() ? '#fff' : '';
  $('skill').style.setProperty(
    '--pct',
    (player.cool ? 100 * (1 - player.cool / player.wait) : 100) + '%'
  );
  $('skill').classList.toggle('cool', player.cool > 0);
  $('skill').classList.toggle('perfect', !player.cool && onDownbeat());
  setText('skillKey', player.cool ? Math.ceil(player.cool) + 's' : 'Shift');
  setText('skillName', player.guard ? 'Guard ' + Math.ceil(player.guard) + 's' : fleet[player.id].skill);
  setText(
    'power',
    ['spread', 'rapid', 'shield']
      .filter((k) => player[k] > 0)
      .map((k) => k + ' ' + Math.ceil(player[k]) + 's')
      .join('   ')
  );
}
