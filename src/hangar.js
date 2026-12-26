const hangar = $('hangar'),
  portraits = [];
let draftShip = pilotId,
  hangarStamp = -1;
function initFlightHUD() {
  const craft = fleet[player.id];
  $('hud').style.setProperty('--hull', craft.color);
  $('skillIcon').setAttribute('href', '#i-' + craft.icon);
  $('skill').title = craft.skill + ' (Shift) · ' + craft.move;
  $('skill').setAttribute('aria-label', craft.skill + ' · ' + craft.move);
}
function showHull() {
  setText('hull', fleet[pilotId].name);
  $('chooseShip').style.setProperty('--hull', fleet[pilotId].color);
}
function pickShip(id, focus = false) {
  draftShip = id;
  const craft = fleet[id];
  hangar.style.setProperty('--chosen', craft.color);
  for (const [index, card] of [...$('roster').children].entries()) {
    card.setAttribute('aria-pressed', String(index === id));
    if (focus && index === id) card.focus({ preventScroll: true });
  }
  setText('equip', 'Equip ' + craft.name);
}
function openHangar() {
  if (hangar.open || !(mode === 'title' || mode === 'over')) return;
  hangar.showModal();
  pickShip(pilotId, true);
  hangarStamp = -1;
  drawHangar(performance.now());
}
function closeHangar() {
  hangar.close();
  lastFrame = performance.now();
  wake();
}
function equipShip() {
  pilotId = draftShip;
  save('pilot', String(pilotId));
  showHull();
  closeHangar();
  if (mode === 'over') {
    setText('acceptText', 'Play as ' + fleet[pilotId].name);
    $('accept').focus({ preventScroll: true });
  }
}
function drawHangar(time) {
  if (hangarStamp >= 0 && time - hangarStamp < 32) return;
  hangarStamp = time;
  const t = reduce ? 0 : time * 0.001;
  for (const [i, art] of portraits.entries()) {
    const width = art.clientWidth,
      height = art.clientHeight;
    if (!width || !height) continue;
    const scale = min(2, devicePixelRatio || 1);
    if (art.width !== Math.round(width * scale) || art.height !== Math.round(height * scale)) {
      art.width = Math.round(width * scale);
      art.height = Math.round(height * scale);
    }
    toCanvas(art.getContext('2d'), width, height, scale, () => {
      const rnd = seed(180 + i),
        k = min(w, h),
        C = fleet[i].color,
        E = fleet[i].engine;
      c.fillStyle = gradient(c, 0, 0, 0, h, ['#05081c', '#100e30', '#0a0c23']);
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'lighter';
      const x = w * 0.532,
        y = h * 0.5;
      glow(x, y, w * 0.88, E, 0.51, h * 0.95);
      for (let j = 0; j < 88; j++) {
        const u = rnd() * w,
          v = rnd() * h,
          r = rnd() ** 3 * k * 0.005 + 0.28;
        c.globalAlpha = 0.48 + 0.25 * sin(t * 1.3 + j * 2.7);
        circle(u, v, r, j % 2 ? '#b1bcff' : C);
      }
      c.globalAlpha = 0.8;
      const r = k * 0.396;
      for (const radius of [r, r * 0.9, r * 0.68]) circle(x, y, radius, null, C + '4b', 0.8);
      c.save();
      c.translate(x, y);
      c.rotate(t * 0.12);
      for (let j = 0; j < 72; j++) {
        c.rotate(PI / 36);
        path(
          [0, r * 0.934, 0, r * (j % 6 ? 0.963 : 1.02)],
          null,
          C + (j % 6 ? '57' : 'bc'),
          j % 6 ? 0.87 : 1.55
        );
      }
      for (let j = 0; j < 3; j++) {
        c.rotate(TAU / 3);
        c.strokeStyle = C;
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(0, 0, r, 0.14, 0.56);
        c.stroke();
      }
      c.restore();
      for (let j = 0; j < 21; j++) {
        const f = (rnd() + t * 0.21) % 1,
          u = w * (1.2 - f * 1.45),
          v = h * (rnd() - 0.34 + f * 0.56);
        path([u, v, u - w * 0.073, v + h * 0.056], null, C + '42', 1.1);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      ship(
        x,
        y + sin(t * 1.75 + i) * 0.017 * h,
        -0.5 + sin(0.8 * t + i) * 0.047,
        k * 0.332,
        t,
        0.77,
        true,
        i
      );
    });
  }
}
for (const [i, hull] of fleet.entries()) {
  const card = document.createElement('button');
  card.className = 'fighter';
  card.dataset.ship = i;
  card.style.setProperty('--tint', hull.color);
  card.innerHTML =
    '<div class="portrait"><canvas aria-hidden="true"></canvas><i>0' +
    (i + 1) +
    '</i><span>✓</span></div>' +
    '<div class="spec"><b>' +
    hull.name +
    '</b><small>' +
    hull.weapon +
    '</small>' +
    '<div class="skillInfo"><svg><use href="#i-' +
    hull.icon +
    '"/></svg>' +
    hull.skill +
    '<em>' +
    hull.delay +
    's</em></div>' +
    '<p>' +
    hull.move +
    '</p><p class="bonus"><strong>On beat</strong> ' +
    hull.bonus +
    '.</p></div>';
  portraits.push(card.querySelector('canvas'));
  card.onclick = () => pickShip(i);
  $('roster').appendChild(card);
}
$('chooseShip').onclick = $('swapShip').onclick = openHangar;
$('exitHangar').onclick = closeHangar;
$('equip').onclick = equipShip;
hangar.oncancel = (e) => {
  e.preventDefault();
  closeHangar();
};
$('skill').onpointerdown = (e) => {
  e.preventDefault();
  useSkill();
};
$('skill').onclick = (e) => {
  if (e.detail === 0) useSkill();
};
showHull();
