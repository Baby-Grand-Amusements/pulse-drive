// The routes are projected strips. A shared set of cross-sections drives the
// road, its edge lights, the spectrum arches and the Canvas-only renderer.
let ringWorld, routeRenderer;
const drive = { finger: null, shift: false, x: 0.5, y: 0.5 };
const onRoad = () => mode === 'ride' && !reduce && !studio.open && !jukebox.open;
function releaseDrive() {
  drive.finger = null;
  drive.shift = false;
  drive.x = drive.y = 0.5;
  if ($('roadHint').classList.contains('active')) showThrottle();
}
function showThrottle() {
  const on = drive.finger !== null || drive.shift;
  const label = $('roadHint');
  label.querySelector('span').textContent = on ? 'Boost' : 'Hold to boost';
  label.classList.toggle('active', on);
}
function boostLines(t, k) {
  const R = seed(487);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const cx = w * (0.5 - 0.055 * tour.sway),
    cy = h * 0.35;
  const trail = ['#43e6ff', '#ff59f0', '#bf8bff', '#91c8ff'];
  for (let i = 0; i < 103; i++) {
    const a = TAU * R(),
      z = (R() + t * (0.41 + 0.47 * R())) % 1;
    const r = 0.145 + 0.69 * z * z,
      x = cos(a) * w * r,
      y = sin(a) * h * r;
    const speed = 0.93 - 0.25 * R() * k;
    c.globalAlpha = k * z * 0.62;
    path([cx + x * speed, cy + y * speed, cx + x, cy + y], null, trail[i % 4], U * (0.53 + 1.1 * R()));
  }
  c.restore();
}
const tour = { boost: 0, scene: -1, time: 0, dist: 0, sway: 0, lift: 0 };
function starlight(x, y, r, col, k = 1) {
  if (r < 0.35 || k <= 0) return;
  c.save();
  c.globalAlpha *= clamp(k);
  glow(x, y, r * 2.8, col, 0.62);
  glow(x, y, r * 0.23, '#ffffff', 0.86, r * 1.25);
  glow(x, y, r * 1.4, '#ffffff', 0.85, r * 0.17);
  const a = r * 0.103;
  poly(
    [
      x,
      y - r,
      x + a,
      y - a,
      x + r * 0.79,
      y,
      x + a,
      y + a,
      x,
      y + r,
      x - a,
      y + a,
      x - r * 0.79,
      y,
      x - a,
      y - a,
    ],
    '#fffdff'
  );
  c.restore();
}
function buildPlanet() {
  const n = 512,
    o = surface(n, n),
    q = o.getContext('2d'),
    buffer = q.createImageData(n, n);
  const rng = seed(711),
    values = Float32Array.from({ length: 65536 }, () => rng() - 0.5);
  function cloudy(u, v) {
    const i = floor(u),
      j = floor(v),
      dx = u - i,
      dy = v - j;
    const at = (x, y) => values[((y & 255) << 8) + (x & 255)];
    return lerp(lerp(at(i, j), at(i + 1, j), dx), lerp(at(i, j + 1), at(i + 1, j + 1), dx), dy);
  }
  for (let j = 0, p = 0; j < n; j++)
    for (let i = 0; i < n; i++, p += 4) {
      const x = ((i + 0.5) / n) * 2 - 1,
        y = ((j + 0.5) / n) * 2 - 1,
        r = x * x + y * y;
      if (r > 1) continue;
      const z = sqrt(1 - r);
      const u = atan2(x, z) * 2,
        v = (y - z * 0.24) * 7;
      const eddy = cloudy(u, v) * 0.52 + cloudy(u * 3, v * 3) * 0.24 + cloudy(u * 12, v * 9) * 0.074;
      const lines = v + eddy;
      const band =
        0.61 +
        0.49 * cloudy(u * 0.6, lines * 3) +
        0.26 * cloudy(u * 3, lines * 8) +
        0.16 * cloudy(u * 7, lines * 25) +
        0.09 * cloudy(u * 32, lines * 50);
      const sun = clamp(0.69 * x - 0.58 * y + 0.22 * z + 0.08);
      const twilight = clamp(0.57 * x - 0.54 * y + 0.44 * z + 0.56);
      const light = band * (0.21 * twilight + sun);
      const frost = (1 - z) ** 3 * (0.26 + 1.35 * twilight);
      const rim = (1 - z) ** 12;
      const violet = clamp(0.62 + y * 0.95 + eddy * 0.25);
      buffer.data[p] = 11 + light * (21 + violet * 115) + 165 * sun ** 5 + frost * 86 + rim * 174;
      buffer.data[p + 1] = 4 + light * (208 - 148 * violet) + frost * 193 + rim * 101;
      buffer.data[p + 2] = 28 + light * 223 + 64 * twilight + frost * 246 + rim * 118;
      buffer.data[p + 3] = clamp((1 - r) * 135) * 255;
    }
  q.putImageData(buffer, 0, 0);
  return o;
}
function planet(x, y, r, angle, t) {
  if (!ringWorld) ringWorld = buildPlanet();
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r);
  glow(0, 0, 3.5, '#573bff', 0.77);
  glow(0.51, -0.66, 1.64, '#13cfff', 0.71);
  function rim(front) {
    const colors = ['#669bff', '#48e6ff', '#7488ff', '#a278ff', '#ff86ed', '#ffcfef', '#53d8ff'];
    c.save();
    c.globalCompositeOperation = 'lighter';
    const r = seed(171);
    for (let j = 0; j < 74; j++) {
      const a = 1.31 + j * 0.0143;
      if ((j > 28 && j < 35) || (j > 52 && j < 63)) continue;
      c.globalAlpha = (0.045 + r() ** 2 * 0.55) * (front ? 1 : 0.55);
      c.lineWidth = 0.002 + 0.014 * r();
      c.strokeStyle = colors[floor(j / 11)];
      c.beginPath();
      c.ellipse(0, 0, a, a * 0.18, 0, front ? 0 : PI, front ? PI : TAU);
      c.stroke();
    }
    c.restore();
  }
  rim(false);
  c.drawImage(ringWorld, -1, -1, 2, 2);
  rim(true);
  c.restore();
  starlight(x + r * 0.52, y - r * 0.845, r * (0.13 + 0.044 * thump), '#42d4ff', 0.9);
  starlight(
    x - 1.7 * r * cos(angle),
    y - 1.7 * r * sin(angle),
    r * 0.074,
    '#ff8afa',
    0.71 + 0.27 * sin(2 * t)
  );
}
function routeSky(id, t, k, px, py) {
  const m = min(w, h),
    R = seed(1442);
  c.save();
  c.globalCompositeOperation = 'lighter';
  glow(w * 0.53, h * 0.33, w * 0.56, id === 12 ? '#fc2069' : '#3736ff', 0.46, h * 0.41);
  glow(w * 0.78, h * 0.55, w * 0.51, id === 13 ? '#3d019d' : '#c512e8', 0.35, h * 0.51);
  glow(w * 0.16, h * 0.66, w * 0.49, '#0f50fc', 0.37, h * 0.39);
  for (let i = 0; i < 76; i++) {
    const a = R() * TAU,
      d = (R() + t * 0.045) % 1,
      bright = sin(d * PI);
    const xx = w * (0.54 + cos(a) * d * 0.82),
      yy = h * (0.37 + sin(a) * d * 0.94);
    const radius = m * (0.002 + R() ** 3 * 0.011),
      col = ['#96e1ff', '#ff96e2', '#7d9aff', '#ffdd96'][i % 4];
    if (i % 4 === 0) starlight(xx, yy, radius, col, bright * (0.7 + 0.24 * sin(i + t * 3.6)));
    else {
      c.globalAlpha = bright * (0.19 + high * 0.46);
      const len = m * (0.005 + 0.018 * k) * d;
      path([xx, yy, xx + cos(a) * len, yy + sin(a) * len], null, col, U * 1.25);
    }
  }
  c.globalAlpha = 1;
  // Shooters leave tapered violet, ice and rose tails against the dark sky.
  const trails = ['#8298ff', '#ff86ce', '#73edff'];
  for (let j = 0; j < 6; j++) {
    const v = (0.16 + j * 0.633 + t * (0.121 + 0.023 * j)) % 1;
    const opacity = clamp(sin(PI * v) * 3) * (0.42 + 0.24 * high + 0.24 * k);
    const x = w * ((j % 2 ? 0.13 : 0.64) + 0.385 * (0.74 - v) + sin(j * 53) * 0.069);
    const y = h * ((j % 2 ? 0.41 : 0.14) + 0.21 * (v - 0.5) + 0.131 * cos(j * 14));
    const length = m * (0.094 + 0.075 * sin(j * 25.3) + 0.07 * k);
    const col = trails[j % 3],
      wid = (1.4 + 0.58 * k) * U;
    c.save();
    c.translate(x, y);
    c.rotate(-0.44 - 0.06 * sin(j));
    c.globalAlpha = opacity;
    const tail = gradient(c, 0, 0, length, 0, ['#ffffff', col + 'ac', col + '41', col + '00']);
    poly([0, -wid * 0.61, length, 0, 0, wid * 0.61], tail);
    glow(0, 0, 17 * U, col, 0.89);
    glow(0, 0, 7.1 * U, '#ffffff', 0.94, 3.5 * U);
    c.restore();
  }
  if (id === 11) {
    c.globalCompositeOperation = 'source-over';
    const r = m * (w < h ? 0.157 : 0.139);
    const X = w * (0.202 + 0.035 * cos(0.153 * t) - 0.019 * px),
      Y = (w < h ? h * 0.151 : h * 0.187) + 0.024 * m * sin(0.274 * t) - 0.01 * h * py;
    planet(X, Y, r, -0.348 + 0.055 * sin(t * 0.24), t);
    const a = w * 0.816 - 0.043 * m * sin(t * 0.28),
      b = h * 0.167 + m * 0.068 * cos(0.27 * t),
      radius = m * 0.036;
    glow(a, b, radius * 3.9, '#ee59ff', 0.72);
    c.save();
    c.translate(a, b);
    c.rotate(-1);
    c.drawImage(ringWorld, -radius, -radius, 2 * radius, 2 * radius);
    c.restore();
    const sx =
      w * 0.5 +
      0.043 * min(w, h * 1.85) * cos(0.257 * (tour.dist * 0.34 + t * 0.37) + 0.26 * 26) -
      0.35 * tour.sway * 0.058 * min(w, h * 1.85);
    const sy = h * 0.216 - 0.019 * tour.lift * m;
    c.globalCompositeOperation = 'lighter';
    glow(sx, sy, w * 0.28, '#ff77f7', 0.56 + 0.13 * thump, m * 0.084);
    glow(sx, sy, w * 0.19, '#ff9eff', 0.71, m * 0.012);
    starlight(sx, sy, 0.055 * m, '#68d7ff', 0.88);
  } else if (id === 12) {
    const X = w * 0.5 - m * 0.025 * px,
      Y = h * (w < h ? 0.247 : 0.19) + m * 0.018 * sin(0.28 * t);
    const r = m * ((w < h ? 0.109 : 0.079) + 0.006 * bass + 0.0025 * thump);
    glow(X, Y, r * 6.1, '#ff3927', 0.71);
    glow(X, Y, w * 0.43, '#ff7014', 0.67, r * 0.38);
    c.save();
    c.translate(X, Y);
    c.rotate(t * 0.084);
    for (let i = 0; i < 92; i++) {
      const a = (i * TAU) / 92,
        length = r * (1.22 + spectrum[i] * 0.43);
      const g = i % 4 ? 0.42 : 0.75;
      c.globalAlpha = g;
      path(
        [r * 1.18 * cos(a), r * 1.18 * sin(a), length * cos(a), length * sin(a)],
        null,
        '#ffbf75',
        U * (i % 4 ? 1.1 : 1.9)
      );
    }
    c.globalAlpha = 1;
    circle(0, 0, r * 1.087, null, '#fff3b397', 0.9 * U);
    circle(0, 0, r * 1.9, null, '#ffc46f79', 0.64 * U);
    c.rotate(-t * 0.167);
    for (let j = 0; j < 6; j++) {
      c.rotate(PI / 3);
      const a = r * (j % 2 ? 1.81 : 1.83),
        b = r * (j % 2 ? 0.081 : 0.13);
      poly([0, a - 2 * b, b, a, 0, a + 2 * b, -b, a], '#ff8456', '#ffe7ac', U);
      glow(0, a, r * 0.51, '#ff7127', 0.86);
    }
    c.restore();
    c.globalCompositeOperation = 'source-over';
    const corona = c.createRadialGradient(X, Y, 0.1 * r, X, Y, r);
    for (const [j, col] of [
      [0, '#15072e'],
      [0.81, '#500f3c'],
      [0.96, '#ff6930'],
      [1, '#fff0b2'],
    ])
      corona.addColorStop(j, col);
    circle(X, Y, r, corona, '#fffee2', U);
    starlight(X + 0.91 * r, Y - 0.419 * r, 0.49 * r, '#ffcc59');
  } else {
    glow(w * 0.5, h * 0.4, m * 0.55, '#103eff', 0.65);
    glow(w * 0.5, h * 0.4, w * 0.4, '#a410ff', 0.39 + 0.36 * bass, h * 0.11);
  }
  c.restore();
}

function makeRouteRenderer() {
  const view = surface(2, 2);
  const gl = view.getContext('webgl2', {
    alpha: true,
    antialias: true,
    depth: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  function add(kind, source) {
    const sh = gl.createShader(kind);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  add(
    gl.VERTEX_SHADER,
    `#version 300 es
 layout(location=0) in vec3 screen;
 layout(location=1) in vec2 uv;
 out vec3 coord;
 void main(){
   float z=screen.z;
   coord=vec3(uv,z);
   gl_Position=vec4(screen.xy*z, z-.57, z);
 }`
  );
  add(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 in vec3 coord;
 uniform vec4 sound;
 uniform vec3 travel;
 uniform int style;
 uniform float side;
 out vec4 result;
 vec3 spectral(float u){
  vec3 col=.51+.49*cos(6.2831853*(u+vec3(0.,.666667,.333333)));
  return .032+pow(col,vec3(1.73))*.96;
 }
 float glowLine(float d,float k){return 1./(1.+d*d*k*k);}
 float seam(float f,float width){
  float edge=abs(fract(f+.5)-.5);
  float aa=max(fwidth(f),.0001);
  return (1.-smoothstep(width-aa*.36,width+aa*.64,edge))*min(1.,2.2*width/aa);
 }
 void main(){
  float bass=sound.x,mid=sound.y,treble=sound.z,kick=sound.w;
  float time=travel.x,beat=travel.y,heat=travel.z;
  float z=coord.z;
  float across=coord.x;
  float edge=abs(across);
  float s=coord.y;
  float u=across*.5+.5;
  float tile=s*3.2;
  float lanes=style==12?6.:12.;
  float lane=u*lanes;
  float ridges=seam(lane,.014);
  float joints=seam(tile,.016);
  float rim=abs(edge-.97);
  float whirl=sin(time*.68+.48*z)*.042;
  float lit=pow(.5+.5*cos((s*.625-beat)*6.283185),12.);
  float flash=glowLine(fract(s/3.2+.04)-.5,22.);
  float tint=whirl+.91*(side<0.?1.-u:u)-.037+.023*z;
  vec3 spectralEdge=mix(vec3(.12,.69,1.),vec3(1.,.07,.5),step(0.,across));
  vec3 color=spectral(tint), rgb;
  if(style==11){
   // Opalescent glass panels with a second, moving reflection beneath them.
   float alt=mod(floor(lane)+floor(tile),2.);
   float value=.69+.11*alt+.072*cos(3.14159*tile)+.1*bass;
   float shine=glowLine(z-2.3-sin(time*.66+across*2.)*.6,4.);
   float line=glowLine(fract(lane)-.5,3.);
   rgb=color*(value+.11*line+.18*flash+.105*lit)+vec3(.05,.027,.084);
   rgb=mix(rgb,rgb*vec3(.24,.19,.49),.72*max(ridges,joints));
   rgb+=vec3(.58,.63,.77)*(.35*seam(tile-.036,.014)+.31*seam(lane-.035,.011));
   rgb+=shine*vec3(.27,.28,.31)+.17*color*pow(line,5.);
   rgb+=.23*flash+.12*kick*line*color+seam(s/1.6-.5,.004)*.5;
   rgb+=vec3(.88,.74,1.)*seam(u*78.,.023)*.17*(.52+.48*sin(s*2.+lane*.24));
  }else if(style==12){
   float hue=.078*s+time*.013+u*.57+(side<0.?.58:.1);
   color=spectral(hue);
   spectralEdge=spectral(hue+.08);
   float wires=seam(lane,.04)+.31*seam(lane*5.,.06);
   float wave=glowLine(across-.52*sin(s*2.4+time+side),8.);
   float threads=seam(lane*2.+.3*sin(3.*s+time),.055);
   rgb=color*(.45+.49*wires+.53*threads+.42*wave+.34*flash+.45*lit)+vec3(.035,.017,.09);
   rgb+=(color+.18)*.32*glowLine(fract(lane)-.5,5.);
   rgb+=vec3(.86,.96,1.)*(wires*.63+wave*.27+seam(s*3.2,.018)*.2);
  }else{
   float hue=.097*s+.22*edge+.63+.017*time;
   color=spectral(hue);
   float line=seam(lane*.5,.023);
   float arrowPos=s*.625+.24*edge;
   float mark=seam(arrowPos,.06)+seam(arrowPos-.15,.04);
   float beams=seam(lane*4.,.029);
   float margin=smoothstep(.57,.78,edge);
   rgb=vec3(.022,.011,.106)+color*(.23+.21*edge+.3*margin+.19*beams+.31*joints+.37*line);
   rgb+=vec3(.32,.53,1.)*(ridges*.27+line*.24+beams*.16);
   rgb+=mark*(1.-smoothstep(.35,.37,edge))*(color+.18)*(.42+.44*flash+.28*kick);
   rgb+=margin*(.48*color+vec3(.31,.40,.45))*seam(lane*1.5,.072);
   rgb+=.4*lit*color;
  }
  float border=smoothstep(.902,.918,edge);
  rgb=mix(rgb,vec3(.022,.012,.095),border*.94);
  float highlight=glowLine(rim,62.)+.75*glowLine(edge-.919,185.);
  float blink=.54+.46*cos(6.283185*s*3.2);
  rgb+=spectralEdge*(.6*glowLine(rim,14.)+highlight*(1.+kick*.65));
  rgb+=vec3(.82,.95,1.)*(.97*highlight+.85*blink*glowLine(edge-.948,160.));
  rgb+=pow(edge,7.)*flash*.61+heat*color*.11;
  float fog=smoothstep(4.,21.,z);
  rgb=mix(rgb,vec3(.68,.46,1.)+vec3(.16,.19,.04)*kick,fog*.67);
  float alpha=1.-smoothstep(15.,27.,z);
  result=vec4(min(rgb,vec3(1.))*alpha,alpha);
 }`
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i ? 2 : 3, gl.FLOAT, false, 20, i ? 12 : 0);
  }
  const loc = {};
  for (const name of ['sound', 'travel', 'style', 'side'])
    loc[name] = gl.getUniformLocation(program, name);
  const data = new Float32Array(4000);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  return (strips, id, t, heat, battle) => {
    if (gl.isContextLost()) return false;
    const scale = min(dpr, ((battle ? 1140 : 1610) * pixelQuality) / max(w, h));
    const W = max(2, Math.round(w * scale)),
      H = max(2, Math.round(h * scale));
    if (view.width !== W || view.height !== H) {
      view.width = W;
      view.height = H;
      gl.viewport(0, 0, W, H);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(loc.sound, bass, mid, high, reduce ? 0 : thump);
    gl.uniform3f(loc.travel, t, beat, heat);
    gl.uniform1i(loc.style, id);
    for (const strip of strips) {
      let n = 0;
      for (const p of strip) {
        for (let a = -1; a <= 1; a += 2) {
          data[n++] = ((p.x + a * p.dx) * 2) / w - 1;
          data[n++] = 1 - ((p.y + a * p.dy) * 2) / h;
          data[n++] = p.z;
          data[n++] = a;
          data[n++] = p.z + tour.dist;
        }
      }
      gl.uniform1f(loc.side, strip[0].side);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, n / 5);
    }
    c.drawImage(view, 0, 0, w, h);
    return true;
  };
}

function crossSection(id, t, z, side = 1) {
  const inv = 1 / z,
    dim = min(w, h * 1.85),
    size = min(w, h);
  const sweep = t * 0.52,
    turn = sweep + z * 0.723 - 2.13;
  const drift = tour.sway * 0.058 * dim,
    bob = tour.lift * 0.019 * size;
  const approach = clamp((z - 0.92) * 0.52),
    far = approach * approach * (3 - 2 * approach),
    fade = 1 / (1 + 0.11 * z),
    end = clamp((27 - z) / 12);
  let x, y, dx, dy;
  if (id === 11) {
    const bend = (0.095 + 0.239 * far) * fade * end * min(1, 8.6 * inv);
    x =
      w * 0.5 +
      dim * (bend * sin(turn) + 0.043 * cos(0.257 * t + 0.26 * z)) -
      (0.34 + 0.66 * inv) * drift;
    y =
      h * (0.18 + 0.844 * inv) +
      size *
        fade *
        end *
        (0.051 * cos(turn * 0.74 + 2.36) + 0.029 * sin(0.29 * t + 0.95 * z)) *
        far *
        min(1, 3.2 * inv) -
      bob;
    const bank =
      0.08 * sin(t * 0.73) * min(1, 2 * inv) + (0.17 * far + 0.047) * cos(turn + 0.18) * min(1, 5 * inv);
    dx = min(w * 0.65, h * 1.01) * inv;
    dy = dx * bank;
  } else if (id === 12) {
    const a = sweep * 1.26 + 0.711 * z - 0.2;
    const spread = fade * end;
    x =
      w * 0.5 +
      dim * (0.307 * side * spread * cos(a) + 0.045 * sin(0.34 * t + z * 0.52) * end) -
      drift * inv;
    y =
      h * (0.399 + 0.54 * inv) +
      size * spread * (side * 0.166 * sin(a) + 0.041 * cos(0.42 * t + 0.64 * z)) -
      bob;
    const amp = min(w * 0.19, h * 0.305) * inv * (1 + 0.047 * mid);
    dx = amp * (0.91 - 0.29 * sin(a + 0.24));
    dy = amp * (0.54 * cos(a) * side + 0.17 * sin(z + t));
  } else {
    const angle = sweep * 0.64 + z * 0.44;
    x = w * 0.5 + dim * (0.052 * sin(0.79 * t) + 0.158 * far * sin(angle) * fade) * end - drift;
    y = h * (0.386 + 0.6 * inv) + size * 0.072 * cos(angle) * far * fade - bob;
    dx = min(w * 0.617, h * 0.924) * inv;
    dy = dx * (0.097 * sin(0.53 * t) + 0.091 * far * cos(angle));
  }
  const lean = tour.boost * tour.sway;
  x -= dim * 0.091 * inv * lean;
  y += (x - w * 0.5) * lean * 0.1;
  dy += dx * lean * 0.1;
  return { x, y, dx, dy, z, side };
}
// A turn is sampled more often near the camera for smooth rails on shallow bends.
function sections(id, t, side) {
  const pts = [];
  for (let j = 0; j <= 216; j++) {
    const q = j / 216;
    pts.push(crossSection(id, t, 0.422 + q * 5.16 + q * q * 21.23, side));
  }
  return pts;
}
function canvasRoad(strips, id) {
  const pal = [
    '#ff187f',
    '#ff541e',
    '#ffc523',
    '#adff43',
    '#10ebaf',
    '#22c5ff',
    '#4840ff',
    '#ae2eff',
    '#ff4bea',
  ];
  const z = 3.2 * tour.dist;
  c.save();
  const point = (p, a) => [p.x + p.dx * a, p.y + p.dy * a];
  for (let i = strips[0].length - 1; i > 0; i--)
    for (const strip of strips) {
      const a = strip[i],
        b = strip[i - 1],
        center = (a.z + b.z) * 0.5;
      const row = floor(a.z * 3.2 + z),
        joint = row !== floor(b.z * 3.2 + z);
      const g = gradient(c, ...point(a, -1), ...point(a, 1), a.side === -1 ? [...pal].reverse() : pal);
      c.globalAlpha = clamp((27 - center) / 11) * (0.78 + 0.16 * (row & 1));
      poly([...point(a, -1), ...point(a, 1), ...point(b, 1), ...point(b, -1)], g, g, 0.75);
      if (joint) path([...point(a, -1), ...point(a, 1)], null, '#ffffffa6', U);
    }
  for (const strip of strips)
    for (let j = -5; j <= 5; j++) {
      const rail = [];
      for (const p of strip) rail.push(...point(p, j / 5));
      path(rail, null, abs(j) === 5 ? '#fffaff' : '#faecff85', U * (abs(j) === 5 ? 2.1 : 0.76));
    }
  c.restore();
}
function gates(t, heat) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  const colors = ['#47eeff', '#4e76ff', '#ab4bff', '#ff279a', '#ff573e', '#ffe55e', '#54ffc0'];
  for (let i = 11; i >= 0; i--) {
    const shift = tour.dist / 1.6;
    const z = 0.36 + 1.6 * (i - (shift % 1)),
      n = i + floor(shift);
    if (z < 0.55) continue;
    const p = crossSection(13, t, z),
      r = hypot(p.dx, p.dy) * 0.989,
      theta = atan2(p.dy, p.dx);
    const col = colors[n % 7],
      width = max(0.74, r * 0.006);
    const light = clamp((18 - z) / 9) * clamp((z - 0.55) * 1.6);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(theta);
    c.globalAlpha = light;
    c.scale(1, clamp((h / w) * 1.47, 0.68, 1.55));
    function shell(radius, color, width, alpha) {
      c.globalAlpha = light * alpha;
      c.beginPath();
      c.arc(0, 0, radius, PI, TAU);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
    shell(r, col, width * 14, 0.065 + 0.054 * thump);
    shell(r, col, width * 5, 0.24);
    shell(r, col, width * 2.6, 0.92);
    shell(r, '#dbffff', width * 0.79, 0.77);
    shell(r * 0.94, col, width * 0.62, 0.8);
    shell(r * 1.39, col, width * 0.57, 0.33);
    const segments = i < 4 ? 76 : 38;
    c.beginPath();
    for (let j = 0; j <= segments; j++) {
      const a = PI * (1 + j / segments),
        x = cos(a),
        y = sin(a);
      const m = ((j * 76) / segments + n * 6) % 88;
      const length = 1.081 + 0.24 * spectrum[m] + 0.045 * thump + 0.071 * heat;
      c.moveTo(x * r * 1.044, y * r * 1.044);
      c.lineTo(x * r * length, y * r * length);
    }
    c.globalAlpha = light * 0.78;
    c.lineWidth = width * 1.7;
    c.strokeStyle = col;
    c.stroke();
    c.globalAlpha = light;
    for (const k of [-1, 1]) {
      glow(k * r, 0, 0.28 * r, col, 0.79);
      if (i < 5) starlight(k * r * 0.71, -r * 0.704, r * 0.073, col, 0.82);
    }
    c.restore();
  }
  c.restore();
}
function railLights(id, t, strips, heat) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const strip of strips)
    for (const sign of [-1, 1]) {
      const col = sign > 0 ? '#ff1b9d' : '#12bfff';
      const pts = [];
      for (let j = 0; j < strip.length; j += 2) {
        const p = strip[j];
        if (p.z > 16) break;
        pts.push(p.x + sign * p.dx * 0.978, p.y + sign * p.dy * 0.978);
      }
      c.globalAlpha = 0.105 + 0.044 * thump;
      path(pts, null, col, 8 * U);
      c.globalAlpha = 0.08;
      path(pts, null, col, 18 * U);
      c.globalAlpha = 1;
      // A stream of small stars hangs just beyond each shoulder.
      if (id !== 13) {
        const R = seed(2847 + id * 31 + sign * 13 + (strip[0].side + 1) * 79);
        for (let j = 0; j < 44; j++) {
          const d = (R() + tour.dist * 0.099) % 1,
            shift = R() * 0.47 + 0.05,
            rise = R() * 0.315;
          const z = 0.69 + 7.35 * (1 - d),
            p = crossSection(id, t, z, strip[0].side);
          const x = p.x + sign * p.dx * (1 + shift),
            y = p.y + sign * p.dy - p.dx * rise;
          if (x < 0 || x > w || y < 0 || y > h) continue;
          const amt = clamp(d * 1.1) * clamp((1 - d) * 14);
          const rad =
            min(w, h) * (0.004 + 0.008 * (0.5 + 0.5 * sin(t * 4.75 + j * 11))) * (1 + heat * 0.32) * amt;
          if (j % 5 === 0) starlight(x, y, rad, col, amt * 0.85);
          else {
            glow(x, y, rad, col, amt * 0.79);
            glow(x, y, rad * 0.35, '#ffffff', amt);
          }
        }
      }
      const shift = tour.dist * 1.25;
      for (let i = 1; i <= 18; i++) {
        const z = 0.42 + 0.8 * (i - (shift % 1));
        if (z < 0.69) continue;
        const p = crossSection(id, t, z, strip[0].side),
          j = floor(shift) + i;
        const x = p.x + sign * p.dx * 0.974,
          y = p.y + sign * p.dy * 0.974;
        const r = clamp(p.dx * 0.089, 1, 69) * (0.74 + 0.38 * spectrum[j % 60] + 0.24 * heat);
        if (x < -r || y < -r || x > w + r || y > h + r) continue;
        glow(x, y, r, col, 0.64);
        if (j % 2 === 0) starlight(x, y, r * 0.49, col, 0.95);
        else glow(x, y, r * 0.44, '#ffffff', 0.89, r * 0.072);
      }
    }
  c.restore();
}
function route(id, t, battle, heat, px, py) {
  const reset = tour.scene !== id || tour.time > t || t - tour.time > 0.43;
  const dt = reset ? 0 : clamp(t - tour.time, 0, 0.11);
  if (reset) {
    tour.scene = id;
    tour.dist = 0;
    tour.sway = 0;
    tour.lift = 0;
  }
  tour.time = t;
  const pushing = !battle && onRoad() && (drive.finger !== null || drive.shift);
  tour.boost = battle || studio.open || reset ? 0 : lerp(tour.boost, pushing ? 1 : 0, 1 - exp(-5 * dt));
  if (pushing) {
    px = drive.x;
    py = drive.y;
  }
  heat = max(heat, tour.boost);
  // Integrate speed rather than multiplying the absolute clock by a changing BPM.
  tour.dist +=
    dt *
    clamp(bpm / 150, 0.6, 1.6) *
    (1.56 + 0.38 * bass + 0.46 * thump + 1.29 * heat + tour.boost * 1.22);
  tour.sway = lerp(tour.sway, clamp(px * 2 - 1, -1, 1), 1 - exp(-3.5 * dt));
  tour.lift = lerp(tour.lift, clamp(py * 2 - 1, -1, 1), 1 - exp(-3.5 * dt));
  const time = tour.dist * 0.34 + t * 0.37;
  routeSky(id, t, heat, tour.sway, tour.lift);
  const roads = [sections(id, time, 1)];
  if (id === 12) roads.push(sections(id, time, -1));
  if (id === 13) gates(time, heat);
  try {
    if (routeRenderer === undefined) routeRenderer = makeRouteRenderer();
    if (!routeRenderer || !routeRenderer(roads, id, t, heat, battle)) canvasRoad(roads, id);
  } catch (err) {
    console.warn('Using canvas road renderer', err.message);
    routeRenderer = null;
    canvasRoad(roads, id);
  }
  railLights(id, time, roads, heat);
  if (tour.boost > 0.01) boostLines(tour.dist, tour.boost);
}
