// Movement and weapon direction are independent. With no aim input the
// targeting computer takes over, including on a keyboard-only run.
const keys = new Set();
const mouse = { x: 0, y: 0, held: false, active: false, until: 0 };
const aimModes = ['free', 'trackpad', 'auto'];
let aimMode = get('aim', 'free');
if (!aimModes.includes(aimMode)) aimMode = 'free';
let oneThumb = get('touch', 'twin') === 'single';
let touchUI = matchMedia('(pointer: coarse)').matches;
let leftStick = null,
  rightStick = null;
const pad = { x: 0, y: 0, ax: 0, ay: 0, buttons: 0 };
// Standard Gamepad API button indices, packed into one mask for edge detection.
const padButtons = {
  confirm: 1 << 0,
  pulse: 1 << 4,
  skill: 1 << 5,
  pause: 1 << 9,
  previous: (1 << 12) | (1 << 14),
  next: (1 << 13) | (1 << 15),
};

function cleanInput() {
  keys.clear();
  mouse.held = mouse.active = false;
  leftStick = rightStick = null;
  pad.x = pad.y = pad.ax = pad.ay = 0;
}

function pointMouse(x, y) {
  mouse.x = x;
  mouse.y = y;
  mouse.active = aimMode !== 'auto' || mouse.held;
  mouse.until = game.t + 0.85;
}

// Size the controls for a thumb, independently of the arena's world scale.
function stickRadius() {
  return clamp(min(w, h) * 0.09, 36, 54);
}

function startStick(id, x, y) {
  const move = oneThumb || x < w / 2;
  if (move ? leftStick : rightStick) return;
  const stick = { id, x, y, dx: 0, dy: 0 };
  if (move) leftStick = stick;
  else rightStick = stick;
  mouse.active = false;
}

function slideStick(id, x, y) {
  const stick = [leftStick, rightStick].find((s) => s?.id === id);
  if (!stick) return;
  const dx = x - stick.x,
    dy = y - stick.y;
  const reach = stickRadius();
  const scale = reach / max(reach, hypot(dx, dy));
  stick.dx = dx * scale;
  stick.dy = dy * scale;
  // Carry the base along on a long swipe, so reversing needs only one radius.
  stick.x = x - stick.dx;
  stick.y = y - stick.dy;
}

function releaseStick(id) {
  if (leftStick?.id === id) leftStick = null;
  if (rightStick?.id === id) rightStick = null;
}

function moveDirection() {
  if (leftStick) {
    const r = stickRadius();
    return stickVector(leftStick.dx / r, leftStick.dy / r, 0.12);
  }
  const x = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
  const y = Number(keys.has('KeyS')) - Number(keys.has('KeyW'));
  return x || y ? [x, y] : [pad.x, pad.y];
}

function aimDirection(p) {
  // Let the targeting computer take over between short trackpad swipes.
  if (aimMode === 'trackpad' && !mouse.held && game.t >= mouse.until) mouse.active = false;
  const x =
    Number(keys.has('ArrowRight') || keys.has('KeyL')) -
    Number(keys.has('ArrowLeft') || keys.has('KeyJ'));
  const y =
    Number(keys.has('ArrowDown') || keys.has('KeyK')) - Number(keys.has('ArrowUp') || keys.has('KeyI'));
  if (rightStick && hypot(rightStick.dx, rightStick.dy) > stickRadius() * 0.12)
    return [rightStick.dx, rightStick.dy];
  if (pad.ax || pad.ay) return [pad.ax, pad.ay];
  if (x || y) return [x, y];
  if (mouse.active) return [mouse.x - p.x, mouse.y - p.y];
  return [0, 0];
}

// Radial dead zone avoids drift without snapping diagonal shots to the axes.
function stickVector(x, y, deadZone = 0.18) {
  const length = hypot(x, y);
  if (length <= deadZone) return [0, 0];
  const scale = clamp((length - deadZone) / (1 - deadZone)) / length;
  return [x * scale, y * scale];
}

function readPad(device) {
  const axes = device?.axes;
  if (!axes || axes.length < 4) {
    pad.x = pad.y = pad.ax = pad.ay = pad.buttons = 0;
    return 0;
  }
  [pad.x, pad.y] = stickVector(axes[0], axes[1]);
  [pad.ax, pad.ay] = stickVector(axes[2], axes[3]);
  if (pad.ax || pad.ay) mouse.active = false;
  let down = 0;
  for (let i = 0; i < 16; i++) if (device.buttons[i]?.pressed) down |= 1 << i;
  const pressed = down & ~pad.buttons;
  pad.buttons = down;
  return pressed;
}

function drawAim(p, color) {
  if (!p.manual && !p.cyclone) return;
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.a);
  const d = 39 * U;
  path([d, -5 * U, d + 8 * U, 0, d, 5 * U], null, '#060522', 5 * U);
  path([d, -5 * U, d + 8 * U, 0, d, 5 * U], null, color, 2.5 * U);
  c.restore();
}

function flightHint() {
  if (touchUI) return oneThumb ? 'DRAG ANYWHERE  •  AUTO AIM' : 'LEFT SIDE TO MOVE  •  RIGHT TO AIM';
  const aim = { free: 'MOUSE TO AIM', trackpad: 'GLIDE TO AIM', auto: 'AUTO AIM' };
  return 'WASD TO MOVE  •  ' + aim[aimMode] + '  •  Q TO SWITCH';
}

function drawSticks() {
  const radius = stickRadius();
  const inset = min(w * 0.23, 144);
  const bottom = min(h * 0.39, max(152, h * 0.23));
  function drawStick(stick, aim) {
    const tint = aim ? '#ff86cf' : ice;
    if (!stick && (!touchUI || game.t > 4 || game.practice >= 0 || game.finished)) return;
    c.save();
    if (stick) {
      c.translate(stick.x, stick.y);
      circle(0, 0, radius + 5, '#06092559', tint + 'aa', 1.5);
      path([0, 0, stick.dx, stick.dy], null, tint + '77', 3);
      circle(stick.dx, stick.dy, radius * 0.42, tint + '99', tint, 2);
    } else {
      // A short cue, not a fixed hit target. The stick starts at first contact.
      c.globalAlpha = 0.84 * clamp(4 - game.t);
      c.translate(aim ? w - inset : inset, h - bottom);
      c.setLineDash([4, 5]);
      circle(0, 0, radius, '#070627a6', tint + 'cc', 1.5);
      c.setLineDash([]);
      circle(0, 0, aim ? 11 : 5, aim ? null : tint, tint, 2);
      for (let i = 0; i < 4; i++) {
        c.rotate(PI / 2);
        path(aim ? [8, 0, 16, 0] : [12, -4, 16, 0, 12, 4], null, tint, 2);
      }
      lettering(aim ? 'AIM' : 'MOVE', 0, radius + 15, 13, tint, true);
    }
    c.restore();
  }
  drawStick(leftStick, false);
  if (!oneThumb) drawStick(rightStick, true);
}

function drawCrosshair() {
  c.save();
  c.translate(mouse.x, mouse.y);
  const size = clamp(U, 0.8, 1.4);
  c.scale(size, size);
  circle(0, 0, 9, '#080c2e4d', '#080c2e', 3);
  circle(0, 0, 9, null, '#b6ffff', 1.3);
  circle(0, 0, 1.8, '#fff');
  for (let i = 0; i < 4; i++) {
    c.rotate(PI / 2);
    path([6, 0, 14, 0], null, '#060522', 4);
    path([6, 0, 14, 0], null, ice, 2);
  }
  c.restore();
}
