const bossPortraits = [];
let lastBossPaint = -100;
function syncBossHud() {
  const b = game.boss;
  $('boss').hidden = !b;
  if (!b) {
    setText('wave', 'Wave ' + waveNumber(game.wave));
    return;
  }
  setText('wave', (game.practice >= 0 ? 'Practice' : waveNumber(game.wave)) + ' · ' + b.style.name);
  $('boss').style.setProperty('--boss', b.style.color);
  $('bossLife').firstElementChild.style.width = clamp(b.hp / b.full) * 100 + '%';
  const meter = $('bossBeat'),
    charge = b.charge;
  const count = b.count % 4;
  for (let i = 0; i < 4; i++) meter.children[i].classList.toggle('hit', i === count);
  const status = b.dead
    ? 'Clear'
    : charge
    ? charge.active
      ? 'Dodge'
      : 'Lock ' + (charge.at - b.count)
    : 'Phase ' + (b.phase === 1 ? 'I' : 'II');
  if (meter.lastElementChild.textContent !== status) meter.lastElementChild.textContent = status;
  meter.classList.toggle('locked', !!charge);
}
function openBossRoom() {
  $('roomShip').textContent = fleet[pilotId].name + '  ·  ' + fleet[pilotId].skill;
  $('bossRoom').showModal();
  $('bossList').firstElementChild.focus({ preventScroll: true });
  $('bossRoom').scrollTop = 0;
  lastBossPaint = -100;
  drawBossRoom(performance.now());
}
function practiceBoss(id) {
  $('bossRoom').close();
  begin(id);
}
function bossRoomKeys(e) {
  const key = e.code;
  if (key === 'Tab' || key === 'Escape' || key === 'Space' || key === 'Enter') return;
  e.preventDefault();
  if (e.repeat) return;
  const buttons = [...$('bossList').children],
    at = buttons.indexOf(document.activeElement);
  const digit = key.match(/^(?:Digit|Numpad)([1-4])$/);
  if (digit) practiceBoss(+digit[1] - 1);
  if (key.startsWith('Arrow')) {
    const back = key === 'ArrowLeft' || key === 'ArrowUp';
    buttons[at === -1 ? 0 : (at + (back ? 3 : 1)) % 4].focus();
  }
}
function drawBossRoom(time) {
  if (time - lastBossPaint < 42) return;
  lastBossPaint = time;
  const t = reduce ? 0 : time * 0.001;
  const main = c;
  try {
    for (const [id, art] of bossPortraits.entries()) {
      const style = bosses[id],
        rng = seed(33 + id * 147);
      c = art.getContext('2d');
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.fillStyle = '#080820';
      c.fillRect(0, 0, 260, 214);
      glow(130, 112, 183, style.glow, 0.46);
      for (let j = 0; j < 104; j++) {
        c.globalAlpha = 0.3 + rng() * 0.68;
        circle(rng() * 260, rng() * 214, 0.3 + rng() * 0.9, j % 4 ? '#ffffff' : style.color);
      }
      c.save();
      c.translate(130, 111);
      c.rotate(t * (id % 2 ? -0.12 : 0.12));
      c.globalAlpha = 0.39;
      c.setLineDash([2, 5]);
      circle(0, 0, 94, null, style.color, 1.4);
      c.setLineDash([34, 15, 4, 14]);
      circle(0, 0, 87, null, style.color, 1.6);
      c.restore();
      c.globalAlpha = 1;
      bossArt({
        id,
        style,
        x: 130,
        y: 111 + sin(t * 1.8 + id) * 3,
        r: 62,
        rot: t * 0.57,
        heading: 0.43 + 0.1 * sin(t),
        phase: 1,
        beatFlash: exp(-5 * ((t * 2.5) % 1)),
      });
    }
  } finally {
    c = main;
  }
}
for (const [id, style] of bosses.entries()) {
  const card = document.createElement('button');
  card.className = 'bossCard';
  card.style.setProperty('--boss', style.color);
  card.innerHTML =
    '<span class="bossThumb"><canvas width="520" height="428" aria-hidden="true"></canvas><small>Wave ' +
    waveNumber((id + 1) * 4) +
    '</small></span>' +
    '<span class="bossText"><strong>' +
    style.name +
    '</strong><b>' +
    style.pattern +
    '</b><span>' +
    style.tip +
    '</span></span>';
  card.onclick = () => practiceBoss(id);
  bossPortraits.push(card.querySelector('canvas'));
  $('bossList').appendChild(card);
}
$('bosses').onclick = openBossRoom;
$('exitBosses').onclick = () => $('bossRoom').close();
$('moreBosses').onclick = () => {
  menu();
  openBossRoom();
};
