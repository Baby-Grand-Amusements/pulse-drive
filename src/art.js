// Layered vector artwork. All coordinates are local to each craft.
function vectorShip(x, y, a, r, t, boost = 1, hero = false) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r / 50, r / 50);
  c.globalCompositeOperation = 'lighter';
  glow(-24, 0, 84, '#0077ff', 0.65);
  for (let k = -1; k <= 1; k++) {
    const sy = k * 21,
      sx = k === 0 ? -23 : -34;
    const len =
      (hero ? (k === 0 ? 228 : 151) : k === 0 ? 61 : 42) * boost * (0.99 + 0.048 * sin(35 * t + k));
    const g = gradient(c, sx, sy, sx - len, sy, ['#eaffff', '#00eaff', '#0069ff8a', '#700dff00']);
    glow(sx - len * 0.27, sy, len * 0.88, '#0091ff', 0.58, 16);
    poly([sx, sy - 5, sx - len, sy - 1, sx, sy + 6], g);
    path([sx, sy, sx - len * 0.85, sy], null, g, 2);
    glow(sx, sy, 22, '#0feaff');
    if (hero)
      for (let n = 0; n < 6; n++) {
        const p = (t * 1.2 + 0.41 * n + k * 0.19 + 1) % 1,
          dy = sy + sin(n * 8 + k) * 9;
        path(
          [sx - p * len, dy, sx - p * len - lerp(8, 52, p), dy],
          null,
          n % 2 ? '#27deff8a' : '#458cff80',
          0.4 + (n % 2)
        );
      }
  }
  c.globalCompositeOperation = 'source-over';
  c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    poly([30, 0, 4, 20, -27, 32, -51, 46, -38, 12, -24, 2], '#0a1855', '#50f7ff', 2.4);
    poly([20, 8, -27, 31, -48, 43, -16, 15], '#2888ff', '#69fcff', 1.2);
    poly([-47, 42, -35, 15, -24, 8, -19, 17], '#141e82', '#3aa2fe', 1);
    poly([-47, 40, -30, 17, -40, 17], '#69efff');
    poly([-32, 24, -39, 17, -12, 9, 7, 9], '#101445', '#a0fdff', 1.3);
    path([-33, 21, -10, 13], null, '#ff40cd', 2);
    path([-32, 28, -25, 25, -17, 22], null, '#e2ffff', 1.4);
    poly([56, 0, -23, 16, -36, 7, -13, 0], s < 0 ? '#d2ffff' : '#5395f6', '#65fdff', 2);
    poly([51, 0, -25, 13, -13, 4], s < 0 ? '#3d84ef' : '#135be4');
    poly([-13, 6, -34, 13, -24, 3, 5, 0], '#181f75', '#48caff', 1);
    poly([-3, 3, -17, 10, -26, 7, 6, 0], '#42b9ff');
    poly([-27, 0, -39, 7, -35, 0], '#a5faff');
    path([51, 0, -19, 0], null, '#e8ffff', 1.6);
    c.restore();
  }
  poly([25, 0, 6, -7, -12, 0, 6, 7], '#070930', '#051749', 2.6);
  poly([21, 0, 6, -4, -5, 0, 6, 4], '#fc27b6', '#ff9af1', 1.4);
  path([17, 0, 4, -1, -3, 0], null, '#fffaff', 1.3);
  c.globalCompositeOperation = 'lighter';
  glow(5, 0, 16, '#ff176d', 0.7);
  glow(54, 0, 13, ice, 0.95);
  for (let s of [-1, 1]) {
    glow(-34, s * 21, 14, '#08f9ff', 1);
    glow(-50, s * 45, 9, '#16daff', 0.9);
  }
  c.restore();
}
function rock(x, y, r, a, id = 1, color = purple) {
  const R = seed(182 + id * 733);
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r / 50, r / 50);
  c.lineJoin = 'round';
  glow(0, 0, 101, color, 0.37);
  let hull = [],
    inner = [],
    edges = [];
  const sides = 9 + (id % 3);
  for (let j = 0; j < sides; j++) {
    let b = (TAU * (j + R() * 0.42)) / sides,
      l = 39 + R() * 15;
    hull.push([cos(b) * l, sin(b) * l]);
    edges.push(...hull.at(-1));
    b += 0.26;
    l = 17 + R() * 17;
    inner.push([cos(b) * l - 4, sin(b) * l - 5]);
  }
  poly(edges, '#10092e', color + '38', 7);
  const face = (pts) =>
    poly(
      pts.flat(),
      color + ['0c', '15', '2c', '47', '1a', '06'][floor(R() * 6)],
      color + 'b9',
      r < 32 ? 2 : 1.1
    );
  for (let j = 0; j < sides; j++) {
    let k = (j + 1) % sides;
    face([hull[j], inner[j], hull[k]]);
    face([hull[k], inner[j], inner[k]]);
    if (j % 2 === 1) face([inner[j - 1], inner[j], inner[k]]);
  }
  path([...inner[0], ...inner[4], ...inner[6], ...inner[0]], null, color + 'c0', 1.1);
  poly(edges, null, color, r < 32 ? 3.3 : 2);
  path([...hull[sides - 3], ...hull[sides - 2], ...hull[sides - 1], ...hull[0]], null, '#ebcaff', 1);
  for (let j = 0; j < sides; j += 3) glow(...hull[j], 10, color, 0.85);
  c.restore();
}
function foe(x, y, r, a, kind, t) {
  const col = kind === 2 ? gold : kind === 3 ? '#ff503e' : hot;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r / 24, r / 24);
  c.lineJoin = 'round';
  glow(0, 0, 60, col, 0.55);
  if (kind === 2) {
    poly([26, 0, 0, -21, -20, 0, 0, 21], '#3c1526', col, 2.5);
    poly([13, 0, 0, -11, -13, 0, 0, 11], '#ff9138', '#ffecb8', 1.6);
    for (let s of [-1, 1]) path([4, s * 25, -21, s * 15, -27, s * 4], null, col, 2);
  } else if (kind === 3) {
    for (let s of [-1, 1]) poly([24, 0, -21, s * 16, -12, 0], '#570d41', col, 2.7);
    path([4, 0, -20, 0], null, '#ffae69', 3);
  } else {
    for (let s of [-1, 1]) {
      c.save();
      c.scale(1, s);
      poly([15, 2, -14, 1, -22, 13, 1, 16, 16, 26, 12, 11, 21, 6], '#44083f', col, 2.3);
      poly([-21, 13, -5, 8, 1, 16], '#9f0f61', col, 1.25);
      poly([14, 23, 4, 10, 12, 11], '#ff1888', '#ff85bd', 0.9);
      path([13, 11, -4, 8, -12, 1], null, '#ff62a7', 1.25);
      c.restore();
    }
    poly([20, 0, 0, -10, -12, 0, 0, 10], '#220429', '#ff3384', 2);
    poly([12, 0, 0, -5, -4, 0, 0, 5], '#ff365d', '#ffbed3', 1.7);
  }
  glow(3, 0, 21, col, 0.9);
  circle(3, 0, 2.8 + sin(t * 9) * 0.6, '#fff7d5');
  c.restore();
}
function star(x, y, r, color) {
  glow(x, y, r * 2.7, color, 0.72);
  const k = r * 0.11;
  poly(
    [
      x - r,
      y,
      x - k,
      y - k,
      x,
      y - r * 1.3,
      x + k,
      y - k,
      x + r,
      y,
      x + k,
      y + k,
      x,
      y + r * 1.3,
      x - k,
      y + k,
    ],
    color
  );
  circle(x, y, r * 0.12, '#ffffff');
}
