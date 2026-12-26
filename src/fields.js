// Pixel effects share one WebGL surface. Only the background feeds the next frame.
const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 res;
uniform vec4 music;
uniform vec4 action;
uniform vec4 impact;
uniform sampler2D trail, noiseMap, analysis;
uniform float time, stepSize;
uniform int scene;
out vec4 pixel;
#define PI 3.14159265
#define TAU 6.2831853
#define low music.x
#define mid music.y
#define hi music.z
#define kick music.w
#define heat action.x
#define t time
float band(float p){return texture(analysis,vec2(clamp(p,0.,1.),.25)).r;}
float wave(float p){return texture(analysis,vec2(fract(p),.75)).r*2.-1.;}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float noise(vec2 p){return texture(noiseMap,(p+.5)/256.).r;}
vec3 hue(float x){return .56+.44*cos(x+vec3(0.,4.19,2.09));}
float soft(float x){return 1./(1.+x*x);}
vec3 ringColor(float temp){
 return mix(vec3(1.,.235,.045),vec3(1.,.92,.67),clamp(temp,0.,1.));
}
// View the back of the disk above the shadow, the near edge below it.
vec3 eclipse(vec2 xy){
 vec2 p=rot(-.21+.095*sin(.31*t))*(xy+.034*action.yz);
 float r=length(p)+.0001, rad=.181+.014*low+.006*kick;
 float a=atan(p.y,p.x);
 float horizon=r-rad;
 float phi=a+.23*sin(a*2.+t*.32);
 vec3 lens=vec3(.56,.12,.04)*soft(horizon*21.)+vec3(.09,.055,.25)*soft(horizon*5.);
 lens+=vec3(1.,.74,.42)*soft(horizon*480.)*.86;
 lens+=vec3(.97,.30,.06)*soft((horizon-.019)*210.)*.44;
 float bend=exp(-p.x*p.x*13.);
 float z=p.y+.022+.012*sin(.62*t);
 float line=z/(.18+.047*sin(t*.48));
 float d=length(vec2(p.x,line));
 float az=atan(line,p.x);
 float ring=exp(-pow(abs(horizon-.046)*19.,1.18));
 float back=ring*smoothstep(-.075,.14,p.y);
 float bottom=ring*(1.-smoothstep(-.17,-.04,p.y))*.30;
 float b=clamp(back+bottom,0.,1.);
 float nearSide=(1.-smoothstep(-.1,.04,z));
 float v= (1.-smoothstep(.22,.86,d))*smoothstep(.15,.295,d);
 float dr=mix(d,.20+abs(horizon)*2.9,b);
 float speed=t*(.94+.29/(dr+.1));
 vec2 tc=vec2(dr*110.,sin(az-speed)*2.+cos(az-speed)*3.);
 float gas=noise(tc*vec2(.55,.34))*.46+noise(tc*vec2(1.6,.8))*.33+noise(tc*vec2(4.1,2.8))*.21;
 float dust=(.22+gas*gas*1.7)*(.72+.28*sin(350.*dr+gas*5.));
 float plume=(v*(.29+.97*nearSide)+b*1.23);
 float streak=soft((z+.031*bend)*150.)*(1.-smoothstep(.28,.91,abs(p.x)));
 float light=(plume+streak*.65)*(.16+dust*1.9)*(.82+low*.38);
 vec3 col=lens+ringColor(light*.6)*light;
 col+=vec3(1.,.23,.035)*soft((z+.042)*19.)*(.5+.27*mid)*exp(-abs(p.x)*2.);
 col*=smoothstep(-.009,.002,horizon);
 float front=smoothstep(.05,.27,-line)*(1.-smoothstep(.23,.84,d));
 col+=ringColor(.65)*front*(.32+1.13*dust);
 col+=vec3(1.,.44,.12)*soft((z+.075)*85.)*bend*.39;
 col+=vec3(.19,.30,.76)*soft((horizon-.015)*150.)*(.33+.7*band(abs(sin(phi*4.))));
 float star=noise(vec2(cos(a),sin(a))*(r-.019/r)*680.+2.*t);
 col+=smoothstep(.935,.997,star)*(.6+hi)*smoothstep(.18,.4,r)*vec3(.7,.78,1.);
 return col;
}
// Feedback advection. Pitch bands steer different swirls. Ship pulses refract the wake.
vec3 liquid(vec2 p,vec2 uv,vec2 aspect){
 float r=length(p), a=atan(p.y,p.x);
 float dt=stepSize;
 vec2 flow=vec2(sin(p.y*9.+t*.81)+.5*cos(p.x*12.+t),cos(p.x*8.-t*.94)+.55*sin(p.y*14.-t));
 vec2 q=rot((.25*cos(t*.59)+.53*sin(r*11.-t*.72)+.32*mid)*dt)*p;
 q*=1.-(.21+.19*low+.23*kick)*dt;
 q+=flow*dt*(.062+.044*heat);
 vec2 dr=p-impact.xy;
 q-=normalize(dr+.00001)*impact.w*.016*soft((length(dr)-impact.z)*22.);
 vec2 st=q/aspect+.5;
 vec3 memory=texture(trail,clamp(st,.001,.999)).rgb;
 memory*=exp(-dt*1.95)*(1.-smoothstep(.45,.505,max(abs(st.x-.5),abs(st.y-.5))));
 vec3 col=vec3(0.);
 for(int j=0;j<3;j++){
  float k=float(j), phase=t*(.68+k*.14)+k*TAU/3.;
  vec2 v=rot(phase)*p;
  float m=abs(v.x*.88+.5);
  float ridge=.115*sin(8.*v.x+phase)+.125*sin(4.*v.x-phase*1.4)+.069*cos(15.*v.x+phase)+.115*cos(.54*t+k*2.);
  ridge+=.071*wave(m)*(.38+mid)+.083*band(abs(v.x)*1.3)*sin(phase);
  float dy=v.y-ridge;
  float beam=soft(dy*290.)*.90+soft(dy*70.)*.20+soft(dy*21.)*.035;
  vec3 color=hue(k*2.36+t*.46+v.x*3.+1.28);
  col+=(color*color+.028)*beam*(.24+.53*band(m))*exp(-abs(v.x)*1.6);
 }
 float rim=.17+.032*low+.035*cos(5.*a+t*1.25)+.015*wave(.5+.48*cos(a));
 col+=hue(3.+a*3.+t)*soft((r-rim)*188.)*(.13+.49*kick);
 col+=hue(a*2.+t)*impact.w*.6*soft((length(dr)-impact.z)*108.);
 col*=clamp(dt*38.,.48,1.8);
 return memory+col*(1.-.56*memory);
}
// Fold a moving set of arcs repeatedly inside a polar wedge.
vec3 rose(vec2 p){
 float radius=length(p);
 float a=atan(p.y,p.x)+.16*t+.12*sin(8.*radius-t*.52);
 float fold=TAU/10.;
 float u=abs(mod(a,fold)-fold*.5);
 vec2 q=vec2(cos(u),sin(u))*radius;
 vec3 col=vec3(0.);
 float amp=band(u*3.15);
 float drift=sin(.51*t);
 q*=1.44+.1*low+.042*kick;
 for(int j=0;j<5;j++){
  float f=float(j);
  q=abs(q)-vec2(.27+.051*drift,.078+.042*cos(.59*t));
  q=rot(.75+.30*drift+.17*f)*q*1.47;
  float d=abs(length(q)-.105-.024*amp-.015*mid);
  float edge=abs(q.y-.28*q.x);
  float light=.73*soft(d*(155.+f*21.))+.27*soft(d*42.)+.44*soft(edge*246.)+.29*soft(edge*55.)+.054*soft(edge*12.);
  vec3 color=hue(3.6+f*1.29+.65*t-radius*6.+u*5.5);
  col+=(.016+color*color)*light*(1.4-.15*f)*(.74+.53*amp);
 }
 col+=hue(3.1+u*4.+t*.4)*.13*soft((radius-.29-.051*sin(2.*t+u*12.))*11.);
 col*=.43+1.07*exp(-radius*1.28);
 col+=hue(2.7+5.*radius+t)*soft((radius-.17-.08*amp)*82.)*.27;
 return col;
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 aspect=res/min(res.x,res.y);
 vec2 p=(uv-.5)*aspect;
 vec3 color;
 if(scene==5)color=eclipse(p);
 else if(scene==6)color=liquid(p,uv,aspect);
 else color=rose(p);
 if(scene!=6)color=1.-exp(-color*1.46);
 pixel=vec4(color,1.);
}
`;
function makePixelEngine() {
  const view = surface(8, 8),
    gl = view.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: true,
    });
  if (!gl) return null;
  const vs =
    '#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}';
  const program = gl.createProgram();
  function shader(type, text) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, text);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  shader(gl.VERTEX_SHADER, vs);
  shader(gl.FRAGMENT_SHADER, fragmentSource);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc = {};
  for (const key of [
    'res',
    'music',
    'action',
    'impact',
    'trail',
    'noiseMap',
    'analysis',
    'time',
    'stepSize',
    'scene',
  ])
    loc[key] = gl.getUniformLocation(program, key);
  function texture(unit, width, height, data = null) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    if (unit !== 1)
      for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    if (data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    return tex;
  }
  const R = seed(480),
    data = new Uint8Array(192);
  texture(
    1,
    256,
    256,
    Uint8Array.from({ length: 65536 }, () => R() * 256)
  );
  texture(2, 96, 2, data);
  const history = texture(0, 8, 8);
  gl.uniform1i(loc.noiseMap, 1);
  gl.uniform1i(loc.analysis, 2);
  gl.uniform1i(loc.trail, 0);
  let previous = -1,
    stamp = -1;
  return (index, t, inFlight, heat, px, py, waves) => {
    if (gl.isContextLost()) return false;
    const cap = (inFlight ? 790 : 1150) * pixelQuality;
    const scale = min(1.3, cap / max(w, h), sqrt((inFlight ? 350000 : 700000) / (w * h)));
    const width = max(2, floor(w * scale)),
      height = max(2, floor(h * scale));
    gl.activeTexture(gl.TEXTURE0);
    const reset =
      view.width !== width || view.height !== height || index !== previous || abs(t - stamp) > 1;
    if (reset) {
      view.width = width;
      view.height = height;
      gl.viewport(0, 0, width, height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      stamp = t - 1 / 40;
    }
    const dt = clamp(t - stamp, 0, 0.065);
    previous = index;
    stamp = t;
    for (let i = 0; i < 96; i++) {
      data[i] = spectrum[i] * 255;
      data[i + 96] = samples[floor(i * 10.6)];
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 96, 2, gl.RED, gl.UNSIGNED_BYTE, data);
    gl.uniform1i(loc.scene, index);
    gl.uniform2f(loc.res, width, height);
    gl.uniform1f(loc.time, t);
    gl.uniform1f(loc.stepSize, dt);
    gl.uniform4f(loc.music, bass, mid, high, reduce ? 0 : thump);
    gl.uniform4f(loc.action, heat, px - 0.5, 0.5 - py, 0);
    const z = waves.at(-1),
      size = min(w, h);
    if (z)
      gl.uniform4f(
        loc.impact,
        (z.x - w * 0.5) / size,
        (h * 0.5 - z.y) / size,
        z.r / size,
        1 - z.age / z.life
      );
    else gl.uniform4f(loc.impact, 0, 0, 0, 0);
    const repeats = index === 6 && reset ? 3 : 1;
    for (let i = 0; i < repeats; i++) {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (index === 6) {
        gl.activeTexture(gl.TEXTURE0);
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, width, height);
      }
    }
    c.drawImage(view, 0, 0, w, h);
    return true;
  };
}
