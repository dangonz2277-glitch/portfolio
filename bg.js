/* Fondo inmersivo: polvo cósmico con profundidad (WebGL, la GPU mueve las partículas).
   Respaldo automático: puntos 2D si el navegador no soporta WebGL.
   API: BG.ripple(x,y,amp,delay) · BG.travel(dir)  (dir = 1 avanza, -1 retrocede) */
(function () {
'use strict';
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const glow = document.getElementById('glow');
const DPR_MAX = 1.5, MAXRIP = 6;
let canvas = document.getElementById('bg'), usedGL = false, ren = null;
let W = innerWidth, H = innerHeight, dpr = 1;
let mx = -999, my = -999, sx = W / 2, sy = H / 2, lastAct = 0, last = 0, tr = 0, vel = 0;
const rip = [];

/* ---------- entrada ---------- */
const act = () => { lastAct = performance.now(); };
function pointer(x, y) {
  mx = x; my = y; act();
  if (glow) { glow.classList.add('on'); glow.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
}
addEventListener('mousemove', e => pointer(e.clientX, e.clientY));
addEventListener('touchmove', e => pointer(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
addEventListener('click', e => ripple(e.clientX, e.clientY, .5));
function ripple(x, y, amp = 1, delay = 0) {
  rip.push({ x, y, t: performance.now() + delay * 1000, a: amp });
  if (rip.length > 12) rip.shift();
  act();
}
function travel(dir) { if (!reduce) vel += dir * 1.1; act(); }

/* ---------- WebGL ---------- */
const VS = `
attribute vec3 aP;      // x,y en [-1,1], profundidad inicial
attribute vec2 aR;      // aleatorios por partícula
uniform vec2 uRes;      // tamaño en px CSS
uniform float uT, uTr, uDpr;
uniform vec2 uM, uPar;  // mouse suavizado (px) y paralaje (-1..1)
uniform vec4 uRip[${MAXRIP}]; // x, y, radio, fuerza
varying float vA;
varying vec3 vC;
void main(){
  float t = fract(aP.z - uTr);                 // 0 = cerca, 1 = lejos
  vec2 n = aP.xy / mix(0.62, 1.18, t);         // perspectiva suave
  n += uPar * (0.07 * (1.0 - t) + 0.012);      // paralaje: lo cercano se mueve más
  vec2 pix = vec2(n.x * .5 + .5, .5 - n.y * .5) * uRes;
  float w = sin(pix.x * .012 + uT * .6) * cos(pix.y * .015 - uT * .5) * .5;
  vec2 dm = pix - uM; float d = length(dm);
  w += sin(d * .028 - uT * 2.2) * exp(-d / 260.) * 1.1;   // onda del mouse
  w += .3 * sin(t * 9.0 - uT * 1.3 + pix.x * .004);       // onda que cruza la profundidad
  vec2 off = vec2(0.);
  for (int i = 0; i < ${MAXRIP}; i++) {
    vec4 r = uRip[i]; vec2 rv = pix - r.xy; float rd = length(rv), k = rd - r.z;
    float f = exp(-k * k / 26000.) * r.w;
    w += f * 1.8; off += rv / (rd + .001) * f * 6.;
  }
  pix += off + dm / (d + 1.) * w * 1.2;
  gl_Position = vec4(pix.x / uRes.x * 2. - 1., 1. - pix.y / uRes.y * 2., 0., 1.);
  float v = clamp((w + .8) / 2.6, 0., 1.), q = v * v;
  float fade = smoothstep(0., .08, t) * smoothstep(1., .92, t);
  float tw = .85 + .15 * sin(uT * (.6 + aR.x * 2.) + aR.y * 40.);
  vC = vec3(7. + q * 70., 4. + q * 36., 16. + q * 125.) / 255.;   // morado medianoche
  vA = fade * tw * mix(.55, 1., t) * (.6 + .4 * aR.x);
  gl_PointSize = (0.9 + aR.x * .8 + v * 1.5) * mix(2.0, .75, t) * uDpr;
}`;
const FS = `
precision mediump float;
varying float vA; varying vec3 vC;
void main(){
  vec2 p = gl_PointCoord * 2. - 1.;
  float a = smoothstep(1., .15, dot(p, p)) * vA;
  gl_FragColor = vec4(vC * a * 3.4, 1.);
}`;

function makeGL() {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  usedGL = true;
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = gl.createProgram();
  gl.attachShader(pr, vs); gl.attachShader(pr, fs);
  gl.bindAttribLocation(pr, 0, 'aP'); gl.bindAttribLocation(pr, 1, 'aR');
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  const U = {};
  ['uRes', 'uT', 'uTr', 'uDpr', 'uM', 'uPar', 'uRip'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
  const buf = gl.createBuffer(), ra = new Float32Array(MAXRIP * 4);
  let N = 0;
  function fill() {
    N = Math.max(3500, Math.min(26000, W * H / 70 | 0));
    const d = new Float32Array(N * 5);
    for (let i = 0; i < d.length; i++) d[i] = Math.random();
    for (let i = 0; i < N; i++) { d[i * 5] = d[i * 5] * 2 - 1; d[i * 5 + 1] = d[i * 5 + 1] * 2 - 1; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
  }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 1);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ren = null; });
  canvas.addEventListener('webglcontextrestored', () => { ren = makeGL(); if (ren) ren.resize(); });
  return {
    resize() {
      canvas.width = W * dpr | 0; canvas.height = H * dpr | 0;
      gl.viewport(0, 0, canvas.width, canvas.height); fill();
    },
    draw(now) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let i = 0; i < ra.length; i += 4) { ra[i] = ra[i + 1] = ra[i + 3] = 0; ra[i + 2] = 1e5; }
      let k = 0;
      for (let j = Math.max(0, rip.length - MAXRIP); j < rip.length; j++) {
        const r = rip[j], age = (now - r.t) / 1000;
        if (age < 0) continue;
        ra[k] = r.x; ra[k + 1] = r.y; ra[k + 2] = age * 900; ra[k + 3] = Math.exp(-age * .8) * r.a; k += 4;
      }
      gl.uniform2f(U.uRes, W, H);
      gl.uniform1f(U.uT, now / 1000); gl.uniform1f(U.uTr, tr); gl.uniform1f(U.uDpr, dpr);
      gl.uniform2f(U.uM, sx, sy);
      gl.uniform2f(U.uPar, -(sx / W * 2 - 1), -(1 - sy / H * 2));
      gl.uniform4fv(U.uRip, ra);
      gl.drawArrays(gl.POINTS, 0, N);
    }
  };
}

/* ---------- respaldo 2D (sin WebGL) ---------- */
function make2D() {
  const x = canvas.getContext('2d'); if (!x) return null;
  const G = 9, NB = 28;
  let cols, rows, N, pX, pY, ib, order, sinC, cosR;
  const cnt = new Uint32Array(NB + 1), pos = new Uint32Array(NB + 1), fills = [], half = [];
  for (let b = 0; b < NB; b++) {
    const v = (b + .5) / NB, q = v * v;
    fills.push(`rgb(${7 + q * 70 | 0},${4 + q * 36 | 0},${16 + q * 125 | 0})`); half.push((.35 + v) * .886);
  }
  return {
    resize() {
      canvas.width = W * dpr | 0; canvas.height = H * dpr | 0; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / G); rows = Math.ceil(H / G); N = cols * rows;
      pX = new Float32Array(N); pY = new Float32Array(N); ib = new Uint8Array(N); order = new Uint32Array(N);
      sinC = new Float32Array(cols); cosR = new Float32Array(rows);
    },
    draw(now) {
      const t = now / 1000, R = [];
      for (const r of rip) { const age = (now - r.t) / 1000; if (age >= 0) R.push(r.x, r.y, age * 900, Math.exp(-age * .8) * r.a); }
      const nr = R.length;
      for (let i = 0; i < cols; i++) sinC[i] = Math.sin((G / 2 + i * G) * .012 + t * .6);
      for (let j = 0; j < rows; j++) cosR[j] = Math.cos((G / 2 + j * G) * .015 - t * .5);
      cnt.fill(0);
      let n = 0;
      for (let j = 0; j < rows; j++) {
        const py = G / 2 + j * G, cr = cosR[j] * .5, dy = py - sy;
        for (let i = 0; i < cols; i++) {
          const px = G / 2 + i * G, dx = px - sx, d = Math.sqrt(dx * dx + dy * dy);
          let w = sinC[i] * cr + Math.sin(d * .028 - t * 2.2) * Math.exp(-d / 260) * 1.1, ox = 0, oy = 0;
          for (let q = 0; q < nr; q += 4) {
            const rx = px - R[q], ry = py - R[q + 1], rd = Math.sqrt(rx * rx + ry * ry), kk = rd - R[q + 2];
            if (kk * kk < 160000) { const f = Math.exp(-kk * kk / 26000) * R[q + 3]; w += f * 1.8; if (rd > 0) { ox += rx / rd * f * 6; oy += ry / rd * f * 6; } }
          }
          let v = (w + .8) / 2.6; v = v < 0 ? 0 : v > 1 ? 1 : v;
          const b = Math.min(NB - 1, v * NB | 0);
          ib[n] = b; cnt[b]++;
          pX[n] = px + ox + dx / (d + 1) * w * 1.2; pY[n] = py + oy + dy / (d + 1) * w * 1.2; n++;
        }
      }
      pos[0] = 0; for (let b = 0; b < NB; b++) pos[b + 1] = pos[b] + cnt[b];
      const fp = pos.slice();
      for (let k = 0; k < N; k++) order[fp[ib[k]]++] = k;
      x.clearRect(0, 0, W, H);
      for (let b = 0; b < NB; b++) {
        if (pos[b] === pos[b + 1]) continue;
        const hh = half[b], s2 = hh * 2;
        x.fillStyle = fills[b]; x.beginPath();
        for (let m = pos[b]; m < pos[b + 1]; m++) { const k = order[m]; x.rect(pX[k] - hh, pY[k] - hh, s2, s2); }
        x.fill();
      }
    }
  };
}

/* ---------- bucle ---------- */
function size() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, DPR_MAX);
  if (ren) ren.resize();
}
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 120); });
document.addEventListener('visibilitychange', () => { last = 0; });

function frame(now) {
  requestAnimationFrame(frame);
  if (!ren) return;
  const idle = !rip.length && now - lastAct > 2500 && Math.abs(vel) < .02;
  if (now - last < 1000 / (reduce ? 8 : idle ? 15 : 30) - 2) return;      // 30 fps · 15 en reposo
  const dt = Math.min((now - last) / 1000, .2); last = now;
  if (mx < -900) { sx = W / 2; sy = H / 2; }
  else { const k = 1 - Math.pow(.88, dt * 60); sx += (mx - sx) * k; sy += (my - sy) * k; }
  for (let i = rip.length - 1; i >= 0; i--) if (now - rip[i].t > 3500) rip.splice(i, 1);
  vel *= Math.exp(-dt / .9); if (Math.abs(vel) < .005) vel = 0;
  tr += ((reduce ? 0 : .018) + vel) * dt; tr -= Math.floor(tr);          // deriva lenta + avance al cambiar de pestaña
  ren.draw(now);
}

ren = makeGL();
if (!ren && usedGL) { const n = canvas.cloneNode(false); canvas.replaceWith(n); canvas = n; }   // contexto GL inservible: canvas nuevo
if (!ren) ren = make2D();
size();
requestAnimationFrame(frame);
window.BG = { ripple, travel };
})();
