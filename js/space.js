/* The solar system and the galaxy. The camera is really 3D; everything it sees is drawn as flat poster shapes. */
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/* wrapping value noise on a lattice, quick enough to paint planets at load */
const LAT = Float32Array.from({ length: 65536 }, (_, i) => h(i % 7919, floor(i / 7919) + 3));
const noise = (u, v, per, s) => { const i = floor(u), j = floor(v), f = u - i, q = v - j, a = f * f * (3 - 2 * f), b = q * q * (3 - 2 * q), L = (m, n) => LAT[((((m % per) + per) % per) * 157 + ((n + 512) & 255) * 263 + s * 7919) & 65535]; return mix(mix(L(i, j), L(i + 1, j), a), mix(L(i, j + 1), L(i + 1, j + 1), a), b) };
const fbm = (u, v, per, s, o = 4) => { let a = .5, r = 0, t = 0; while (o--) { r += a * noise(u, v, per, s); t += a; u *= 2; v *= 2; per *= 2; a *= .5; s++ } return r / t };
const TW = 1024, TH = 512;
const steps = (cols, v) => cols[clamp(floor(v * cols.length), 0, cols.length - 1)];
/* rough outlines, longitude then latitude, so Earth is recognizably Earth */
const LAND = [
  [-168, 66, -150, 71, -125, 70, -95, 72, -82, 67, -65, 60, -56, 52, -66, 45, -75, 38, -81, 30, -81, 25, -90, 30, -97, 26, -95, 18, -87, 21, -83, 10, -78, 8, -90, 14, -105, 20, -112, 28, -118, 34, -124, 42, -128, 51, -145, 60, -160, 57],
  [-78, 8, -62, 10, -50, 1, -35, -6, -39, -16, -48, -27, -58, -36, -66, -45, -69, -54, -74, -50, -72, -33, -70, -18, -80, -5], [-50, 82, -22, 80, -22, 70, -42, 60, -53, 67, -60, 76],
  [-10, 36, -9, 43, 0, 48, 8, 54, 6, 60, 15, 69, 28, 71, 45, 67, 70, 72, 100, 77, 140, 73, 178, 68, 162, 60, 155, 52, 140, 54, 130, 42, 121, 38, 121, 30, 108, 20, 106, 10, 100, 14, 97, 18, 88, 22, 80, 8, 73, 19, 66, 25, 57, 26, 52, 17, 44, 13, 35, 29, 36, 36, 27, 38, 22, 37, 15, 40, 8, 44, 0, 39],
  [-17, 15, -10, 30, 0, 36, 11, 37, 20, 31, 33, 31, 43, 12, 51, 11, 40, -5, 40, -16, 33, -27, 20, -35, 14, -20, 9, 0, 8, 5, -8, 5], [114, -22, 130, -12, 137, -15, 142, -11, 153, -26, 149, -38, 138, -35, 128, -32, 115, -34], [44, -13, 50, -16, 46, -25, 43, -22], [96, 5, 105, -6, 118, -8, 119, 5, 109, 2], [132, -2, 145, -5, 150, -10, 138, -8], [130, 32, 141, 38, 142, 44, 137, 36], [-6, 50, 1, 52, -3, 59, -6, 56]];
function texture(id) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const k = c.getContext('2d', { willReadFrequently: true });
  const px = fn => { const im = k.createImageData(TW, TH), d = im.data; for (let j = 0, o = 0; j < TH; j++)for (let i = 0; i < TW; i++, o += 4) { const p = fn(i / TW, j / TH); d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255 } k.putImageData(im, 0, 0) };
  const blob = (col, u, v, a, b = a, r = 0) => { for (const s of [-1, 0, 1]) { k.fillStyle = col; k.beginPath(); k.ellipse((u + s) * TW, v * TH, a * 2 / max(.3, sin(v * PI)), b * 2, r, 0, TAU); k.fill() } };
  const pal = (...a) => a.map(hex), F = (u, v, f, s, o) => fbm(u * f, v * f / 2, f, s, o);
  if (id == 'mercury') { const p = pal('#7d6a68', '#97827a', '#b39c8c', '#c9b29e'); px((u, v) => steps(p, F(u, v, 8, 1) * 1.5 - .25)); for (let i = 0; i < 90; i++) { const u = h(i, 1), v = .08 + .84 * h(i, 2), r = 1.5 + h(i, 3) ** 3 * 13; blob('#dcc7b0', u, v, r * 1.18); blob('#77625f', u, v, r); blob('#94807a', u + .001, v + .004, r * .8) } }
  if (id == 'venus') { const p = pal('#c9863a', '#dda04a', '#ecb964', '#f5d08a', '#fbe3b0'); px((u, v) => { const w = v + .09 * abs(((u * 2) % 1) * 2 - 1) * (v > .5 ? -1 : 1) * 0 + .05 * F(u, v, 4, 5); return steps(p, F(u + abs(v - .5) * .6, w * 5, 4, 2, 5) * 1.6 - .3) }) }
  if (id == 'earth') {
    const p = pal('#1f6fb8', '#2a82c9', '#3b95d8'); px((u, v) => steps(p, F(u, v, 6, 1) * 1.5 - .25)); k.fillStyle = '#5fae62'; for (const q of LAND) { k.beginPath(); for (let i = 0; i < q.length; i += 2)k.lineTo((q[i] + 180) / 360 * TW, (90 - q[i + 1]) / 180 * TH); k.closePath(); k.fill() }
    const im = k.getImageData(0, 0, TW, TH), d = im.data, C = hex('#ffffff'); for (let j = 0, o = 0; j < TH; j++)for (let i = 0; i < TW; i++, o += 4) { const u = i / TW, v = j / TH, lat = abs(v - .5) * 180, green = d[o + 1] > d[o + 2]; let c2; if (green) { const dry = (lat > 13 && lat < 33 && F(u, v, 8, 9) > .4); if (dry) c2 = hex('#e3c27e'); else if (F(u, v, 10, 4) > .55) c2 = hex('#3f8f56') } if (lat > 76 + 6 * F(u, v, 8, 6)) c2 = C; if (F(u, v * 2.2, 7, 12, 5) > .63) c2 = C; if (c2) { d[o] = c2[0]; d[o + 1] = c2[1]; d[o + 2] = c2[2] } } k.putImageData(im, 0, 0)
  }
  if (id == 'mars') { const p = pal('#8f3a28', '#b84d2e', '#d4633a', '#e67d4c', '#f09a68'); px((u, v) => { const lat = abs(v - .5) * 180; if (v < .5 ? lat > 80 + 5 * F(u, v, 8, 3) : lat > 83) return [255, 244, 232]; return steps(p, F(u, v, 5, 7, 5) * 1.9 - .4 + .12 * cos(v * 6)) }); k.strokeStyle = '#6d2420'; k.lineCap = 'round'; k.lineWidth = 8; k.beginPath(); k.moveTo(.23 * TW, .535 * TH); k.quadraticCurveTo(.3 * TW, .56 * TH, .37 * TW, .545 * TH); k.stroke(); blob('#f3ab7c', .13, .4, 9); blob('#a8452c', .13, .4, 3); for (const [u, v] of [[.19, .47], [.18, .5], [.17, .54]]) { blob('#f3ab7c', u, v, 5); blob('#a8452c', u, v, 1.7) } }
  if (id == 'jupiter') { const p = pal('#a65a42', '#c67a52', '#dda273', '#eec79a', '#f8e2c0'); px((u, v) => { const b = v + .022 * (F(u, v * 3, 10, 2) - .5) + .012 * sin(u * TAU * 6 + v * 40), q = .5 + .34 * sin(b * 47) + .22 * sin(b * 21 + 1); return steps(p, clamp(q * (1 - .5 * ss(.3, .5, abs(v - .5))) + .3 * (F(u, v * 4, 14, 5) - .5) + .1)) }); blob('#f8e2c0', .62, .63, 31, 15); blob('#c44f30', .62, .63, 26, 11); blob('#dd6a44', .62, .63, 18, 7); blob('#c44f30', .62, .63, 9, 3); for (let i = 0; i < 7; i++)blob('#fbecd2', .1 + i * .07, .72, 5, 3) }
  if (id == 'saturn') { const p = pal('#c9995c', '#dcb171', '#eac88c', '#f3daa8', '#f9e8c4'); px((u, v) => steps(p, clamp(.55 + .28 * sin(v * 33 + .4) + .2 * sin(v * 71) - .3 * ss(.25, .5, abs(v - .5)) + .08 * (F(u, v * 5, 10, 5) - .5)))) }
  if (id == 'uranus') { const p = pal('#74c5c8', '#8ad4d3', '#a2e1dd', '#c0eee8'); px((u, v) => steps(p, clamp(.95 - v * .95 + .05 * sin(v * 50)))) }
  if (id == 'neptune') { const p = pal('#2746ac', '#3360cc', '#427ade', '#5c96ec'); px((u, v) => steps(p, clamp(.5 + .3 * sin(v * 26) + .5 * (F(u, v * 5, 8, 4) - .5)))); blob('#1c3590', .55, .62, 24, 11); for (let i = 0; i < 14; i++)blob('#e2f0ff', h(i, 1), .25 + h(i, 2) * .5, 9 + h(i, 3) * 15, 1.5); blob('#fff', .55, .68, 18, 1.8) }
  if (id == 'pluto') { const p = pal('#7a5348', '#a87d68', '#cba48a', '#e3c6ac'); px((u, v) => steps(p, F(u, v, 6, 3) * 1.6 - .3 + .2 * (.5 - v))); k.fillStyle = '#fff3e2'; for (const s of [0]) { k.beginPath(); k.moveTo(.5 * TW, .66 * TH); k.bezierCurveTo(.36 * TW, .5 * TH, .42 * TW, .34 * TH, .5 * TW, .43 * TH); k.bezierCurveTo(.58 * TW, .34 * TH, .64 * TW, .5 * TH, .5 * TW, .66 * TH); k.fill() } }
  return k.getImageData(0, 0, TW, TH).data;
}
const TEX = {}, MAPS = {}, BALL = {};
/* for each pixel of a globe of this size and tilt: where on the map it looks */
function ballMap(n, tilt) {
  const key = n + '|' + tilt; if (MAPS[key]) return MAPS[key]; const lon = new Float32Array(n * n), lat = new Int32Array(n * n), nx = new Float32Array(n * n), ny = new Float32Array(n * n), nz = new Float32Array(n * n), a = new Uint8Array(n * n), ct = cos(tilt), st = sin(tilt), ck = cos(.32), sk = sin(.32);
  for (let j = 0, o = 0; j < n; j++)for (let i = 0; i < n; i++, o++) { const X = (i + .5) / n * 2 - 1, Y = (j + .5) / n * 2 - 1, r2 = X * X + Y * Y; const e = (1 - sqrt(r2)) * n / 2 + .5; a[o] = clamp(e) * 255; if (e <= 0) continue; const Z = sqrt(max(0, 1 - r2)); nx[o] = X; ny[o] = Y; nz[o] = Z; const u = X * ct + Y * st, v = -X * st + Y * ct, v2 = v * ck + Z * sk * -1, z2 = Z * ck + v * sk; lon[o] = atan2(u, z2) / TAU; lat[o] = clamp(floor((Math.asin(clamp(v2, -1, 1)) / PI + .5) * TH), 0, TH - 1) * TW }
  return MAPS[key] = { lon, lat, nx, ny, nz, a };
}
function globe(p, R, rot, lx, ly, lz) {
  const n = R < 14 ? 28 : R < 30 ? 60 : R < 70 ? 140 : R < 110 ? 280 : R < 150 ? 420 : 560, b = BALL[p.id] ||= document.createElement('canvas'); if (b.width != n) { b.width = b.height = n }
  const k = b.getContext('2d'), im = b._im?.width == n ? b._im : b._im = k.createImageData(n, n), d = im.data, m = ballMap(n, p.tilt), t = TEX[p.id] ||= texture(p.id);
  for (let o = 0, q = 0; o < n * n; o++, q += 4) {
    const al = m.a[o]; if (!al) { d[q + 3] = 0; continue } let u = m.lon[o] + rot; u -= floor(u); const s = (m.lat[o] + floor(u * TW)) * 4, l = m.nx[o] * lx + m.ny[o] * ly + m.nz[o] * lz;
    const f = l > .42 ? 1 : l > .06 ? .8 : l > -.16 ? .5 : .27, hi = l > .9 ? 16 : 0; d[q] = t[s] * f + (1 - f) * 22 + hi; d[q + 1] = t[s + 1] * f + (1 - f) * 12 + hi; d[q + 2] = t[s + 2] * f + (1 - f) * 62 + hi; d[q + 3] = al
  }
  k.putImageData(im, 0, 0); return b;
}
function rings(sx, sy, R, front, kind) {
  const c = main; c.save(); c.translate(sx, sy); c.rotate(kind == 'saturn' ? -.3 : 1.42); c.scale(1, kind == 'saturn' ? .34 : .3); c.beginPath(); c.rect(-R * 3, front ? 0 : -R * 9, R * 6, R * 9); c.clip();
  for (const [r, w, col] of kind == 'saturn' ? [[1.36, .16, '#8d7560'], [1.64, .38, '#f0dcb0'], [1.76, .05, '#c9ad82'], [2.1, .28, '#d8bd90'], [2.2, .03, '#8d7560']] : [[1.72, .02, '#dffaf6'], [1.9, .05, '#dffaf6']]) { c.strokeStyle = col; c.lineWidth = R * w; c.globalAlpha = kind == 'saturn' ? 1 : .75; c.beginPath(); c.arc(0, 0, R * r, 0, TAU); c.stroke() }
  c.restore();
}

const DAY0 = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 864e5;
let days = DAY0, trueK = 0;
/* the planet's real direction from the Sun on this date */
function place(p) { const c = days / 36525, L = (p.L + p.n * c) * PI / 180, M = L - p.w * PI / 180, e = p.e, a = L + 2 * e * sin(M) + 1.25 * e * e * sin(2 * M), r = mix(p.R, p.au * 400 / 30.07, trueK); return { a, r, X: cos(a) * r, Z: sin(a) * r } }

const cam = { yaw: -.6, pitch: .5, dist: 900, X: 0, Z: 0, ox: 0, oy: 0, gz: 0 };
let F = 900;
function project(X, Y, Z) { const a = X - cam.X, b = Z - cam.Z, cy = cos(cam.yaw), sy = sin(cam.yaw), cp = cos(cam.pitch), sp = sin(cam.pitch), u = a * cy - b * sy, w = a * sy + b * cy, up = Y * cp + w * sp, dep = cam.dist + w * cp - Y * sp, k = F / max(1, dep); return { x: W / 2 + cam.ox + u * k, y: H / 2 + cam.oy - up * k, k, dep } }
let hits = [];
const STAR = Array.from({ length: 420 }, (_, i) => [h(i, 91) * TAU, h(i, 92) * 2 - 1, h(i, 93)]);
function backdrop() {
  const c = main, q = c.createRadialGradient(W / 2 + cam.ox, H / 2 + cam.oy, 0, W / 2 + cam.ox, H / 2 + cam.oy, max(W, H) * .8); q.addColorStop(0, '#2c1a52'); q.addColorStop(.45, '#1b1140'); q.addColorStop(1, '#0c0824'); c.fillStyle = q; c.fillRect(0, 0, W, H);
  for (const [a, b, z] of STAR) { let u = ((a + cam.yaw * .5) % TAU + TAU) % TAU / TAU * (W + 60) - 30, v = ((b * .5 + .5 + cam.pitch * .25) % 1 + 1) % 1 * H, r = .4 + z ** 4 * 1.7; c.globalAlpha = .3 + .6 * abs(sin(T * (.3 + z * .6) + a * 9)); c.fillStyle = z > .8 ? '#ffd9b0' : z < .15 ? '#b8ccff' : '#fff'; c.beginPath(); c.arc(u, v, r, 0, TAU); c.fill() } c.globalAlpha = 1;
}
function drawSun(s, R) {
  const c = main, dot = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(s.x, s.y, r, 0, TAU); c.fill() };
  if (R > 3) { c.save(); c.translate(s.x, s.y); c.rotate(T * .03); for (let i = 0; i < 24; i++) { c.rotate(TAU / 24); c.fillStyle = '#ff7a3a30'; c.beginPath(); c.moveTo(-R * .16, 0); c.lineTo(0, -R * (i % 2 ? 2.7 : 2.1) - sin(T * 1.2 + i) * R * .06); c.lineTo(R * .16, 0); c.fill() } c.restore(); dot(R * 1.62, '#f0523838'); dot(R * 1.32, '#ff8a3c80') }
  dot(max(1.2, R), '#ffb23e'); if (R > 3) { dot(R * .84, '#ffd25e'); dot(R * .62, '#fff0b8') }
}
function drawSystem(focus, labels, alpha, near = 0) {
  const c = main; hits = []; const list = PLANETS.filter(p => !p.secret || STATE.pluto).map(p => { const q = place(p), s = project(q.X, 0, q.Z); return { p, q, s, R: max(1.6, mix(p.r * mix(W < 761 ? 1.7 : 1.3, 1, near), .02, ss(0, 1, trueK)) * s.k) } }), boxes = [];
  c.globalAlpha = alpha; c.lineWidth = 1.2;
  for (const { p, q } of list) { const on = focus == p.id; c.strokeStyle = on ? '#ffd25e' : '#f3dcc2'; c.globalAlpha = alpha * (on ? .75 : .26) * (cam.dist < 160 ? clamp((cam.dist - 40) / 120) : 1); if (c.globalAlpha < .01) continue; if (p.secret) c.setLineDash([4, 6]); c.beginPath(); let pen = 0; for (let i = 0; i <= 120; i++) { const a = q.a + i * TAU / 120, s = project(cos(a) * q.r, 0, sin(a) * q.r); if (s.dep < 8) { pen = 0; continue } pen ? c.lineTo(s.x, s.y) : c.moveTo(s.x, s.y); pen = 1 } c.stroke(); c.setLineDash([]) }
  const sun = project(0, 0, 0), all = [...list, { sun: 1, s: sun, R: max(1.4, mix(30, .062, ss(0, 1, trueK)) * sun.k) }].sort((a, b) => b.s.dep - a.s.dep), sr = all.find(o => o.sun).R * 1.2; if (labels > .02) boxes.push([sun.x - sr, sun.y - sr, sun.x + sr, sun.y + sr]); c.globalAlpha = alpha;
  for (const o of all) {
    if (o.s.dep < 3) continue; const { p, s, R } = o; c.globalAlpha = alpha * (near && o.p?.id != focus && !(o.sun && focus == 'sun') ? 1 - near * ss(6, 24, R) : 1); if (o.sun) { drawSun(s, R); hits.push({ id: 'sun', x: s.x, y: s.y, r: max(24, R) }); continue }
    if (s.x < -R * 3 || s.x > W + R * 3 || s.y < -R * 3 || s.y > H + R * 3) continue;
    const l = [-o.q.X, 0, -o.q.Z], n = hypot(l[0], l[2]) || 1, a = l[0] / n, b = l[2] / n, cy = cos(cam.yaw), sy = sin(cam.yaw), u = a * cy - b * sy, w = a * sy + b * cy, lx = u, ly = -w * sin(cam.pitch), lz = -w * cos(cam.pitch);
    const ring = (p.id == 'saturn' || p.id == 'uranus') && R > 3; if (R < 3) { c.fillStyle = p.col; c.beginPath(); c.arc(s.x, s.y, R, 0, TAU); c.fill() } else {
      if (ring) rings(s.x, s.y, R, 0, p.id); if (R > 20) { c.fillStyle = p.col + '26'; c.beginPath(); c.arc(s.x, s.y, R * 1.07, 0, TAU); c.fill() }
      c.imageSmoothingQuality = 'high'; c.drawImage(globe(p, R, T * (p.id == 'venus' ? -.006 : p.id == 'mercury' ? .006 : .022) + p.au, lx, ly, lz), s.x - R, s.y - R, R * 2, R * 2); if (ring) rings(s.x, s.y, R, 1, p.id);
      if (p.id == 'earth' && R > 8) { const t = T * .12, mx = s.x + cos(t) * R * 2.3, my = s.y + sin(t) * R * .7 - R * .3; if (sin(t) > -.35 || abs(cos(t)) > .5) { c.fillStyle = '#8f8a9e'; c.beginPath(); c.arc(mx, my, R * .27, 0, TAU); c.fill(); c.fillStyle = '#dcd8e2'; c.beginPath(); c.arc(mx + lx * R * .05, my + ly * R * .05, R * .22, 0, TAU); c.fill() } }
    }
    hits.push({ id: p.id, x: s.x, y: s.y, r: max(24, R * 1.1) });
    }
  /* names, biggest planets first; one that would land on another is left to the stops below */
  if (labels > .02) for (const { p, s, R } of list.filter(o => o.p.id != focus).sort((a, b) => b.p.r * (trueK > .5 ? b.p.au : 1) - a.p.r * (trueK > .5 ? a.p.au : 1))) {
    c.globalAlpha = alpha * labels; c.font = '700 14px Figtree,system-ui,sans-serif'; c.textAlign = 'center'; const ty = s.y + max(R * (p.id == 'saturn' ? 1.25 : 1.1), 3) + 17, hw = c.measureText(p.name).width / 2 + 3, bx = [s.x - hw, ty - 13, s.x + hw, ty + 4]; if (bx[0] < 2 || bx[2] > W - 2) continue; if (boxes.some(q => q[0] < bx[2] && q[2] > bx[0] && q[1] < bx[3] && q[3] > bx[1])) continue; boxes.push(bx); c.lineWidth = 4; c.strokeStyle = '#1b1140cc'; c.lineJoin = 'round'; c.strokeText(p.name, s.x, ty); c.fillStyle = '#fff3dc'; c.fillText(p.name, s.x, ty);
  }
  c.globalAlpha = 1;
}

/* ---------- pictures for the galaxy ---------- */
function paint(n, m, fn) { const c = document.createElement('canvas'); c.width = n; c.height = m; const k = c.getContext('2d'), im = k.createImageData(n, m); for (let j = 0, o = 0; j < m; j++)for (let i = 0; i < n; i++, o += 4) { const p = fn(i / n, j / m); im.data[o] = p[0]; im.data[o + 1] = p[1]; im.data[o + 2] = p[2]; im.data[o + 3] = p[3] ?? 255 } k.putImageData(im, 0, 0); return c }
const ramp = (st, v) => { v = clamp(v) * (st.length - 1); const i = min(st.length - 2, floor(v)), f = v - i; return [0, 1, 2].map(k => mix(st[i][k], st[i + 1][k], f)) };
const nb = (a, b, s, o) => fbm(a, b, 512, s, o);
const ART = {
  milky: () => paint(520, 520, (u, v) => { const a = (u - .5) * 2, b = (v - .5) * 2, r = hypot(a, b), th = atan2(b, a); if (r >= 1) return [0, 0, 0, 0]; const arm = .5 + .5 * cos(2 * (th - 3 * Math.log(r + .06)) + .6), n = nb(a * 7 + 20, b * 7 + 20, 3), f = h(floor(u * 520) + floor(v * 520) * 431, 5), bar = exp(-((a * .9 + b * .45) ** 2 * 14 + (b * .9 - a * .45) ** 2 * 90)), disk = exp(-r * 2.3) * (.25 + 1.3 * arm ** 2 * (.4 + n)), bul = exp(-r * r * 60) * 1.4 + bar * .8, dust = ss(.45, .62, n) * (1 - arm) * .6; let e = floor((disk * 1.5 + bul) * (1 - dust) * 12) / 12; const kn = f > .985 && r > .08 ? arm * exp(-r * 1.6) * 1.5 : 0, c = ramp([[62, 40, 130], [120, 92, 214], [214, 170, 230], [255, 214, 160], [255, 246, 220]], bul * .8 + e * .72); return [min(255, c[0] + kn * 160), min(255, c[1] + kn * 120), min(255, c[2] + kn * 150), 255 * clamp(e * 2.4 + kn) * (1 - ss(.72, 1, r))] }),
  orion: () => neb([[16, 8, 38], [70, 18, 74], [176, 40, 92], [244, 112, 92], [255, 196, 142], [255, 244, 220]], .42, .5, 1),
  crab: () => paint(320, 200, (u, v) => { const a = (u - .5) * 3.2, b = (v - .5) * 2.6, r = hypot(a, b * 1.15), n = 1 - abs(nb(u * 11 + 5, v * 8 + 5, 8) * 2 - 1), s = ss(1.05, .3, r + .3 * nb(u * 6, v * 5, 2)), fil = n ** 6 * s * 1.7, core = exp(-r * r * 6); return [min(255, 14 + fil * 250 + core * 90), min(255, 10 + fil * 120 + core * 170), min(255, 34 + fil * 70 + core * 230)] }),
  eagle: () => paint(320, 200, (u, v) => { const n = nb(u * 8 + 3, v * 8, 4), sk = ramp([[18, 46, 92], [40, 110, 150], [120, 180, 180], [236, 206, 150]], v * .7 + n * .5 - .1); let ins = 0; for (const [c, t, w] of [[.3, .14, .1], [.52, .32, .075], [.7, .5, .06]]) { const e = w * (.55 + v * .7) * (1 + .7 * (n - .5)), x = c + .05 * sin(v * 5 + c * 9) - (1 - v) * .06; ins = max(ins, ss(e, e * .72, abs(u - x)) * ss(t, t + .05, v + (n - .5) * .16)) } const p = ramp([[52, 18, 30], [140, 62, 40], [216, 138, 74]], n * 1.4 - .3); return [0, 1, 2].map(i => mix(sk[i], p[i], ins)) }),
  hole: () => paint(320, 200, (u, v) => { const a = (u - .5) * 3.6, b = (v - .5) * 2.25, r = hypot(a, b); let e = 0; const ringR = abs(r - .52); e += exp(-ringR * ringR * 220) * 1.1 * (1 - .4 * a); const dr = hypot(a, b * 5.2); if (dr > .62 && dr < 1.6 && !(r < .46 && b < 0)) e += ss(.62, .72, dr) * ss(1.6, .8, dr) * (1.15 - .5 * a) * (.7 + .5 * nb(dr * 14, atan2(b * 5.2, a) * 2 + 9, 3)); if (r < .46 && b < .06) e *= .1; const c = ramp([[10, 4, 14], [150, 30, 14], [240, 110, 30], [255, 200, 110], [255, 250, 230]], e * .8); return c })
};
function neb(pal, cx, cy, s) { return paint(320, 200, (u, v) => { const a = u * 4.2, b = v * 2.7, q = nb(a, b, 1), r = nb(a + 3 * q, b + 2 * q, 4), d = nb(a + 2.4 * r, b + 3 * r, 7), core = exp(-((u - cx) ** 2 * 7 + (v - cy) ** 2 * 7)); return ramp(pal, d * .72 * (.35 + core * 1.25) + core * .24 - .02) }) }
const ARTC = {}, art = k => ARTC[k] ||= ART[k]();
let marks = [];
function drawGalaxy(gz, focus) {
  const c = main, e = gz * gz * (3 - 2 * gz), fit = min(W * .46, H * .5, 620), R = fit * exp((1 - e) * 5.5), sx = -.52 * R, cx = W / 2 + cam.ox * e, cy = H / 2 + cam.oy * e, gx = mix(cx - sx, cx, ss(.55, 1, e)), gy = cy, sq = mix(.5, .56, e); marks = [];
  c.save(); c.globalAlpha = ss(.05, .5, gz); c.translate(gx, gy); c.scale(1, sq); c.rotate(-.05); if (R < 6000) c.drawImage(art('milky'), -R, -R, R * 2, R * 2); c.restore();
  if (gz > .85) {
    c.globalAlpha = ss(.85, 1, gz); c.font = '700 14px Figtree,system-ui,sans-serif';
    LANDMARKS.forEach((m, i) => {
      const far = m.id == 'andromeda', px = far ? min(gx + R * 1.02, W - (W > 760 ? 480 : 62)) : gx + m.x * R, py = far ? max(gy - R * .5, H < 600 ? 60 : 110) : gy + m.y * R * sq, len = [44, 46, 82, 80, 76, 0][i], ly = far ? py + 34 : py - m.up * len, on = focus == m.id, col = on ? '#ffd25e' : '#fff3dc';
      if (far) { c.save(); c.translate(px, py); c.rotate(-.5); c.scale(1, .4); c.drawImage(art('milky'), -26, -26, 52, 52); c.restore() } else { c.strokeStyle = col; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px, py); c.lineTo(px, ly + m.up * 4); c.stroke(); c.fillStyle = m.id == 'home' ? '#e5352b' : col; c.beginPath(); c.arc(px, py, on || m.id == 'home' ? 5 : 3.5, 0, TAU); c.fill(); c.strokeStyle = '#1b1140'; c.stroke() }
      c.textAlign = far ? 'center' : m.id == 'crab' ? 'center' : m.x < -.3 ? 'left' : 'center'; const tx = c.textAlign == 'left' ? px - 6 : px, ty = ly + (far ? 0 : m.up > 0 ? -4 : 16); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#1b1140d0'; c.strokeText(m.name, tx, ty); c.fillStyle = col; c.fillText(m.name, tx, ty); marks.push({ id: m.id, x: tx + (c.textAlign == 'left' ? 45 : 0), y: ty - 4, r: 30 }, { id: m.id, x: px, y: py, r: 10 });
    }); c.globalAlpha = 1;
  }
}
