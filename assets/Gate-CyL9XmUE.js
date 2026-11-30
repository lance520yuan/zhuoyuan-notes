import{r as x,u as ye,l as we,a as fe,v as be,o as de,j as i,b as Re,s as me,_ as Se,n as _e}from"./index-D7yV8wWp.js";import{T as Le}from"./ThemeSwitch-8UNbaQ77.js";import{d as Me,M as Ae,N as Pe}from"./rig-__FbWRsE.js";import{j as ke,s as he}from"./live-CKm0UYiG.js";const z=-.06,Fe=`#version 300 es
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
}`,Ie=1.5,xe=[.8,.62,.48,.36],Ue=24,te=384,pe=720,ae=.27,le='800 200px "Bricolage Grotesque Variable", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif',Ce=42,Oe=12;function se(n,s,e){const a=n.createProgram();if(!a)return null;for(const[f,y]of[[n.VERTEX_SHADER,Fe],[n.FRAGMENT_SHADER,s]]){const p=n.createShader(f);if(!p)return null;if(n.shaderSource(p,y),n.compileShader(p),!n.getShaderParameter(p,n.COMPILE_STATUS))return console.warn(n.getShaderInfoLog(p)),null;n.attachShader(a,p)}if(n.linkProgram(a),!n.getProgramParameter(a,n.LINK_STATUS))return console.warn(n.getProgramInfoLog(a)),null;const h={};return e.forEach(f=>h[f]=n.getUniformLocation(a,f)),{program:a,at:h}}function Xe(n,s){const e=n.trim()||" ";if(!s||e.length<7)return[e];const a=e.indexOf(" ");if(a>0)return[e.slice(0,a),e.slice(a+1)];const h=Math.ceil(e.length/2);return[e.slice(0,h),e.slice(h)]}function ve(n,s){const e=document.createElement("canvas"),a=e.getContext("2d"),h=Xe(n,s);a.font=le;const f=Math.max(...h.map(v=>a.measureText(v).width),200),y=Math.min(1,1800/f),p=200*y,k=70;return e.width=Math.ceil(f*y+k*2),e.height=Math.ceil(h.length*p*1.12+k*2),a.fillStyle="#000",a.fillRect(0,0,e.width,e.height),a.font=le.replace("200px",`${p}px`),a.textAlign="center",a.textBaseline="middle",a.fillStyle="#fff",h.forEach((v,N)=>a.fillText(v,e.width/2,k+p*1.12*(N+.5))),e}function Be(){const n=document.createElement("canvas");n.width=512,n.height=256;const s=n.getContext("2d");return s.fillStyle="#000",s.fillRect(0,0,512,256),s.translate(244,138),s.scale(1.7,1.7),Me(s,{...Pe,amp:0},Ae),n}function ze(n,s){const e=n.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!e)return null;const a=!!e.getExtension("EXT_color_buffer_float"),h=a?se(e,De,["uPrev","uTexel","uAspect","uHorizon","uTouch","uForce","uDrop"]):null,f=se(e,Ne,["uRes","uTime","uBoot","uMouse","uPulse","uSim","uSimTexel","uSimOn","uTitle","uTitleBox","uOrca","uLight"]),y=se(e,je,["uScene","uRes","uTime","uPulse","uDive","uStill","uLight"]);if(!f||!y)return null;const p=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,p),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0);function k(r,l,u,T){const S=e.createTexture();e.bindTexture(e.TEXTURE_2D,S),e.texStorage2D(e.TEXTURE_2D,T?Math.floor(Math.log2(Math.max(r,l)))+1:1,u,r,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,T?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const B=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,B),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,S,0),{texture:S,buffer:B,width:r,height:l}}function v(r){r&&(e.deleteTexture(r.texture),e.deleteFramebuffer(r.buffer))}function N(r,l){l&&e.deleteTexture(l);const u=e.createTexture();return e.bindTexture(e.TEXTURE_2D,u),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),u}let P=null,b=null,_=null,K=N(ve(" ",!1),null);const W=N(Be(),null);let $="",O=[0,ae,.1,.03],V=0,q=0,D=0,I=0,L=1,U=!0,Z=!1,C=0,H=0,Y=0,o=s?20:0,t=0,c=0,g=-100,w=[0,0],d=-1,M=null;const E={x:0,y:0,tx:0,ty:0},m={x:-1,y:-1,px:-1,py:-1,fresh:!1};let R=null;const A=[];function X(){if(!$)return;const r=L<.9,l=ve($,r);K=N(l,K);let u=Math.min(L*.45,.68),T=u*l.height/l.width;const S=r?.105:.085;T>S&&(u*=S/T,T=S),O=[0,r?ae+.07:ae,u,T]}function Q(){v(P);const r=xe[V];P=k(Math.max(2,Math.round(n.width*r)),Math.max(2,Math.round(n.height*r)),a?e.RGBA16F:e.RGBA8,!0)}function F(){const r=Math.min(window.devicePixelRatio||1,Ie),l=Math.max(2,Math.round(n.clientWidth*r)),u=Math.max(2,Math.round(n.clientHeight*r));if(!(l===D&&u===I)){if(D=l,I=u,L=D/I,n.width=D,n.height=I,Q(),h){v(b),v(_);const T=L>=1?te:Math.round(te*L),S=L>=1?Math.round(te/L):te;b=k(T,S,e.RG16F,!1),_=k(T,S,e.RG16F,!1);for(const B of[b,_])e.bindFramebuffer(e.FRAMEBUFFER,B.buffer),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT)}X()}}function j(r,l){!h||!b||!_||(e.useProgram(h.program),e.bindFramebuffer(e.FRAMEBUFFER,_.buffer),e.viewport(0,0,_.width,_.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,b.texture),e.uniform1i(h.at.uPrev,0),e.uniform2f(h.at.uTexel,1/_.width,1/_.height),e.uniform1f(h.at.uAspect,L),e.uniform1f(h.at.uHorizon,.5+z),e.uniform4f(h.at.uTouch,m.x,m.y,m.px,m.py),e.uniform1f(h.at.uForce,r),e.uniform4f(h.at.uDrop,...l),e.drawArrays(e.TRIANGLES,0,3),[b,_]=[_,b])}function G(r,l){if(!P)return;const u=Math.min(r-g,100);e.useProgram(f.program),e.bindFramebuffer(e.FRAMEBUFFER,P.buffer),e.viewport(0,0,P.width,P.height),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,b?b.texture:W),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,K),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,W),e.uniform1i(f.at.uSim,0),e.uniform1i(f.at.uTitle,1),e.uniform1i(f.at.uOrca,2),e.uniform2f(f.at.uRes,P.width,P.height),e.uniform1f(f.at.uTime,r),e.uniform1f(f.at.uBoot,o),e.uniform2f(f.at.uMouse,E.x,E.y),e.uniform3f(f.at.uPulse,w[0],w[1],u),e.uniform2f(f.at.uSimTexel,b?1/b.width:0,b?1/b.height:0),e.uniform1f(f.at.uSimOn,b&&!s?1:0),e.uniform4f(f.at.uTitleBox,O[0],O[1],O[2],O[3]),e.uniform1f(f.at.uLight,t),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,P.texture),e.generateMipmap(e.TEXTURE_2D),e.useProgram(y.program),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,D,I),e.uniform1i(y.at.uScene,0),e.uniform2f(y.at.uRes,D,I),e.uniform1f(y.at.uTime,r),e.uniform3f(y.at.uPulse,w[0],w[1],u),e.uniform1f(y.at.uDive,l),e.uniform1f(y.at.uStill,s?1:0),e.uniform1f(y.at.uLight,t),e.drawArrays(e.TRIANGLES,0,3)}function ie(r){if(!U)return;C=requestAnimationFrame(ie);const l=H?Math.min(r-H,100):16;H=r,Y+=l/1e3,o+=l/1e3,F(),l>Ue?q+=1:q=Math.max(0,q-1),q>45&&V<xe.length-1&&(V+=1,q=0,Q()),E.x+=(E.tx-E.x)*.06,E.y+=(E.ty-E.y)*.06,t+=(c-t)*Math.min(1,l/420);let u=0;if(m.fresh&&m.px>=0){const ne=Math.hypot((m.x-m.px)*L,m.y-m.py);u=Math.min(.32,ne*7)}const T=Math.random(),S=Math.pow(Math.random(),1.6)*(.5+z);j(u,R??[T,S,Math.random()<.6?.1:0,.02]),m.px=m.x,m.py=m.y,m.fresh=!1,R=null,j(0,A.shift()??[0,0,0,.02]);let B=0;if(d>=0&&(B=Math.min(1,(r-d)/pe),B>=1&&M)){const ne=M;M=null,ne()}G(Y,B)}function J(){F(),G(Ce,0)}function ee(r,l){const u=n.getBoundingClientRect();return{u:(r-u.left)/u.width,v:1-(l-u.top)/u.height}}const ue=()=>{cancelAnimationFrame(C),H=0,U&&!s&&document.visibilityState==="visible"&&(C=requestAnimationFrame(ie))},ce=r=>{r.preventDefault(),U=!1,cancelAnimationFrame(C)};return document.addEventListener("visibilitychange",ue),n.addEventListener("webglcontextlost",ce),s?(J(),window.addEventListener("resize",J)):C=requestAnimationFrame(ie),{pointer(r,l){const{u,v:T}=ee(r,l);E.tx=u-.5,E.ty=T-.5,m.px<0&&(m.px=u,m.py=T),m.x=u,m.y=T,m.fresh=!0},pulse(r,l){const{u,v:T}=ee(r,l);w=[(u-.5)*L,T-.5],g=Y,T<.5+z&&(R=[u,T,1.6,.05])},splash(r,l,u){const{u:T,v:S}=ee(r,l);S<.5+z&&(R=[T,S,u,.045])},locate:ee,ripple(r,l,u){l<.5+z&&A.length<Oe&&A.push([r,l,u,.035])},strike(r,l){w=[(r-.5)*L,l-.5],g=Y,l<.5+z&&(R=[r,l,1.6,.05])},title(r){var u;$=r;const l=()=>{Z||!U||(X(),s&&J())};l(),(u=document.fonts)==null||u.load(le,r).then(l,()=>{})},theme(r){c=r==="light"?1:0,s&&(t=c,J())},dive(){return s||!U?Promise.resolve():(d=performance.now(),new Promise(r=>{M=r,window.setTimeout(r,pe+400)}))},destroy(){var r;Z=!0,U=!1,cancelAnimationFrame(C),document.removeEventListener("visibilitychange",ue),n.removeEventListener("webglcontextlost",ce),window.removeEventListener("resize",J),(r=e.getExtension("WEBGL_lose_context"))==null||r.loseContext()}}}const ge="アイウエオカキクケコサシスセソタチツテト01<>/#_",qe=1100,Te="lab-share-gate-hint",Ee="lab-share-gate-sound",oe=.5+z,Ge=50,He=24,Ye=3200,Ke=1e4,re={u:.5,v:.77};function We({text:n}){const[s,e]=x.useState(n);return x.useEffect(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){e(n);return}const a=[...n],h=performance.now();let f=requestAnimationFrame(function y(p){const k=Math.min(1,(p-h)/qe),v=Math.floor(k*a.length);e(a.map((N,P)=>P<v||N===" "?N:ge[Math.floor(Math.random()*ge.length)]).join("")),k<1&&(f=requestAnimationFrame(y))});return()=>cancelAnimationFrame(f)},[n]),i.jsx("span",{"aria-label":n,children:s})}function $e(){const[n,s]=x.useState(()=>new Date);return x.useEffect(()=>{const e=window.setInterval(()=>s(new Date),1e3);return()=>window.clearInterval(e)},[]),i.jsx("time",{children:n.toLocaleTimeString("zh-CN",{hour12:!1})})}function et(){const n=x.useRef(null),s=x.useRef(null),e=x.useRef(null),a=x.useRef(null),h=x.useRef(document.title),[f,y]=x.useState(!1),[p,k]=x.useState(null),[v,N]=x.useState(null),[P,b]=x.useState(!1),[_,K]=x.useState(!1),[W,$]=x.useState(!1),[O,V]=x.useState(()=>!sessionStorage.getItem(Te)),q=x.useMemo(()=>window.matchMedia("(pointer: coarse)").matches,[]),D=ye(),I=x.useRef(D);I.current=D,x.useEffect(()=>{const o=n.current;if(!o)return;let t=null,c=0;const g=requestAnimationFrame(()=>{c=window.setTimeout(()=>{t=ze(o,window.matchMedia("(prefers-reduced-motion: reduce)").matches),s.current=t,t?(t.theme(I.current),t.title(h.current)):K(!0)},0)});let w=0;const d=E=>{var X;if(!t)return;t.pointer(E.clientX,E.clientY);const m=performance.now();if(m-w<Ge)return;w=m;const{u:R,v:A}=t.locate(E.clientX,E.clientY);R<0||R>1||A<0||A>1||(he("m",R,A),A<oe&&((X=a.current)==null||X.plink(R,A/oe,!1)))},M=E=>{const{x:m,y:R,strength:A}=E.detail;t==null||t.splash(m,R,A)};return window.addEventListener("pointermove",d,{passive:!0}),window.addEventListener("lab-share-splash",M),()=>{window.removeEventListener("pointermove",d),window.removeEventListener("lab-share-splash",M),cancelAnimationFrame(g),window.clearTimeout(c),t==null||t.destroy(),s.current=null}},[]),x.useEffect(()=>{var o;(o=s.current)==null||o.theme(D)},[D]),x.useEffect(()=>{const o=e.current;if(!o||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const t=new Map;let c=0;const g=d=>{const M=t.get(d);M&&(window.clearTimeout(M.rest),M.node.remove(),t.delete(d))},w=ke(d=>{var M,E,m,R,A,X,Q;if(d.t==="m"){let F=t.get(d.id);if(!F){if(t.size>=He)return;const G=document.createElement("i");G.className="gate-ghost",G.style.setProperty("--hue",String(d.hue)),o.appendChild(G),F={node:G,rest:0},t.set(d.id,F)}const{node:j}=F;j.style.left=`${d.x*100}%`,j.style.top=`${(1-d.y)*100}%`,j.classList.add("is-on"),window.clearTimeout(F.rest),F.rest=window.setTimeout(()=>j.classList.remove("is-on"),Ye),d.y<oe&&((M=s.current)==null||M.ripple(d.x,d.y,.16),(E=a.current)==null||E.plink(d.x,d.y/oe,!0))}else d.t==="p"?((m=s.current)==null||m.strike(d.x,d.y),(R=a.current)==null||R.thunder()):d.t==="out"?g(d.id):d.t==="say"&&((A=s.current)==null||A.title(d.text),(X=s.current)==null||X.strike(re.u,re.v),(Q=a.current)==null||Q.thunder(),window.clearTimeout(c),c=window.setTimeout(()=>{var F,j;(F=s.current)==null||F.title(h.current),(j=s.current)==null||j.strike(re.u,re.v)},Ke))});return()=>{w(),window.clearTimeout(c),[...t.keys()].forEach(g)}},[]),x.useEffect(()=>{if(localStorage.getItem(Ee)!=="1")return;const o=()=>void L(!0);return window.addEventListener("pointerdown",o,{once:!0}),()=>window.removeEventListener("pointerdown",o)},[]),x.useEffect(()=>()=>{var o;(o=a.current)==null||o.destroy(),a.current=null},[]);async function L(o){var c,g;if(localStorage.setItem(Ee,o?"1":"0"),!o){(c=a.current)==null||c.destroy(),a.current=null,y(!1);return}if(a.current)return;const{createSound:t}=await Se(async()=>{const{createSound:w}=await import("./sound-CURybS73.js");return{createSound:w}},[]);a.current||!((g=n.current)!=null&&g.isConnected)||(a.current=t(),y(!!a.current))}x.useEffect(()=>{let o=!1;return we().then(t=>{var c;o||(k(t),document.title=t.name,h.current=t.name,(c=s.current)==null||c.title(t.name))},()=>{var t;o||(b(!0),(t=s.current)==null||t.title(document.title))}),Promise.all([fe("/api/apps"),fe("/api/shares")]).then(([t,c])=>{o||N({apps:be(t).length,reads:c.filter(g=>g.kind!=="deck").length,decks:c.filter(g=>g.kind==="deck").length})},()=>!o&&b(!0)),()=>{o=!0}},[]);const U=x.useMemo(()=>{const o=(p==null?void 0:p.hidden)??[],t=[{key:"home",title:"回到卓远手记",sub:"个人博客主页",href:"/"},{key:"tour",title:"看一遍短片",sub:"跟着滚动播放的自我介绍",href:"/lab/tour"},{key:"phone",title:"打开手机",sub:v?`${v.apps} 个小应用都装在里面`:"好玩的都装在里面",href:"/phone"}];return o.includes("read")||t.push({key:"read",title:"读点东西",sub:v?`${v.reads} 篇文章和笔记`:"文章和笔记",href:"/read"}),!o.includes("deck")&&(v!=null&&v.decks)&&t.push({key:"deck",title:"看 PPT",sub:`${v.decks} 份可以翻页放映`,href:"/deck"}),o.includes("play")||t.push({key:"play",title:"去游乐场",sub:"能直接上手玩的小东西",href:"/play"}),o.includes("demo")||t.push({key:"demo",title:"看 Demo",sub:"跑在这里的技术小样",href:"/demo"}),o.includes("lab")||t.push({key:"lab",title:"进实验室",sub:"更重的实验都在这里",href:"/lab"}),o.includes("board")||t.push({key:"board",title:"留个脚印",sub:"给李卓远留言",href:"/board"}),t.push({key:"find",title:"搜一下",sub:"按 / 键也行",run:de}),t},[p,v]);function Z(o){var c;if(W)return;$(!0),(((c=s.current)==null?void 0:c.dive())??Promise.resolve()).then(()=>_e(o))}function C(o,t){o.metaKey||o.ctrlKey||o.shiftKey||o.button!==0||(o.preventDefault(),Z(t))}x.useEffect(()=>{const o=t=>{var g,w;if(t.metaKey||t.ctrlKey||t.altKey||(g=t.target)!=null&&g.closest("input, textarea, select, [contenteditable]"))return;const c=U[Number(t.key)-1];c&&(c.href?Z(c.href):(w=c.run)==null||w.call(c))};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)});function H(o){var c,g,w,d;if(o.target.closest("a, button"))return;(c=s.current)==null||c.pointer(o.clientX,o.clientY),(g=s.current)==null||g.pulse(o.clientX,o.clientY),(w=a.current)==null||w.thunder();const t=(d=s.current)==null?void 0:d.locate(o.clientX,o.clientY);t&&he("p",Math.min(1,Math.max(0,t.u)),Math.min(1,Math.max(0,t.v))),O&&(sessionStorage.setItem(Te,"1"),V(!1))}const Y=(p==null?void 0:p.name)??document.title;return i.jsxs("div",{className:`gate${_?" is-flat":""}${W?" is-leaving":""}`,onPointerDown:H,children:[i.jsx("canvas",{ref:n,className:"gate-canvas","aria-hidden":"true"}),i.jsx("div",{ref:e,className:"gate-ghosts","aria-hidden":"true"}),i.jsxs("div",{className:"gate-frame","aria-hidden":"true",children:[i.jsx("i",{}),i.jsx("i",{}),i.jsx("i",{}),i.jsx("i",{})]}),i.jsx("h1",{className:"gate-name",children:Y}),i.jsxs("header",{className:"gate-bar",children:[i.jsxs("span",{className:"gate-brand",children:[i.jsx(Re,{}),i.jsxs("span",{children:["PLAYGROUND ",i.jsx("i",{children:"//"})," ",i.jsx($e,{})]})]}),i.jsx("span",{className:"gate-tag","aria-hidden":"true",children:"SECTOR.07 · NODE.2077"}),i.jsx("span",{className:"gate-gap"}),i.jsxs("button",{type:"button",className:`gate-chip gate-sound${f?" is-on":""}`,"aria-pressed":f,"aria-label":f?"关掉声音":"打开声音",onClick:()=>void L(!f),children:[i.jsxs("i",{"aria-hidden":"true",children:[i.jsx("b",{}),i.jsx("b",{}),i.jsx("b",{})]}),i.jsx("span",{children:f?"声音开着":"打开声音"})]}),i.jsxs("button",{type:"button",className:"gate-chip",onClick:de,children:["搜索 ",i.jsx("kbd",{children:"/"})]}),i.jsx("a",{className:"gate-chip gate-chip-hot",href:me("/phone"),onClick:o=>C(o,"/phone"),children:"打开手机"})]}),i.jsx(Le,{className:"gate-mode"}),i.jsxs("nav",{className:"gate-menu","aria-label":"从这里进去",children:[i.jsxs("p",{className:"gate-line",children:[i.jsx("b",{children:">"}),p?i.jsx(We,{text:p.tagline||"欢迎，随便逛逛"}):P?"内容清单暂时没取到，下面的入口照常能用。":"正在点亮这座城……"]}),i.jsx("ol",{children:U.map((o,t)=>{const c=i.jsxs(i.Fragment,{children:[i.jsx("span",{className:"gate-no",children:String(t+1).padStart(2,"0")}),i.jsx("strong",{children:o.title}),i.jsx("span",{className:"gate-sub",children:o.sub}),i.jsx("span",{className:"gate-go","aria-hidden":"true",children:"→"})]});return i.jsx("li",{style:{animationDelay:`${.9+t*.09}s`},children:o.href?i.jsx("a",{href:me(o.href),onClick:g=>C(g,o.href),children:c}):i.jsx("button",{type:"button",onClick:o.run,children:c})},o.key)})}),v&&i.jsxs("p",{className:"gate-meta","aria-hidden":"true",children:[i.jsxs("span",{children:["READ ",i.jsx("b",{children:String(v.reads).padStart(2,"0")})]}),i.jsxs("span",{children:["APP ",i.jsx("b",{children:String(v.apps).padStart(2,"0")})]}),i.jsxs("span",{children:["DECK ",i.jsx("b",{children:String(v.decks).padStart(2,"0")})]})]})]}),O&&!_&&i.jsx("p",{className:"gate-hint","aria-hidden":"true",children:q?"划一划水面，再点一下天空":"动动鼠标搅一搅水面，点一下让全城跳闸；打开声音，水面会跟着响"})]})}export{et as default};
