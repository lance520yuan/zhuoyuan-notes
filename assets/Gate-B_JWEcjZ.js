import{r as x,b as ye,e as we,f as be,a as fe,v as Re,o as de,j as i,g as Se,s as he,h as me,_ as _e,n as Le}from"./index-BxzJYGBi.js";import{T as Me}from"./ThemeSwitch-Cv6KTem0.js";import{d as Ae,M as Pe,N as ke}from"./rig-__FbWRsE.js";const z=-.06,Fe=`#version 300 es
layout(location = 0) in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,De=`#version 300 es
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uTexel;
uniform float uAspect;
uniform float uHorizon;
uniform vec4 uTouch;
uniform float uForce;
uniform vec4 uDrop;
out vec4 outColor;

float dent(vec2 uv, vec2 at, float q, float radius) {
  vec2 m = uv - at;
  m.x *= uAspect;
  vec2 reach = max(vec2(q, q * q) * radius, uTexel.yy * 1.5);
  m /= reach;
  return exp(-dot(m, m));
}

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  float d = uHorizon - uv.y;
  if (d <= 0.0) {
    outColor = vec4(0.0);
    return;
  }
  float q = clamp(d / uHorizon, 0.0, 1.0);
  vec2 s = texture(uPrev, uv).rg;
  float l = texture(uPrev, uv - vec2(uTexel.x, 0.0)).r;
  float r = texture(uPrev, uv + vec2(uTexel.x, 0.0)).r;
  float b = texture(uPrev, uv - vec2(0.0, uTexel.y)).r;
  float t = texture(uPrev, uv + vec2(0.0, uTexel.y)).r;
  float kx = 0.4 * q * q;
  float ky = kx * q * q;
  float vel = s.g + kx * (l + r - 2.0 * s.r) + ky * (b + t - 2.0 * s.r);
  vec2 seg = uTouch.xy - uTouch.zw;
  float along = clamp(dot(uv - uTouch.zw, seg) / max(dot(seg, seg), 1e-6), 0.0, 1.0);
  vel -= uForce * dent(uv, uTouch.zw + seg * along, q, 0.035);
  vel -= uDrop.z * dent(uv, uDrop.xy, q, uDrop.w);
  vel *= 0.988;
  float h = (s.r + vel) * 0.998;
  float rim = smoothstep(0.0, 0.03, uv.x) * smoothstep(1.0, 0.97, uv.x) * smoothstep(0.0, 0.03, uv.y);
  outColor = vec4(h * rim, vel * rim, 0.0, 1.0);
}`,Ne=`#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uBoot;
uniform vec2 uMouse;
uniform vec3 uPulse;
uniform sampler2D uSim;
uniform vec2 uSimTexel;
uniform float uSimOn;
uniform sampler2D uTitle;
uniform vec4 uTitleBox;
uniform sampler2D uOrca;
uniform float uLight;
out vec4 outColor;

const float HORIZON = ${z.toFixed(2)};

float h11(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}

float h21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vn(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 0.0)), f.x), f.y);
}

float fbm(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * vn(p);
    p = p * 2.03 + 17.0;
    a *= 0.5;
  }
  return s;
}

vec3 neon(float h) {
  h = fract(h);
  if (h < 0.44) return vec3(0.99, 0.93, 0.04);
  if (h < 0.72) return vec3(0.0, 0.94, 1.0);
  if (h < 0.93) return vec3(1.0, 0.0, 0.05);
  return vec3(0.95, 0.95, 0.88);
}

vec3 neonDay(float h) {
  h = fract(h);
  if (h < 0.44) return vec3(0.85, 0.75, 0.0);
  if (h < 0.72) return vec3(0.0, 0.51, 0.56);
  if (h < 0.93) return vec3(0.82, 0.0, 0.18);
  return vec3(0.12, 0.12, 0.1);
}

float live(float x, float seed) {
  float t = uPulse.z;
  float delay = abs(x - uPulse.x) * 0.8 + seed * 0.2;
  float off = smoothstep(delay, delay + 0.04, t);
  float back = delay + 0.45 + seed * 1.1;
  float flick = step(0.45, h11(floor(uTime * 28.0) + seed * 91.0));
  float on = smoothstep(back, back + 0.03, t) * mix(flick, 1.0, smoothstep(back + 0.35, back + 0.5, t));
  float woke = uBoot - 0.2 - abs(x) * 0.8 - seed * 0.9;
  float boot = smoothstep(0.0, 0.04, woke) * mix(flick, 1.0, smoothstep(0.3, 0.45, woke));
  return (1.0 - off * (1.0 - on)) * boot;
}

float gridLine(float x, float spacing, float width) {
  float f = abs(fract(x / spacing + 0.5) - 0.5) * spacing;
  return smoothstep(width, 0.0, f);
}

vec3 sky(vec2 p, float flash, float fx) {
  float y = max(p.y, 0.0);
  float c = fbm(vec2(p.x * 1.5 + uTime * 0.01, y * 4.0 - uTime * 0.004));
  vec3 night = mix(vec3(0.075, 0.06, 0.006), vec3(0.003, 0.003, 0.006), 1.0 - exp(-y * 4.5));
  night += smoothstep(0.5, 0.9, c) * vec3(0.09, 0.075, 0.01) * exp(-y * 5.0);
  night += flash * vec3(0.75, 0.95, 1.0) * exp(-abs(p.x - fx) * 2.0);
  vec3 day = mix(vec3(0.95, 0.94, 0.89), vec3(0.58, 0.6, 0.58), 1.0 - exp(-y * 3.0));
  day -= smoothstep(0.55, 0.95, c) * vec3(0.08, 0.08, 0.06) * exp(-y * 4.0);
  day += flash * vec3(0.9) * 0.35;
  return mix(night, day, uLight);
}

vec3 sun(vec2 p) {
  vec2 c = vec2(uMouse.x * 0.025, 0.15);
  float d = length(p - c);
  float disc = smoothstep(0.0838, 0.0802, d);
  float halo = smoothstep(0.0035, 0.0, abs(d - 0.117));
  float inkring = smoothstep(0.0026, 0.0, abs(d - 0.085));
  vec3 hot = vec3(0.99, 0.93, 0.04);
  vec3 night = hot * (disc * 2.8 + halo * 1.5) + hot * exp(-d * 7.0) * 0.5;
  vec3 day = hot * disc * 1.15 + hot * halo * 0.55 + vec3(0.1, 0.1, 0.09) * inkring * 0.9;
  return mix(night, day, uLight) * live(c.x, 0.2);
}

vec3 skyline(vec2 p) {
  vec3 col = vec3(0.0);
  float aspect = uRes.x / uRes.y;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float bx = (h11(fi * 3.71 + 1.0) - 0.5) * 1.9 * min(aspect, 1.8) + uMouse.x * (0.008 + 0.01 * h11(fi + 3.0));
    float h = 0.05 + 0.13 * h11(fi * 5.31 + 4.0);
    float w = 0.0035 + 0.0055 * h11(fi * 7.13 + 2.0);
    float lit = live(bx, 0.35 + fi * 0.11);
    float body = smoothstep(w, w * 0.35, abs(p.x - bx)) * step(p.y, h);
    vec3 sil = mix(vec3(0.006, 0.006, 0.008), vec3(0.3, 0.3, 0.28), uLight);
    col = mix(col, sil, clamp(body * lit, 0.0, 1.0));
    float edge = smoothstep(0.0022, 0.0, abs(p.x - bx - w * 0.9)) * step(p.y, h);
    vec3 glow = mix(neon(fi * 0.31 + 0.15), neonDay(fi * 0.31 + 0.15), uLight);
    col += glow * edge * (1.8 - uLight) * lit;
    float slit = step(0.78, fract(p.y * 26.0)) * step(0.55, h11(fi * 9.0 + floor(p.y * 26.0)));
    col += neon(fi * 0.31 + 0.15) * body * slit * 0.4 * (1.0 - uLight) * lit;
  }
  return col;
}

vec4 title(vec2 p, float blur) {
  vec2 q = (p - uTitleBox.xy) / uTitleBox.zw * 0.5 + 0.5;
  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return vec4(0.0);
  float lod = max(0.0, log2(float(textureSize(uTitle, 0).x) / (2.0 * uTitleBox.z * uRes.y))) + blur;
  float m = textureLod(uTitle, q, lod).r;
  float soft = textureLod(uTitle, q, lod + 3.5).r;
  float seg = floor(q.x * 11.0);
  float cut = step(0.96, h11(seg + floor(uTime * 9.0))) * step(0.9, h11(seg * 3.1 + floor(uTime * 0.5)));
  float slip = 0.0018 + 0.014 * step(0.97, h11(floor(uTime * 6.0))) + exp(-uPulse.z * 3.0) * 0.012;
  float left = textureLod(uTitle, q + vec2(slip, 0.0), lod).r;
  float right = textureLod(uTitle, q - vec2(slip, 0.0), lod).r;
  float lit = (1.0 - 0.5 * cut) * live(p.x, 0.3 + seg * 0.05);
  vec3 night = vec3(0.99, 0.93, 0.04) * (m * 2.1 + soft * 0.65) + vec3(1.0, 1.0, 0.7) * smoothstep(0.6, 1.0, m) * 0.7;
  night += (vec3(0.0, 0.94, 1.0) * left + vec3(1.0, 0.0, 0.07) * right) * (1.0 - m) * 1.0;
  float ink = smoothstep(0.06, 0.35, m);
  vec3 glow = vec3(0.85, 0.75, 0.0) * soft * 0.5 * (1.0 - ink);
  glow += (vec3(0.0, 0.51, 0.56) * left + vec3(0.82, 0.0, 0.18) * right) * (1.0 - m) * 0.6;
  return vec4(mix(night, glow, uLight) * lit, ink * uLight * lit);
}

vec3 world(vec2 p, float tfade) {
  float lt = uTime * 0.09;
  float seed = floor(lt);
  float flash = pow(max(0.0, 1.0 - fract(lt) * 9.0), 2.0) * step(0.62, h11(seed)) * (0.4 + 0.4 * sin(uTime * 70.0));
  flash += exp(-uPulse.z * 5.0);
  float fx = mix((h11(seed + 5.0) - 0.5) * 1.6, uPulse.x, step(uPulse.z, 1.5));
  vec3 col = sky(p, flash, fx);
  col += sun(p);
  col += skyline(p);
  vec4 t = title(p, tfade < 0.5 ? 2.5 : 0.0);
  col += t.rgb * tfade;
  col = mix(col, vec3(0.08, 0.08, 0.07), t.a * tfade);
  return col;
}

vec3 sea(vec2 uv) {
  float d = HORIZON - uv.y;
  float z = 1.0 / (d + 0.015);
  vec2 wp0 = vec2(uv.x * z, z);
  float t = uTime;
  vec2 n;
  n.x = vn(wp0 * vec2(1.4, 0.55) + vec2(t * 0.25, t * 0.6)) - 0.5;
  n.y = vn(wp0 * vec2(1.1, 0.5) - vec2(t * 0.2, -t * 0.7) + 9.0) - 0.5;
  n.y += 0.35 * sin(wp0.y * 0.9 + t * 1.3 + 2.0 * vn(vec2(wp0.x * 0.5, t * 0.2)));
  vec2 grad = vec2(0.0);
  if (uSimOn > 0.5) {
    vec2 s = gl_FragCoord.xy / uRes;
    grad.x = texture(uSim, s + vec2(uSimTexel.x, 0.0)).r - texture(uSim, s - vec2(uSimTexel.x, 0.0)).r;
    grad.y = texture(uSim, s + vec2(0.0, uSimTexel.y)).r - texture(uSim, s - vec2(0.0, uSimTexel.y)).r;
  }
  float near = smoothstep(0.0, 0.3, d);
  float amp = 0.0025 + d * 0.028;
  vec2 r = vec2(uv.x + n.x * amp * 0.6 + grad.x * 0.1 * near, d + n.y * amp * 1.4 + grad.y * 0.22 * near);
  r.y += (h21(gl_FragCoord.xy + fract(t) * 61.0) - 0.5) * d * 0.008;
  vec3 col = world(vec2(r.x, abs(r.y)), 0.2);
  vec3 dim = mix(vec3(0.92, 0.96, 1.0) * mix(0.85, 0.4, smoothstep(0.0, 0.42, d)), mix(0.95, 0.6, smoothstep(0.0, 0.42, d)) * vec3(1.0, 1.0, 0.98), uLight);
  col = col * dim + vec3(0.003, 0.008, 0.012) * (1.0 - uLight);
  float zg = 1.0 / (abs(r.y) + 0.015);
  vec2 wp = vec2(r.x * zg, zg);
  float lw = 0.011 * zg;
  vec3 gcol = mix(vec3(0.0, 0.94, 1.0), vec3(0.12, 0.3, 0.33), uLight);
  vec3 ghot = mix(vec3(0.99, 0.93, 0.04), vec3(0.55, 0.5, 0.0), uLight);
  float fade = exp(-wp.y * 0.1) * smoothstep(0.0, 0.015, d);
  float gat = fade * clamp(uBoot * 0.9 - wp.y * 0.09, 0.0, 1.0) * (1.0 + exp(-uPulse.z * 3.0) * 1.6);
  col += (gcol * (gridLine(wp.x, 1.6, lw) + gridLine(wp.y, 1.6, lw)) * 0.1 + ghot * (gridLine(wp.x, 6.4, lw * 1.7) + gridLine(wp.y, 6.4, lw * 1.7)) * 0.06) * gat * mix(1.0, 1.6, uLight);
  col += (gcol * max(0.0, grad.y) * 0.45 + ghot * abs(grad.x) * 0.2) * near;
  return col;
}

float rain(vec2 uv) {
  float acc = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float sc = 60.0 + fi * 38.0;
    float x = (uv.x + uv.y * 0.12 + uMouse.x * 0.015 * fi) * sc;
    float id = floor(x);
    float y = uv.y * (2.4 - fi * 0.5) + uTime * (1.7 + h11(id + fi * 31.0) * 1.3) + h11(id * 1.37 + fi) * 10.0;
    float on = step(0.62, h11(id * 7.1 + floor(y) * 3.3 + fi));
    float streak = smoothstep(0.7, 1.0, fract(y));
    float thin = smoothstep(0.14, 0.0, abs(fract(x) - 0.5));
    acc += streak * thin * on * (0.5 - fi * 0.12);
  }
  return acc;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 col = uv.y > HORIZON ? world(vec2(uv.x, uv.y - HORIZON), 1.0) : sea(uv);
  float edge = exp(-abs(uv.y - HORIZON) * 80.0);
  col += vec3(0.2, 0.18, 0.02) * edge * (1.0 - uLight);
  col = mix(col, vec3(0.36, 0.36, 0.34), edge * 0.9 * uLight);
  col += vec3(0.75, 0.85, 0.9) * rain(uv) * 0.12 * (1.0 - uLight);
  outColor = vec4(col, 1.0);
}`,je=`#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPulse;
uniform float uDive;
uniform float uStill;
uniform float uLight;
out vec4 outColor;

float h11(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 c = uv - 0.5;

  vec2 pc = uv - vec2(uPulse.x / aspect + 0.5, uPulse.y + 0.5);
  pc.x *= aspect;
  float pd = length(pc);
  float ring = pd - uPulse.z * 0.9;
  float shock = exp(-ring * ring * 380.0) * exp(-uPulse.z * 2.4);
  uv += normalize(pc + 1e-5) * shock * 0.03 / vec2(aspect, 1.0);

  float tick = floor(uTime * 24.0);
  float glitch = exp(-uPulse.z * 7.0) + (1.0 - uStill) * 0.3 * step(0.988, h11(floor(uTime * 7.0)));
  float row = floor(uv.y * 36.0 + tick);
  uv.x += (h11(row + tick) - 0.5) * 0.09 * glitch * step(0.6, h11(row * 1.7 + tick));

  float sink = uDive * uDive * (3.0 - 2.0 * uDive);
  float lift = sink * 1.2;
  uv.y -= lift;
  uv.x += sin(uv.y * 30.0 + uTime * 5.0) * 0.006 * sink;
  float under = smoothstep(0.0, -0.02, uv.y + sin(uv.x * 24.0 + uTime * 6.0) * 0.008);

  float ca = 0.0012 + 0.006 * dot(c, c) + glitch * 0.012 + shock * 0.02;
  vec3 col;
  col.r = texture(uScene, uv + c * ca).r;
  col.g = texture(uScene, uv).g;
  col.b = texture(uScene, uv - c * ca).b;

  vec3 bloom = vec3(0.0);
  float weight = 0.0;
  for (int i = 1; i < 6; i++) {
    float lod = float(i) + 0.5;
    vec2 o = exp2(lod) / uRes * 0.5;
    vec3 s = textureLod(uScene, uv + o, lod).rgb + textureLod(uScene, uv - o, lod).rgb + textureLod(uScene, uv + vec2(o.x, -o.y), lod).rgb + textureLod(uScene, uv + vec2(-o.x, o.y), lod).rgb;
    float w = 1.0 / float(i);
    bloom += s * 0.25 * w;
    weight += w;
  }
  col += bloom / weight * 0.5;

  vec3 deep = mix(vec3(0.0, 0.02, 0.045), vec3(0.01, 0.09, 0.13), smoothstep(-1.2, 0.0, uv.y));
  deep += vec3(0.1, 0.5, 0.6) * pow(max(0.0, sin(uv.x * 9.0 + uv.y * 3.0 + uTime * 0.8)), 12.0) * 0.12 * smoothstep(-0.6, 0.0, uv.y);
  vec3 mist = mix(vec3(0.9, 0.89, 0.84), vec3(0.76, 0.77, 0.75), smoothstep(-1.2, 0.0, uv.y));
  col = mix(col, mix(deep, mist, uLight), under);
  col += vec3(0.5, 0.95, 1.0) * exp(-abs(uv.y) * 90.0) * sink * 0.9;

  col = pow(aces(col * mix(1.15, 1.75, uLight)), vec3(0.92));
  col *= 0.95 + 0.05 * sin(gl_FragCoord.y * 3.14159) * (1.0 - 0.7 * uLight);
  col *= 1.0 - 0.55 * dot(c, c) * 1.6 * (1.0 - 0.72 * uLight);
  col += (h11(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + fract(uTime) * 91.0) - 0.5) * 0.035 * (1.0 - 0.55 * uLight);
  col = mix(col, mix(vec3(0.012, 0.012, 0.014), vec3(0.93, 0.92, 0.88), uLight), smoothstep(0.82, 1.0, uDive));
  outColor = vec4(col, 1.0);
}`,Ie=1.5,xe=[.8,.62,.48,.36],Ue=24,ee=384,pe=720,ne=.27,se='800 200px "Bricolage Grotesque Variable", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif',Ce=42,Oe=12;function ae(n,l,e){const a=n.createProgram();if(!a)return null;for(const[d,E]of[[n.VERTEX_SHADER,Fe],[n.FRAGMENT_SHADER,l]]){const v=n.createShader(d);if(!v)return null;if(n.shaderSource(v,E),n.compileShader(v),!n.getShaderParameter(v,n.COMPILE_STATUS))return console.warn(n.getShaderInfoLog(v)),null;n.attachShader(a,v)}if(n.linkProgram(a),!n.getProgramParameter(a,n.LINK_STATUS))return console.warn(n.getProgramInfoLog(a)),null;const m={};return e.forEach(d=>m[d]=n.getUniformLocation(a,d)),{program:a,at:m}}function Xe(n,l){const e=n.trim()||" ";if(!l||e.length<7)return[e];const a=e.indexOf(" ");if(a>0)return[e.slice(0,a),e.slice(a+1)];const m=Math.ceil(e.length/2);return[e.slice(0,m),e.slice(m)]}function ve(n,l){const e=document.createElement("canvas"),a=e.getContext("2d"),m=Xe(n,l);a.font=se;const d=Math.max(...m.map(F=>a.measureText(F).width),200),E=Math.min(1,1800/d),v=200*E,p=70;return e.width=Math.ceil(d*E+p*2),e.height=Math.ceil(m.length*v*1.12+p*2),a.fillStyle="#000",a.fillRect(0,0,e.width,e.height),a.font=se.replace("200px",`${v}px`),a.textAlign="center",a.textBaseline="middle",a.fillStyle="#fff",m.forEach((F,D)=>a.fillText(F,e.width/2,p+v*1.12*(D+.5))),e}function Be(){const n=document.createElement("canvas");n.width=512,n.height=256;const l=n.getContext("2d");return l.fillStyle="#000",l.fillRect(0,0,512,256),l.translate(244,138),l.scale(1.7,1.7),Ae(l,{...ke,amp:0},Pe),n}function ze(n,l){const e=n.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!e)return null;const a=!!e.getExtension("EXT_color_buffer_float"),m=a?ae(e,De,["uPrev","uTexel","uAspect","uHorizon","uTouch","uForce","uDrop"]):null,d=ae(e,Ne,["uRes","uTime","uBoot","uMouse","uPulse","uSim","uSimTexel","uSimOn","uTitle","uTitleBox","uOrca","uLight"]),E=ae(e,je,["uScene","uRes","uTime","uPulse","uDive","uStill","uLight"]);if(!d||!E)return null;const v=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,v),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0);function p(o,s,u,T){const S=e.createTexture();e.bindTexture(e.TEXTURE_2D,S),e.texStorage2D(e.TEXTURE_2D,T?Math.floor(Math.log2(Math.max(o,s)))+1:1,u,o,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,T?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const B=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,B),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,S,0),{texture:S,buffer:B,width:o,height:s}}function F(o){o&&(e.deleteTexture(o.texture),e.deleteFramebuffer(o.buffer))}function D(o,s){s&&e.deleteTexture(s);const u=e.createTexture();return e.bindTexture(e.TEXTURE_2D,u),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,o),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),u}let M=null,w=null,A=null,H=D(ve(" ",!1),null);const Q=D(Be(),null);let Y="",q=[0,ne,.1,.03],W=0,N=0,I=0,U=0,_=1,C=!0,$=!1,X=0,K=0,t=0,r=l?20:0,c=0,g=0,b=-100,f=[0,0],P=-1,L=null;const y={x:0,y:0,tx:0,ty:0},h={x:-1,y:-1,px:-1,py:-1,fresh:!1};let R=null;const O=[];function V(){if(!Y)return;const o=_<.9,s=ve(Y,o);H=D(s,H);let u=Math.min(_*.45,.68),T=u*s.height/s.width;const S=o?.105:.085;T>S&&(u*=S/T,T=S),q=[0,o?ne+.07:ne,u,T]}function k(){F(M);const o=xe[W];M=p(Math.max(2,Math.round(n.width*o)),Math.max(2,Math.round(n.height*o)),a?e.RGBA16F:e.RGBA8,!0)}function j(){const o=Math.min(window.devicePixelRatio||1,Ie),s=Math.max(2,Math.round(n.clientWidth*o)),u=Math.max(2,Math.round(n.clientHeight*o));if(!(s===I&&u===U)){if(I=s,U=u,_=I/U,n.width=I,n.height=U,k(),m){F(w),F(A);const T=_>=1?ee:Math.round(ee*_),S=_>=1?Math.round(ee/_):ee;w=p(T,S,e.RG16F,!1),A=p(T,S,e.RG16F,!1);for(const B of[w,A])e.bindFramebuffer(e.FRAMEBUFFER,B.buffer),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT)}V()}}function G(o,s){!m||!w||!A||(e.useProgram(m.program),e.bindFramebuffer(e.FRAMEBUFFER,A.buffer),e.viewport(0,0,A.width,A.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,w.texture),e.uniform1i(m.at.uPrev,0),e.uniform2f(m.at.uTexel,1/A.width,1/A.height),e.uniform1f(m.at.uAspect,_),e.uniform1f(m.at.uHorizon,.5+z),e.uniform4f(m.at.uTouch,h.x,h.y,h.px,h.py),e.uniform1f(m.at.uForce,o),e.uniform4f(m.at.uDrop,...s),e.drawArrays(e.TRIANGLES,0,3),[w,A]=[A,w])}function le(o,s){if(!M)return;const u=Math.min(o-b,100);e.useProgram(d.program),e.bindFramebuffer(e.FRAMEBUFFER,M.buffer),e.viewport(0,0,M.width,M.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,w?w.texture:Q),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,H),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,Q),e.uniform1i(d.at.uSim,0),e.uniform1i(d.at.uTitle,1),e.uniform1i(d.at.uOrca,2),e.uniform2f(d.at.uRes,M.width,M.height),e.uniform1f(d.at.uTime,o),e.uniform1f(d.at.uBoot,r),e.uniform2f(d.at.uMouse,y.x,y.y),e.uniform3f(d.at.uPulse,f[0],f[1],u),e.uniform2f(d.at.uSimTexel,w?1/w.width:0,w?1/w.height:0),e.uniform1f(d.at.uSimOn,w&&!l?1:0),e.uniform4f(d.at.uTitleBox,q[0],q[1],q[2],q[3]),e.uniform1f(d.at.uLight,c),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,M.texture),e.generateMipmap(e.TEXTURE_2D),e.useProgram(E.program),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,I,U),e.uniform1i(E.at.uScene,0),e.uniform2f(E.at.uRes,I,U),e.uniform1f(E.at.uTime,o),e.uniform3f(E.at.uPulse,f[0],f[1],u),e.uniform1f(E.at.uDive,s),e.uniform1f(E.at.uStill,l?1:0),e.uniform1f(E.at.uLight,c),e.drawArrays(e.TRIANGLES,0,3)}function re(o){if(!C)return;X=requestAnimationFrame(re);const s=K?Math.min(o-K,100):16;K=o,t+=s/1e3,r+=s/1e3,j(),s>Ue?N+=1:N=Math.max(0,N-1),N>45&&W<xe.length-1&&(W+=1,N=0,k()),y.x+=(y.tx-y.x)*.06,y.y+=(y.ty-y.y)*.06,c+=(g-c)*Math.min(1,s/420);let u=0;if(h.fresh&&h.px>=0){const ie=Math.hypot((h.x-h.px)*_,h.y-h.py);u=Math.min(.32,ie*7)}const T=Math.random(),S=Math.pow(Math.random(),1.6)*(.5+z);G(u,R??[T,S,Math.random()<.6?.1:0,.02]),h.px=h.x,h.py=h.y,h.fresh=!1,R=null,G(0,O.shift()??[0,0,0,.02]);let B=0;if(P>=0&&(B=Math.min(1,(o-P)/pe),B>=1&&L)){const ie=L;L=null,ie()}le(t,B)}function Z(){j(),le(Ce,0)}function J(o,s){const u=n.getBoundingClientRect();return{u:(o-u.left)/u.width,v:1-(s-u.top)/u.height}}const ue=()=>{cancelAnimationFrame(X),K=0,C&&!l&&document.visibilityState==="visible"&&(X=requestAnimationFrame(re))},ce=o=>{o.preventDefault(),C=!1,cancelAnimationFrame(X)};return document.addEventListener("visibilitychange",ue),n.addEventListener("webglcontextlost",ce),l?(Z(),window.addEventListener("resize",Z)):X=requestAnimationFrame(re),{pointer(o,s){const{u,v:T}=J(o,s);y.tx=u-.5,y.ty=T-.5,h.px<0&&(h.px=u,h.py=T),h.x=u,h.y=T,h.fresh=!0},pulse(o,s){const{u,v:T}=J(o,s);f=[(u-.5)*_,T-.5],b=t,T<.5+z&&(R=[u,T,1.6,.05])},splash(o,s,u){const{u:T,v:S}=J(o,s);S<.5+z&&(R=[T,S,u,.045])},locate:J,ripple(o,s,u){s<.5+z&&O.length<Oe&&O.push([o,s,u,.035])},strike(o,s){f=[(o-.5)*_,s-.5],b=t,s<.5+z&&(R=[o,s,1.6,.05])},title(o){var u;Y=o;const s=()=>{$||!C||(V(),l&&Z())};s(),(u=document.fonts)==null||u.load(se,o).then(s,()=>{})},theme(o){g=o==="light"?1:0,l&&(c=g,Z())},dive(){return l||!C?Promise.resolve():(P=performance.now(),new Promise(o=>{L=o,window.setTimeout(o,pe+400)}))},destroy(){var o;$=!0,C=!1,cancelAnimationFrame(X),document.removeEventListener("visibilitychange",ue),n.removeEventListener("webglcontextlost",ce),window.removeEventListener("resize",Z),(o=e.getExtension("WEBGL_lose_context"))==null||o.loseContext()}}}const ge="アイウエオカキクケコサシスセソタチツテト01<>/#_",qe=1100,Te="lab-share-gate-hint",Ee="lab-share-gate-sound",te=.5+z,Ge=50,He=24,Ye=3200,Ke=1e4,oe={u:.5,v:.77};function We({text:n}){const[l,e]=x.useState(n);return x.useEffect(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){e(n);return}const a=[...n],m=performance.now();let d=requestAnimationFrame(function E(v){const p=Math.min(1,(v-m)/qe),F=Math.floor(p*a.length);e(a.map((D,M)=>M<F||D===" "?D:ge[Math.floor(Math.random()*ge.length)]).join("")),p<1&&(d=requestAnimationFrame(E))});return()=>cancelAnimationFrame(d)},[n]),i.jsx("span",{"aria-label":n,children:l})}function $e(){const[n,l]=x.useState(()=>new Date);return x.useEffect(()=>{const e=window.setInterval(()=>l(new Date),1e3);return()=>window.clearInterval(e)},[]),i.jsx("time",{children:n.toLocaleTimeString("zh-CN",{hour12:!1})})}function Je(){const n=x.useRef(null),l=x.useRef(null),e=x.useRef(null),a=x.useRef(null),m=x.useRef(document.title),[d,E]=x.useState(!1),v=ye(),[p,F]=x.useState(null),[D,M]=x.useState(!1),[w,A]=x.useState(!1),[H,Q]=x.useState(!1),[Y,q]=x.useState(()=>!sessionStorage.getItem(Te)),W=x.useMemo(()=>window.matchMedia("(pointer: coarse)").matches,[]),N=we(),I=x.useRef(N);I.current=N,x.useEffect(()=>{const t=n.current;if(!t)return;let r=null,c=0;const g=requestAnimationFrame(()=>{c=window.setTimeout(()=>{r=ze(t,window.matchMedia("(prefers-reduced-motion: reduce)").matches),l.current=r,r?(r.theme(I.current),r.title(m.current)):A(!0)},0)});let b=0;const f=L=>{var O;if(!r)return;r.pointer(L.clientX,L.clientY);const y=performance.now();if(y-b<Ge)return;b=y;const{u:h,v:R}=r.locate(L.clientX,L.clientY);h<0||h>1||R<0||R>1||(me("m",h,R),R<te&&((O=a.current)==null||O.plink(h,R/te,!1)))},P=L=>{const{x:y,y:h,strength:R}=L.detail;r==null||r.splash(y,h,R)};return window.addEventListener("pointermove",f,{passive:!0}),window.addEventListener("lab-share-splash",P),()=>{window.removeEventListener("pointermove",f),window.removeEventListener("lab-share-splash",P),cancelAnimationFrame(g),window.clearTimeout(c),r==null||r.destroy(),l.current=null}},[]),x.useEffect(()=>{var t;(t=l.current)==null||t.theme(N)},[N]),x.useEffect(()=>{const t=e.current;if(!t||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const r=new Map;let c=0;const g=f=>{const P=r.get(f);P&&(window.clearTimeout(P.rest),P.node.remove(),r.delete(f))},b=be(f=>{var P,L,y,h,R,O,V;if(f.t==="m"){let k=r.get(f.id);if(!k){if(r.size>=He)return;const G=document.createElement("i");G.className="gate-ghost",G.style.setProperty("--hue",String(f.hue)),t.appendChild(G),k={node:G,rest:0},r.set(f.id,k)}const{node:j}=k;j.style.left=`${f.x*100}%`,j.style.top=`${(1-f.y)*100}%`,j.classList.add("is-on"),window.clearTimeout(k.rest),k.rest=window.setTimeout(()=>j.classList.remove("is-on"),Ye),f.y<te&&((P=l.current)==null||P.ripple(f.x,f.y,.16),(L=a.current)==null||L.plink(f.x,f.y/te,!0))}else f.t==="p"?((y=l.current)==null||y.strike(f.x,f.y),(h=a.current)==null||h.thunder()):f.t==="out"?g(f.id):f.t==="say"&&((R=l.current)==null||R.title(f.text),(O=l.current)==null||O.strike(oe.u,oe.v),(V=a.current)==null||V.thunder(),window.clearTimeout(c),c=window.setTimeout(()=>{var k,j;(k=l.current)==null||k.title(m.current),(j=l.current)==null||j.strike(oe.u,oe.v)},Ke))});return()=>{b(),window.clearTimeout(c),[...r.keys()].forEach(g)}},[]),x.useEffect(()=>{if(localStorage.getItem(Ee)!=="1")return;const t=()=>void U(!0);return window.addEventListener("pointerdown",t,{once:!0}),()=>window.removeEventListener("pointerdown",t)},[]),x.useEffect(()=>()=>{var t;(t=a.current)==null||t.destroy(),a.current=null},[]);async function U(t){var c,g;if(localStorage.setItem(Ee,t?"1":"0"),!t){(c=a.current)==null||c.destroy(),a.current=null,E(!1);return}if(a.current)return;const{createSound:r}=await _e(async()=>{const{createSound:b}=await import("./sound-CURybS73.js");return{createSound:b}},[]);a.current||!((g=n.current)!=null&&g.isConnected)||(a.current=r(),E(!!a.current))}x.useEffect(()=>{var t;m.current=v.name,(t=l.current)==null||t.title(v.name)},[v.name]),x.useEffect(()=>{let t=!1;return Promise.all([fe("/api/apps"),fe("/api/shares")]).then(([r,c])=>{t||F({apps:Re(r).length,reads:c.filter(g=>g.kind!=="deck").length,decks:c.filter(g=>g.kind==="deck").length})},()=>!t&&M(!0)),()=>{t=!0}},[]);const _=x.useMemo(()=>{const{hidden:t}=v,r=[{key:"home",title:`回到${v.name}`,sub:"个人博客主页",href:"/"},{key:"tour",title:"看一遍短片",sub:"跟着滚动播放的自我介绍",href:"/lab/tour"},{key:"phone",title:"打开手机",sub:p?`${p.apps} 个小应用都装在里面`:"好玩的都装在里面",href:"/phone"}];return t.includes("read")||r.push({key:"read",title:"读点东西",sub:p?`${p.reads} 篇文章和笔记`:"文章和笔记",href:"/read"}),!t.includes("deck")&&(p!=null&&p.decks)&&r.push({key:"deck",title:"看 PPT",sub:`${p.decks} 份可以翻页放映`,href:"/deck"}),t.includes("play")||r.push({key:"play",title:"去游乐场",sub:"能直接上手玩的小东西",href:"/play"}),t.includes("demo")||r.push({key:"demo",title:"看 Demo",sub:"跑在这里的技术小样",href:"/demo"}),t.includes("lab")||r.push({key:"lab",title:"进实验室",sub:"更重的实验都在这里",href:"/lab"}),t.includes("board")||r.push({key:"board",title:"留个脚印",sub:"给李卓远留言",href:"/board"}),r.push({key:"find",title:"搜一下",sub:"按 / 键也行",run:de}),r},[v,p]);function C(t){var c;if(H)return;Q(!0),(((c=l.current)==null?void 0:c.dive())??Promise.resolve()).then(()=>Le(t))}function $(t,r){t.metaKey||t.ctrlKey||t.shiftKey||t.button!==0||(t.preventDefault(),C(r))}x.useEffect(()=>{const t=r=>{var g,b;if(r.metaKey||r.ctrlKey||r.altKey||(g=r.target)!=null&&g.closest("input, textarea, select, [contenteditable]"))return;const c=_[Number(r.key)-1];c&&(c.href?C(c.href):(b=c.run)==null||b.call(c))};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)});function X(t){var c,g,b,f;if(t.target.closest("a, button"))return;(c=l.current)==null||c.pointer(t.clientX,t.clientY),(g=l.current)==null||g.pulse(t.clientX,t.clientY),(b=a.current)==null||b.thunder();const r=(f=l.current)==null?void 0:f.locate(t.clientX,t.clientY);r&&me("p",Math.min(1,Math.max(0,r.u)),Math.min(1,Math.max(0,r.v))),Y&&(sessionStorage.setItem(Te,"1"),q(!1))}const{name:K}=v;return i.jsxs("div",{className:`gate${w?" is-flat":""}${H?" is-leaving":""}`,onPointerDown:X,children:[i.jsx("canvas",{ref:n,className:"gate-canvas","aria-hidden":"true"}),i.jsx("div",{ref:e,className:"gate-ghosts","aria-hidden":"true"}),i.jsxs("div",{className:"gate-frame","aria-hidden":"true",children:[i.jsx("i",{}),i.jsx("i",{}),i.jsx("i",{}),i.jsx("i",{})]}),i.jsx("h1",{className:"gate-name",children:K}),i.jsxs("header",{className:"gate-bar",children:[i.jsxs("span",{className:"gate-brand",children:[i.jsx(Se,{}),i.jsxs("span",{children:["PLAYGROUND ",i.jsx("i",{children:"//"})," ",i.jsx($e,{})]})]}),i.jsx("span",{className:"gate-tag","aria-hidden":"true",children:"SECTOR.07 · NODE.2077"}),i.jsx("span",{className:"gate-gap"}),i.jsxs("button",{type:"button",className:`gate-chip gate-sound${d?" is-on":""}`,"aria-pressed":d,"aria-label":d?"关掉声音":"打开声音",onClick:()=>void U(!d),children:[i.jsxs("i",{"aria-hidden":"true",children:[i.jsx("b",{}),i.jsx("b",{}),i.jsx("b",{})]}),i.jsx("span",{children:d?"声音开着":"打开声音"})]}),i.jsxs("button",{type:"button",className:"gate-chip",onClick:de,children:["搜索 ",i.jsx("kbd",{children:"/"})]}),i.jsx("a",{className:"gate-chip gate-chip-hot",href:he("/phone"),onClick:t=>$(t,"/phone"),children:"打开手机"})]}),i.jsx(Me,{className:"gate-mode"}),i.jsxs("nav",{className:"gate-menu","aria-label":"从这里进去",children:[i.jsxs("p",{className:"gate-line",children:[i.jsx("b",{children:">"}),D?"内容清单暂时没取到，下面的入口照常能用。":i.jsx(We,{text:v.tagline||"欢迎，随便逛逛"})]}),i.jsx("ol",{children:_.map((t,r)=>{const c=i.jsxs(i.Fragment,{children:[i.jsx("span",{className:"gate-no",children:String(r+1).padStart(2,"0")}),i.jsx("strong",{children:t.title}),i.jsx("span",{className:"gate-sub",children:t.sub}),i.jsx("span",{className:"gate-go","aria-hidden":"true",children:"→"})]});return i.jsx("li",{style:{animationDelay:`${.9+r*.09}s`},children:t.href?i.jsx("a",{href:he(t.href),onClick:g=>$(g,t.href),children:c}):i.jsx("button",{type:"button",onClick:t.run,children:c})},t.key)})}),p&&i.jsxs("p",{className:"gate-meta","aria-hidden":"true",children:[i.jsxs("span",{children:["READ ",i.jsx("b",{children:String(p.reads).padStart(2,"0")})]}),i.jsxs("span",{children:["APP ",i.jsx("b",{children:String(p.apps).padStart(2,"0")})]}),i.jsxs("span",{children:["DECK ",i.jsx("b",{children:String(p.decks).padStart(2,"0")})]})]})]}),Y&&!w&&i.jsx("p",{className:"gate-hint","aria-hidden":"true",children:W?"划一划水面，再点一下天空":"动动鼠标搅一搅水面，点一下让全城跳闸；打开声音，水面会跟着响"})]})}export{Je as default};
