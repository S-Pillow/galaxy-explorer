/* Drawing helpers and the rider. In a ride, 1 unit = 1 cm and the origin is where the wheels meet the road. */
const { sin, cos, abs, min, max, floor, sqrt, hypot, atan2, PI, exp } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) };
const h = (i, s = 0) => { const v = sin(i * 127.1 + s * 311.7) * 43758.5453; return v - floor(v) };
const n1 = (v, s) => { const i = floor(v), f = v - i; return mix(h(i, s), h(i + 1, s), f * f * (3 - 2 * f)) };

const cv = document.getElementById('c'), main = cv.getContext('2d');
let W, H, D, S, OX, OY, x0, x1, y0, y1, g = main, x = 0, T = 0;
const rc = document.createElement('canvas'), rg = rc.getContext('2d'), rim = document.createElement('canvas'), mg = rim.getContext('2d');
const RB = { l: -215, r: 165, t: -262, b: 40 };
function size() {
  W = innerWidth; H = innerHeight; D = min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D;
  const flat = H < 480;
  S = min(W / 232, H * (flat ? .7 : .54) / 212); OX = W * (flat ? .33 : W > H ? .5 : .46); OY = flat ? H * .82 : max(H * .56, min(H * .74, H - 232));
  rc.width = rim.width = Math.ceil((RB.r - RB.l) * S * D); rc.height = rim.height = Math.ceil((RB.b - RB.t) * S * D);
}
function bounds(lift) { x0 = -OX / S - 2; x1 = (W - OX) / S + 2; y0 = -OY / S - 2 - lift; y1 = (H - OY) / S + 2 - lift }

const rect = (c, a, b, w, q) => { g.fillStyle = c; g.fillRect(a, b, w, q) };
const disc = (c, a, b, r, ry = r, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(a, b, r, ry, rot, 0, TAU); g.fill() };
const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]); g.stroke() };
const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill() };
const grad = (a, b, ...s) => { const q = g.createLinearGradient(0, a, 0, b); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q };
const glow = (a, b, r, c, c2) => { const q = g.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, c); q.addColorStop(1, c2); g.fillStyle = q; g.fillRect(a - r, b - r, 2 * r, 2 * r) };
const sky = (...s) => rect(grad(y0, 0, ...s), x0, y0, x1 - x0, -y0 + 1);
const tiles = (par, step, pad, fn) => { const o = x * par; for (let i = floor((o + x0 - pad) / step); i * step - o < x1 + pad; i++)fn(i * step - o, i) };
function ridge(par, step, base, amp, seed, c, to = 1) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x0, to); const o = x * par;
  for (let a = x0; a <= x1 + 3; a += 3) { const v = (a + o) / step; g.lineTo(a, base - amp * (.68 * n1(v, seed) + .24 * n1(v * 2.7, seed + 1) + .08 * n1(v * 7, seed + 2))) }
  g.lineTo(x1 + 3, to); g.fill();
}
function stars(n, seed, par = .004, c = '#fff') {
  g.fillStyle = c; const w = x1 - x0, q = y1 - y0;
  for (let i = 0; i < n; i++) {
    const z = h(i, seed + 2), a = x0 + (((h(i, seed) * w - x * par * (1 + z * 3)) % w) + w) % w, b = y0 + h(i, seed + 1) * q, r = .25 + z * z * z * .95;
    g.globalAlpha = .35 + .65 * abs(sin(T * (.4 + z) + i)); g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill()
  }
  g.globalAlpha = 1;
}
const cloud = (a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(a, b, r * 1.7, r * .42, 0, 0, TAU); g.ellipse(a - r * .5, b - r * .28, r * .62, r * .5, 0, 0, TAU); g.ellipse(a + r * .35, b - r * .42, r * .78, r * .68, 0, 0, TAU); g.fill() };
/* a bank of cloud tops: scalloped edge, flat fill down to the bottom of the screen */
function bank(par, step, base, r, seed, c, c2) {
  const lumps = []; step = min(step, r * 1.5); tiles(par, step, r * 2.4, (a, i) => lumps.push([a + (h(i, seed) - .5) * step * .5, base + (h(i, seed + 1) - .5) * r * .7, r * (.65 + .6 * h(i, seed + 2))]));
  g.fillStyle = c; g.beginPath(); for (const [a, b, q] of lumps) { g.moveTo(a + q * 1.35, b); g.ellipse(a, b, q * 1.35, q * .72, 0, 0, TAU) } g.fill(); g.fillRect(x0, base, x1 - x0, y1 - base + 2);
  if (c2) { g.fillStyle = c2; g.beginPath(); for (const [a, b, q] of lumps) { g.moveTo(a - q * .2 + q * .7, b - q * .34); g.ellipse(a - q * .2, b - q * .34, q * .7, q * .2, -.08, 0, TAU) } g.fill() }
}

/* ---------- the rider ---------- */
const jig = { p: 0, v: 0 }, hd = { p: 0, v: 0 };
let sprint = 0, hop = 0, hv = 0, ring = 0, blink = 2;
/* shape: [x,y] move, then [c1x,c1y,c2x,c2y,x,y] curves */
function sh(p, fill, st, lw = 1) { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i++)p[i].length > 2 ? g.bezierCurveTo(...p[i]) : g.lineTo(...p[i]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill() } if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke() } }
const tube = (c, w, hi, ...p) => { line(c, w, ...p); if (hi) { g.save(); g.translate(-w * .12, -w * .2); line(hi, w * .28, ...p); g.restore() } };
const ci = (c, a, b, r, w) => { g.beginPath(); g.arc(a, b, r, 0, TAU); if (w) { g.strokeStyle = c; g.lineWidth = w; g.stroke() } else { g.fillStyle = c; g.fill() } };
function limb(c, pts) {
  const L = [], R = []; pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * p[2], ny = (b[0] - a[0]) / l * p[2]; L.push([p[0] + nx, p[1] + ny]); R.unshift([p[0] - nx, p[1] - ny]) });
  const q = [...L, ...R]; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); const a = pts[0], b = pts[1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (a[0] - b[0]) / l * a[2] * 1.3, uy = (a[1] - b[1]) / l * a[2] * 1.3, e = q[q.length - 1], f = q[0]; g.bezierCurveTo(e[0] + ux, e[1] + uy, f[0] + ux, f[1] + uy, ...f); g.closePath(); g.fillStyle = c; g.fill();
}
const ik = (ax, ay, bx, by, l1, l2, s) => { const dx = bx - ax, dy = by - ay, d = min(l1 + l2 - .01, hypot(dx, dy)), a = atan2(dy, dx) - s * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [ax + cos(a) * l1, ay + sin(a) * l1] };
const RW = [-48, -34], FW = [52, -34], BB = [-4, -28], CR = 17, RING = 9, COG = RING / 2.75;
function wheel([a, b], an, fat) {
  ci('#1d1a26', a, b, fat ? 31 : 32.2, fat ? 7 : 3.6); if (fat) { g.setLineDash([3, 3.4]); ci('#1d1a26', a, b, 34.4, 2.4); g.setLineDash([]) } ci('#d9dce6', a, b, fat ? 27 : 29.6, 1.5);
  g.strokeStyle = '#c9cedbcc'; g.lineWidth = .42; g.beginPath(); for (let i = 0; i < 28; i++) { const t1 = an + i * TAU / 28, t2 = t1 + (i % 2 ? 1.15 : -1.15); g.moveTo(a + cos(t2) * 2.6, b + sin(t2) * 2.6); g.lineTo(a + cos(t1) * 28, b + sin(t1) * 28) } g.stroke();
  g.save(); g.translate(a, b); g.rotate(an); g.translate(20, 0); g.rotate(PI / 2); disc('#ffb02e', 0, 0, 4.6, 1.5); g.restore(); ci('#b8bdcc', a, b, 3.2);
}
function leg(an, hip, far) {
  const px = BB[0] + cos(an) * CR, py = BB[1] + sin(an) * CR, tilt = .14 + .3 * sin(an - .5), fx = px - 5, fy = py - 5.5, kn = ik(hip[0], hip[1], fx, fy, 42, 43, 1), or = far ? '#c9601c' : '#f58a22', wh = far ? '#cfc3d2' : '#fff';
  tube(far ? '#777d90' : '#c4c9d6', 3.2, far ? 0 : '#fff', ...BB, px, py); g.save(); g.translate(px, py); g.rotate(tilt * .6); rect('#23202e', -6, -1.3, 12, 2.8); g.restore();
  limb(or, [[kn[0], kn[1], 2.7], [mix(kn[0], fx, .5), mix(kn[1], fy, .5), 2], [fx, fy, 2.1]]);
  g.save(); g.translate(fx, fy); g.rotate(tilt); sh([[-3, -1.6], [2, -3.4, 6, -1.5, 15, 2.4], [15.8, 3.6, 14.8, 4.3, 13.5, 4.2], [9, 3.5, 2, 4.4, -3.2, 4], [-5, 3, -5, 0, -3, -1.6]], or); if (!far) { line('#c9601c', .7, 1, 0, 12.5, 3.2); line('#c9601c', .7, 0, 1.6, 8, 3.8) } g.restore();
  limb(wh, [[hip[0], hip[1], 12], [mix(hip[0], kn[0], .28), mix(hip[1], kn[1], .28), 10.6], [mix(hip[0], kn[0], .55), mix(hip[1], kn[1], .55), 8], [mix(hip[0], kn[0], .85), mix(hip[1], kn[1], .85), 4.9], [kn[0], kn[1], 3]]);
  g.fillStyle = wh; for (let i = 0; i < 3; i++) { const q = .78 + i * .1; g.beginPath(); g.ellipse(mix(hip[0], kn[0], q), mix(hip[1], kn[1], q) + 1.6, 4.4 - i, 3.4 - i * .4, .4, 0, TAU); g.fill() }
}
function goldfish(a, b, k = 1) {
  g.save(); g.translate(a + sin(T * .9) * 3 * k, b + sin(T * 1.7) * 1.4); g.scale(cos(T * .9) < 0 ? -k : k, k); const tw = sin(T * 9) * 2;
  sh([[-5, 0], [-8, -3, -10, -5 + tw, -12, -5 + tw], [-10.5, 0, -10.5, 1, -12, 5 + tw], [-9, 4 + tw, -7, 2, -5, 0]], '#ff6a1f'); sh([[7, 0], [5, -5, -2, -5.4, -6, 0], [-2, 5, 4, 5, 7, 0]], '#ff8a2b'); ci('#fff', 3.2, -1.3, 1.9); ci('#1d1a26', 3.4, -1.9, 1); g.restore();
}
function porthole(a, b, r, fish) {
  ci('#fff', a, b, r + 3); ci('#c9b27a', a, b, r + 3, 1.4); ci(fish ? '#4cc0e2' : '#243056', a, b, r); g.save(); g.beginPath(); g.arc(a, b, r, 0, TAU); g.clip(); if (fish) goldfish(a, b + 1, r / 14); g.restore(); g.strokeStyle = '#fffb'; g.lineWidth = 1.4; g.beginPath(); g.arc(a, b, r * .74, PI * 1.08, PI * 1.36); g.stroke();
}
const COATS = { uranus: ['#e8452f', '#b92d22', '#ffb29a'], neptune: ['#ffc928', '#d99a10', '#fff0a8'] };
function body(o) {
  const { bob, coat } = o;
  g.save(); g.translate(-15, -92); g.rotate((o.roll || 0) - .02 * sprint); g.translate(15, 92 + bob);
  sh([[-46, -112], [-58, -113, -70, -109, -79, -101], [-72, -101, -70, -99, -73, -94], [-66, -96, -64, -93, -65, -88], [-56, -91, -46, -93, -38, -97]], '#e9e1ea');
  const B = [[-52, -108], [-40, -132, -12, -148, 12, -143], [28, -139, 31, -123, 24, -110], [16, -96, -2, -86, -22, -87], [-38, -88, -48, -96, -52, -108]];
  sh(B, coat ? coat[0] : '#fff'); g.save(); g.clip(); disc(coat ? coat[1] : '#e3d5e4', -14, -80, 52, 19, -.12);
  if (coat) for (let i = 0; i < 5; i++) { g.strokeStyle = coat[1]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-44 + i * 15, -150); g.quadraticCurveTo(-52 + i * 15, -115, -40 + i * 15, -84); g.stroke() }
  g.restore(); g.restore();
}
function wing(o) {
  const { bob, coat } = o; g.save(); g.translate(0, bob * .8); const fl = o.fl ?? (min(1, hop / 26) * .5 + (ring > 0 ? .05 * sin(ring * 40) : 0));
  g.save(); g.translate(8, -128); g.rotate(fl * .55); g.translate(-8, 128);
  sh([[14, -130], [2, -141, -22, -134, -40, -116], [-52, -106, -62, -102, -70, -101], [-61, -97, -54, -97, -49, -98], [-53, -94, -54, -93, -57, -91], [-46, -90, -38, -92, -33, -95], [-34, -91, -36, -90, -38, -88], [-22, -88, 2, -97, 14, -112], [18, -118, 18, -126, 14, -130]], '#f1eaf1');
  sh([[-36, -119], [-52, -106, -62, -102, -70, -101], [-61, -97, -54, -97, -49, -98], [-53, -94, -54, -93, -57, -91], [-46, -90, -38, -92, -33, -95], [-34, -91, -36, -90, -38, -88], [-30, -88, -24, -90, -18, -93], [-26, -104, -32, -110, -36, -119]], '#3a3148');
  if (coat) { sh([[15, -132], [2, -143, -22, -136, -38, -119], [-36, -108, -30, -98, -20, -92], [-8, -94, 6, -101, 15, -112], [19, -118, 19, -126, 15, -132]], coat[0]); line(coat[2], 3, -37, -118, -30, -103, -20, -93); line(coat[1], 1.4, -18, -132, -8, -96); line(coat[1], 1.4, -2, -137, 6, -103) }
  else for (let i = 0; i < 4; i++)line('#c9bccb', 1, -20 + i * 7, -100 - i * 2.6, -13 + i * 7, -108 - i * 2.4, -9 + i * 6.5, -117 - i * 1.6);
  g.restore();
  if (!o.noHand) { limb(coat ? coat[0] : '#fff', [[6, -127, 8.6], [14, -117, 7.8], [19, -108, 5.6], [23, -101.5, 3.8], [25, -99.5, 3]]); for (let i = 0; i < 3; i++)limb(i % 2 ? '#efe6ee' : '#fff', [[22 + i * 2.3, -102.5, 2], [25 + i * 2.2, -99.6, 1.9], [24.4 + i * 2, -95.4 + i * .5, 1.1]]) }
  g.restore();
}
/* long flapping scarf or strap, anchored at a,b and streaming backward */
function scarf(a, b, c, c2, len = 60, w = 8) {
  for (const [k, col] of [[.8, c2], [0, c]]) { const up = [], dn = []; for (let i = 0; i <= 10; i++) { const q = i / 10, px = a - q * len, py = b + k * 6 + sin(T * 7 - q * 5 + k) * q * 7 - q * 6; up.push([px, py - w / 2]); dn.unshift([px, py + w / 2]) } g.fillStyle = col; g.beginPath();[...up, ...dn].forEach(p => g.lineTo(...p)); g.fill() }
}
function headGear(k) {
  if (k == 'sunhat') {
    sh([[63, 2], [69, 3, 70.5, 6.5, 68, 10.5], [65.6, 9, 65, 7, 50, 4], [50, 1, 55, 1, 63, 2]], '#ffffffd0'); line('#1d1a26', 1.4, -6, -5, 3, -5); sh([[1, -8], [8, -9, 14, -8, 17, -6.5], [17, 0, 12, 3, 8, 2.4], [3, 2, 0, -3, 1, -8]], '#1d1a26'); line('#ffffffa0', 1.2, 5, -5.5, 8, -2);
    disc('#c98f3a', -1, -12, 36, 6.4, -.1); disc('#f0c466', -1, -13.4, 35, 5.4, -.1); sh([[-18, -13], [-19, -34, 14, -37, 17, -16], [8, -12, -8, -11, -18, -13]], '#f0c466'); sh([[-18, -14], [-18, -20, 16, -24, 17, -17], [8, -13, -8, -11, -18, -14]], '#e5352b')
  }
  if (k == 'bikehelmet') { sh([[-13, -6], [-14, -21, 8, -25, 15, -9], [6, -10, -5, -9, -13, -6]], '#2f8fd8'); line('#fff', 2, -8, -11, -3, -17); line('#fff', 2, -1, -11, 3, -18.5); line('#fff', 2, 6, -11, 9, -17); line('#22243c', 1.3, -7, -7, -2, 8, 5, 8) }
  if (k == 'cowboy') { bubble(); g.save(); g.translate(17, -28); g.rotate(-.02); sh([[-38, 0], [-30, 9, 32, 9, 40, -2], [30, 3, 22, 2, 18, 1], [14, -21, 7, -21, 1, -16], [-6, -21, -13, -21, -17, 1], [-24, 2, -32, 2, -38, 0]], '#8a4b26'); sh([[-17, 1], [-10, 4, 12, 4, 18, 1], [17, -4], [8, -1, -8, -1, -16, -4]], '#3a1c12'); disc('#ffd23c', 1, 0, 2.6); g.restore() }
  if (k == 'aviator') { sh([[-13, 3], [-15, -14, 0, -16, 7, -10], [4, -6, 3, -2, 3, 2], [4, 8, 0, 14, -5, 15], [-10, 12, -13, 8, -13, 3]], '#7a4325'); sh([[-6, 6], [-2, 9, -3, 15, -5, 16], [-10, 13, -9, 8, -6, 6]], '#5b2f18'); line('#3a1c12', 2.4, -13, -4, 2, -6); g.beginPath(); g.ellipse(6.6, -3.4, 6.6, 6, .1, 0, TAU); g.fillStyle = '#bff0ff70'; g.fill(); g.strokeStyle = '#d6a545'; g.lineWidth = 2.4; g.stroke() }
  if (k == 'captain') { bubble(); g.save(); g.translate(13, -26); g.rotate(-.05); sh([[-19, 1], [-26, -13, 20, -17, 19, -2], [10, 1, -8, 3, -19, 1]], '#fff'); sh([[-16, 6], [-17, 0, 14, -4, 17, -1], [17, 3, 17, 4, 16, 5], [6, 5, -6, 6, -16, 6]], '#1f2a5c'); sh([[2, 5], [12, 3, 20, 4, 25, 8], [16, 9, 8, 8, 2, 5]], '#11183a'); disc('#ffd23c', 4, -4, 3.4); g.restore() }
  if (k == 'bobble') { sh([[-13, -3], [-15, -21, 9, -24, 12, -8], [4, -9, -6, -7, -13, -3]], '#3b4fc4'); g.save(); g.translate(0, -5); g.rotate(-.18); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-14, -5, 27, 7, 3.5); g.fill(); g.restore(); for (let i = 0; i < 4; i++)line('#ffd23c', 1.6, -8 + i * 5, -12 - i * .7, -6 + i * 5, -15 - i * .5); ci('#fff', -4, -24, 6); ci('#dfe6ff', -2.6, -22.4, 3.4); disc('#ff8f6a80', 3, 3, 4, 2.6) }
  if (k == 'rainhat') { sh([[-13, -6], [-13, -23, 10, -25, 13, -9], [4, -9, -4, -8, -13, -6]], '#ffc928'); sh([[-30, 3], [-24, -6, -12, -10, 2, -11], [12, -12, 18, -10, 21, -7], [8, -8, -4, -7, -10, -3], [-16, 1, -24, 5, -30, 3]], '#e0a010'); line('#fff0a8', 1.5, -7, -17, 3, -20) }
  if (k == 'earmuffs') { bubble(); g.strokeStyle = '#e5352b'; g.lineWidth = 3; g.beginPath(); g.arc(-1, -1, 14, PI * 1.12, PI * 1.8); g.stroke(); ci('#ff7d9c', -3, 0, 6.4); ci('#ffc0cf', -4, -1.4, 3.2) }
}
function bubble() { g.beginPath(); g.ellipse(26, 0, 51, 25, .04, 0, TAU); const q = g.createLinearGradient(0, -25, 0, 26); q.addColorStop(0, '#ffffff38'); q.addColorStop(.45, '#bfe4ff0c'); q.addColorStop(1, '#bfe4ff30'); g.fillStyle = q; g.fill(); g.strokeStyle = '#ffffffd0'; g.lineWidth = 1; g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#ffffffb0'; g.beginPath(); g.ellipse(26, 0, 46, 20.5, .04, PI * 1.1, PI * 1.36); g.stroke() }
function head(o) {
  const { bob, gear, coat } = o, sp = sprint, hx = 30 + sp * 7, hy = -184 + hd.p * .5 + sp * 7, B = [[13, -128 + bob], [42, -140 + bob * .6], [2, -168], [hx - 3, hy + 1]], np = [];
  for (let i = 0; i <= 14; i++) { const q = i / 14, m = 1 - q, f = k => m * m * m * B[0][k] + 3 * m * m * q * B[1][k] + 3 * m * q * q * B[2][k] + q * q * q * B[3][k]; np.push([f(0), f(1), mix(14, 6.8, Math.pow(q, .55))]) }
  limb('#fff', np); g.save(); g.globalAlpha = .75; g.strokeStyle = '#e3d5e4'; g.lineWidth = 2.4; g.beginPath(); np.forEach((p, i) => i > 3 && i < 12 && g.lineTo(p[0] - p[2] * .62, p[1] + 1)); g.stroke(); g.restore();
  if (o.scarf) { scarf(12, -146, o.scarf[0], o.scarf[1], 74); limb(o.scarf[0], [[9, -142, 5], [19, -139, 6], [30, -143, 5]]) }
  if (coat) { limb(coat[2], [[2, -141, 5], [14, -136, 7], [28, -138, 6]]) }
  const inner = () => {
    for (let i = 0; i < 4; i++) { const s = sin(T * 6 + i) * 1.4 + sp * 2; sh([[-6, -6 + i * 2.6], [-13, -8 + i * 2.6, -17, -7 + i * 3 + s, -21 + i * 2, -3 + i * 3.4 + s], [-15, -2 + i * 3, -10, 1 + i * 2, -5, -1 + i * 2.4]], i % 2 ? '#efe6ee' : '#fff') }
    const sag = clamp(13 + jig.p * 1.1, 5, gear == 'diver' ? 17 : 27);
    sh([[3, 3], [8, 8 + sag * .5, 22, 5 + sag, 36, 8 + sag * .42], [48, 8, 56, 7, 66, 5.4], [44, 2, 20, 0, 3, -1]], '#ff9a4a');
    g.save(); g.globalAlpha = .55; for (let i = 0; i < 4; i++) { g.strokeStyle = '#e0652a'; g.lineWidth = .8; g.beginPath(); g.moveTo(12 + i * 8, 3.2); g.quadraticCurveTo(15 + i * 8, 5 + sag * .4, 22 + i * 8, 5 + sag * (.62 - i * .09)); g.stroke() } g.restore();
    sh([[2, -5], [18, -5.5, 42, -1.5, 63, 2], [69, 3, 70.5, 6.5, 68, 10.5], [65.6, 9, 65, 7, 62, 6.2], [42, 4.6, 20, 3.6, 3, 3.4]], '#ffc23d'); line('#e8871e', .9, 6, 1.2, 34, 2.4, 63, 5); sh([[62, 1.8], [69, 3, 70.5, 6.5, 68, 10.5], [65.6, 9, 65, 7, 62, 6.2]], '#f0632b'); line('#ffe59a', 1.1, 10, -3.4, 36, -.6);
    sh([[-11, 0], [-12, -10, -3, -13, 3, -11], [9, -9.5, 12, -5, 11, -1], [9, 4, 5, 8, -2, 8.5], [-8, 8.6, -11, 5, -11, 0]], '#fff'); sh([[2.5, -6], [7, -7.4, 11.5, -4.6, 12.5, -1.4], [10, 2, 5, 2.6, 2.4, .6], [.4, -1.4, .6, -4.8, 2.5, -6]], '#ffb9a0');
    g.save(); g.translate(5.4, -3); g.scale(1, blink < .13 ? .12 : 1); ci('#17131f', 0, 0, 2.4); disc('#fff', .8, -.9, .8); g.restore();
  };
  g.save(); g.translate(hx, hy); g.rotate(.09 + sin(o.th * 2) * .008 + (ring > 0 ? sin(ring * 30) * .02 : 0));
  if (gear == 'diver') {
    disc('#c4822e', 25, 0, 54, 32, .04); disc('#e6a94c', 21, -6, 46, 23, .04); disc('#8a5618', 26, 2, 47, 23, .04); disc('#5a3a14', 26, 2, 44.5, 20.5, .04); inner();
    g.beginPath(); g.ellipse(26, 2, 44.5, 20.5, .04, 0, TAU); g.fillStyle = '#ffe9b030'; g.fill(); g.strokeStyle = '#f7cf86'; g.lineWidth = 2; g.stroke(); g.strokeStyle = '#ffffffb0'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(26, 2, 39, 16, .04, PI * 1.1, PI * 1.36); g.stroke();
    for (let i = 0; i < 9; i++) { const t = i * TAU / 9 + .2; ci('#ffe0a0', 25.5 + cos(t) * 50, 1 + sin(t) * 27.5, 2) } sh([[-14, 25], [-6, 33, 22, 34, 30, 30], [34, 36], [20, 42, -10, 40, -22, 31]], '#a8691f'); rect('#c4822e', 12, -39, 12, 9); rect('#e6a94c', 12, -39, 12, 3)
  } else { inner(); headGear(gear) }
  g.restore();
  if (gear == 'cowboy' || gear == 'captain' || gear == 'earmuffs') { g.save(); g.translate(hx - 11, hy + 22); g.rotate(-.42); disc('#e5352b', 2, 0, 12, 4); disc('#ff8d78', 1, -1.2, 9, 1.6); g.restore() }
}
function bikeRide(o) {
  const th = o.th, wa = th * 2.75, bob = o.bob, fat = o.fat, hip = [-15, -96 + bob * .5];
  if (o.sign) { line('#8a5a34', 3, -58, -70, -64, -236); g.save(); g.translate(-64, -232); g.rotate(-.06 + sin(T * 2) * .02); g.fillStyle = '#fff8ea'; g.beginPath(); g.roundRect(-40, -24, 80, 44, 3); g.fill(); g.strokeStyle = '#e5352b'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#2a1a3a'; g.textAlign = 'center'; g.font = '11px "Dela Gothic One",sans-serif'; g.fillText('STILL A', 0, -7); g.fillText('PLANET', 0, 5); g.font = '700 7px Figtree,sans-serif'; g.fillText('to me', 0, 14); g.restore() }
  leg(th + PI, [hip[0] + 3, hip[1]], 1); limb('#cfc3d2', [[12, -128 + bob, 8], [26, -116 + bob * .5, 6], [29, -102, 3.4], [30, -97.5, 2.6]]); wheel(RW, wa, fat); wheel(FW, wa, fat);
  g.lineCap = 'round'; for (const [c, a, b] of [[RW, PI * .98, PI * 1.72], [FW, PI * 1.12, PI * 1.8]]) { g.strokeStyle = '#b3211c'; g.lineWidth = 2.4; g.beginPath(); g.arc(...c, fat ? 38 : 36.4, a, b); g.stroke() }
  const red = '#e5352b', hi = '#ff8d78', ST = [-18, -76], HT = [36.5, -86], HB = [40.5, -70];
  tube(red, 3, hi, ...RW, ...BB); tube(red, 2.6, hi, ...RW, ST[0] + .8, ST[1] + 3); tube(red, 4.3, hi, ...ST, ...BB); tube(red, 4.6, hi, ...BB, ...HB); tube(red, 4, hi, ST[0] + .5, ST[1] + 2, HT[0] + .8, HT[1] + 4);
  g.strokeStyle = red; g.lineWidth = 3.4; g.beginPath(); g.moveTo(...HB); g.quadraticCurveTo(45, -52, ...FW); g.stroke(); tube(red, 5.4, hi, ...HT, ...HB);
  tube('#c4c9d6', 2.6, 0, ST[0], ST[1], -20, -85); sh([[-36, -90], [-32, -95, -20, -92, -7, -91], [-4, -90.5, -4, -87.5, -8, -87.6], [-18, -87.6, -22, -83, -31, -84], [-36, -85, -37, -88, -36, -90]], '#5b3026');
  tube('#c4c9d6', 2.8, '#fff', ...HT, 35, -96); tube('#c4c9d6', 2.4, '#fff', 35, -96, 40, -98.5, 34, -101.5, 24, -99.5); tube('#5b3026', 4, 0, 29, -100.7, 21, -99);
  const cd = hypot(RW[0] - BB[0], RW[1] - BB[1]), ca = atan2(RW[1] - BB[1], RW[0] - BB[0]), ta = Math.acos((RING - COG) / cd);
  g.strokeStyle = '#2b2836'; g.lineWidth = 1.3; g.setLineDash([.85, .42]); g.lineDashOffset = -th * RING; g.lineCap = 'butt'; g.beginPath(); g.arc(...BB, RING, ca + ta, ca - ta + TAU); g.arc(...RW, COG, ca - ta, ca + ta); g.closePath(); g.stroke(); g.setLineDash([]);
  g.save(); g.translate(...BB); g.rotate(th); ci('#c4c9d6', 0, 0, RING - 1.1, 1.6); for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); line('#c4c9d6', 1.7, 0, 0, RING - 1.4, 0) } g.restore(); ci('#8a90a3', ...BB, 2.6);
  const sl = clamp(jig.v * .02, -.25, .25) + sin(T * 3) * .03 + hv * .0006;
  g.save(); g.beginPath(); g.arc(59, -109, 14, 0, TAU); g.fillStyle = '#e8fbffb5'; g.fill(); g.clip(); g.fillStyle = '#4cc0e2d0'; g.beginPath(); g.moveTo(40, -113 + sl * 16); g.quadraticCurveTo(59, -113 + sin(T * 5) * 1.2, 78, -113 - sl * 16); g.lineTo(78, -86); g.lineTo(40, -86); g.fill(); goldfish(59, -108.5); g.restore();
  ci('#ffffffcc', 59, -109, 14, 1); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(59, -109, 11, PI * 1.08, PI * 1.36); g.stroke(); tube('#fff', 1.8, 0, 51, -121, 67, -121);
  sh([[43, -97], [75, -97], [71, -76], [47, -76]], '#c98a4b'); g.save(); g.beginPath(); g.moveTo(43, -97); g.lineTo(75, -97); g.lineTo(71, -76); g.lineTo(47, -76); g.clip(); for (let j = 0; j < 6; j++)for (let i = 0; i < 9; i++)if ((i + j) % 2) rect('#9c6030', 42 + i * 4, -97 + j * 3.6, 3.6, 3.2); g.restore(); tube('#e6b06c', 2.6, 0, 42.5, -97.5, 75.5, -97.5); tube(red, 1.6, 0, 40, -80, 47, -80);
  body(o); head(o); leg(th, [hip[0], hip[1] + 1], 0); wing(o);
  ci('#ffd23c', 37, -100.5, 3); if (ring > 0) { g.strokeStyle = '#ffe27a'; g.lineWidth = 1; for (let i = 0; i < 2; i++) { g.globalAlpha = clamp(ring * 1.4); g.beginPath(); g.arc(37, -100.5, 6 + (1 - ring) * 18 + i * 4, -1.1, .2); g.stroke() } g.globalAlpha = 1 }
}
const flame = (a, b, k) => { const f = (1 + sprint * .7 + clamp(hv / 300, 0, .8)) * k, w = sin(T * 38) * 4 + sin(T * 23) * 3; sh([[a, b - 13 * k], [a - 26 * f, b - 14 * k, a - 44 * f, b - 4, a - 70 * f + w, b], [a - 44 * f, b + 4, a - 26 * f, b + 14 * k, a, b + 13 * k]], '#ff7a2b'); sh([[a, b - 8 * k], [a - 16 * f, b - 9 * k, a - 26 * f, b - 2, a - 42 * f + w, b], [a - 26 * f, b + 2, a - 16 * f, b + 9 * k, a, b + 8 * k]], '#fff0b0') };
function rocket(o) {
  flame(-116, -66, 1); sh([[-84, -90], [-104, -118, -124, -128, -138, -130], [-130, -108, -126, -92, -114, -80]], '#b3211c'); body(o); head(o); wing({ ...o, noHand: 1, fl: .1 });
  sh([[-116, -88], [-90, -106, -56, -108, -38, -106], [-10, -100, 24, -99, 44, -106], [82, -104, 112, -88, 134, -66], [112, -44, 82, -30, 30, -28], [-40, -27, -90, -34, -116, -46]], '#f6efe2');
  g.save(); g.clip(); rect('#cfc0cf', -130, -44, 280, 30); sh([[86, -120], [78, -90, 78, -50, 88, -10], [150, -10], [150, -120]], '#e5352b'); rect('#e5352b', -98, -120, 13, 110); rect('#e5352b', -78, -120, 5, 110); g.restore();
  sh([[-90, -46], [-112, -30, -128, -14, -138, -4], [-112, -6, -84, -14, -62, -34]], '#e5352b'); sh([[-80, -62], [-104, -58, -120, -52, -132, -58], [-118, -68, -98, -72, -76, -70]], '#b3211c'); tube('#8b2a20', 4.5, '#ff8d78', -40, -105, -10, -100, 24, -99, 46, -105); porthole(50, -66, 14, 1); porthole(8, -64, 9); porthole(-26, -64, 9);
}
function yacht(o) {
  const w = sin(T * 1.6) * 5; tube('#7a4a26', 5, '#c98a4b', -66, -80, -71, -226); sh([[-72, -221], [-94 - w, -188, -124 - w, -150, -150, -118], [-120, -110, -92, -110, -72, -112]], '#fff3d6'); g.save(); g.clip(); for (let i = 0; i < 4; i++)sh([[-170, -236 + i * 34], [-130, -228 + i * 34, -100, -230 + i * 34, -60, -238 + i * 34], [-60, -222 + i * 34], [-100, -214 + i * 34, -130, -212 + i * 34, -170, -220 + i * 34]], '#e5352b'); g.restore();
  scarf(-71, -224, '#ffd23c', '#e0a010', 34, 6); flame(-122, -62, .8); body(o); head(o); wing({ ...o, fl: .04 });
  sh([[-128, -98], [-90, -94, -60, -98, -40, -102], [0, -96, 50, -98, 80, -104], [108, -108, 130, -118, 150, -132], [142, -92, 120, -46, 70, -34], [10, -26, -60, -28, -100, -40], [-120, -52, -128, -76, -128, -98]], '#9a5a2c');
  g.save(); g.clip(); for (let i = 0; i < 4; i++)line('#7a4220', 1.4, -140, -82 + i * 15, 0, -78 + i * 15, 150, -98 + i * 17); sh([[-140, -60], [-60, -40, 40, -38, 150, -80], [150, 0], [-140, 0]], '#6d3a1c'); g.restore();
  tube('#ffd23c', 5, '#fff3b0', -128, -98, -90, -95, -40, -101, 0, -97.5, 50, -99, 80, -104, 118, -112, 150, -132); porthole(30, -68, 11); porthole(-8, -66, 11); porthole(-46, -67, 11); porthole(72, -72, 13, 1);
  g.strokeStyle = '#7a4a26'; g.lineWidth = 3; g.beginPath(); g.arc(43, -106, 15, 0, TAU); g.stroke(); for (let i = 0; i < 6; i++) { const t = i * TAU / 6 + sin(T) * .3; line('#7a4a26', 2.6, 43, -106, 43 + cos(t) * 20, -106 + sin(t) * 20) } limb('#fff', [[24, -112, 5], [31, -110, 3.4], [38, -108, 2.4]]);
}
function ufo(o) {
  const p = .5 + .5 * sin(T * 3); g.save(); g.globalAlpha = .14 + p * .08; sh([[-46, -52], [46, -52], [92, 34], [-92, 34]], '#e9ffb0'); g.restore();
  g.save(); g.beginPath(); g.rect(-110, -210, 240, 140); g.clip(); disc('#d9fbff2e', 8, -100, 88, 98); g.restore(); g.save(); g.translate(-12, -30); g.scale(.74, .74); body(o); head(o); wing({ ...o, noHand: 1, fl: .16 + .1 * sin(T * 5) }); g.restore();
  g.beginPath(); g.ellipse(8, -100, 88, 98, 0, PI * .94, PI * 2.06); g.strokeStyle = '#ffffffc0'; g.lineWidth = 1.4; g.stroke(); g.strokeStyle = '#ffffffa0'; g.lineWidth = 4; g.beginPath(); g.ellipse(8, -100, 79, 88, 0, PI * 1.08, PI * 1.34); g.stroke();
  sh([[-140, -66], [-116, -94, -60, -100, 6, -100], [72, -100, 126, -94, 150, -66], [112, -42, 60, -32, 6, -32], [-52, -32, -106, -42, -140, -66]], '#c3cbe2'); g.save(); g.clip(); disc('#eef2ff', 0, -92, 118, 16); disc('#7f88ad', 4, -34, 120, 24); g.restore();
  for (let i = 0; i < 9; i++) { const q = -108 + i * 28, on = (floor(T * 4) + i) % 3 == 0; ci('#5c648a', q, -65 + abs(q) * .02, 7.4); ci(on ? ['#ffd23c', '#ff6fa3', '#6ff0c4'][i % 3] : ['#a88a28', '#a3476a', '#46957c'][i % 3], q, -65 + abs(q) * .02, 5.4) }
  g.save(); g.beginPath(); g.ellipse(6, -38, 42, 13, 0, 0, PI); g.fillStyle = '#5c648a'; g.fill(); g.restore();
}
function sub(o) {
  const pr = sin(T * 22 * (1 + sprint)); sh([[-112, -68], [-122, -72 - 26 * pr, -132, -72 - 26 * pr, -130, -66], [-132, -60 + 26 * pr, -122, -60 + 26 * pr, -112, -64]], '#c9b27a'); rect('#8a7434', -120, -70, 14, 8);
  sh([[-70, -92], [-96, -112, -112, -124, -126, -124], [-120, -104, -112, -84, -96, -74]], '#e0a010'); body(o); head(o); wing({ ...o, noHand: 1, fl: .05 });
  tube('#c9b27a', 6, '#fff3c8', -50, -100, -50, -166, -36, -166); disc('#243056', -34, -166, 3, 4.4);
  sh([[-112, -66], [-108, -98, -70, -106, -36, -106], [0, -99, 26, -99, 48, -106], [96, -106, 138, -92, 140, -66], [138, -34, 90, -24, 20, -24], [-50, -24, -108, -34, -112, -66]], '#ffc928');
  g.save(); g.clip(); disc('#e0a010', 0, -20, 150, 26); disc('#fff0a8', 10, -99, 110, 5); g.restore(); tube('#b37a08', 5, '#ffe58a', -38, -105, 0, -100, 26, -100, 50, -105); porthole(94, -68, 15, 1); porthole(50, -66, 11); porthole(12, -65, 11); porthole(-26, -66, 11);
  sh([[-20, -40], [-44, -26, -58, -14, -70, -10], [-50, -6, -18, -12, 10, -32]], '#e0a010'); for (let i = 0; i < 10; i++)ci('#b37a08', -92 + i * 22, -36 + abs(i - 4.5) * -1.6, 1.3);
}
const RIDES = { bike: bikeRide, rocket, yacht, ufo, sub };
function paintRider(sc, off) {
  const fly = sc.ride != 'bike', th = x / (34 * 2.75), k = S * D, bob = fly ? sin(T * 2.3) * 1.2 : sin(th * 2) * .9;
  const lift = hop + (fly ? 16 + sin(T * 1.7) * 6 : 0);
  if (!fly) disc('#0004', off + 2, 2.4, 78 / (1 + hop * .02) + 8, 2.6);
  const out = g; g = rg; rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, rc.width, rc.height); rg.setTransform(k, 0, 0, k, -RB.l * k, -RB.t * k);
  RIDES[sc.ride]({ th, bob, roll: fly ? 0 : sin(th) * .012, gear: sc.gear, coat: COATS[sc.id], scarf: sc.scarf, fat: sc.fat, sign: sc.sign });
  const l = sc.li; rg.globalCompositeOperation = 'source-atop'; const q = rg.createLinearGradient(-l.dx * 18, -200, l.dx * 22, 6); q.addColorStop(0, l.sh + '00'); q.addColorStop(.35, l.sh + Math.round(l.a * 110).toString(16).padStart(2, 0)); q.addColorStop(1, l.sh + Math.round(l.a * 255).toString(16).padStart(2, 0)); rg.fillStyle = q; rg.fillRect(RB.l, RB.t, RB.r - RB.l, RB.b - RB.t); rg.globalCompositeOperation = 'source-over';
  mg.globalCompositeOperation = 'copy'; mg.drawImage(rc, 0, 0); mg.globalCompositeOperation = 'destination-out'; mg.drawImage(rc, -l.dx * k * .8, -l.dy * k * .8); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = l.rim; mg.fillRect(0, 0, rim.width, rim.height);
  g = out; const tilt = clamp(-hv * .0005, -.12, .12) + (sc.id == 'uranus' ? -.16 + sin(T * .9) * .07 - clamp(hop / 90) * .5 : fly ? sin(T * 1.1) * .03 : 0);
  const z = fly && W < 600 ? .78 : 1; g.save(); g.translate(off, -lift); g.translate(2, -60 / z); g.rotate(tilt); g.scale(z, z); g.translate(-2, 60); g.drawImage(rc, RB.l, RB.t, RB.r - RB.l, RB.b - RB.t); g.globalAlpha = l.ra * .8; g.drawImage(rim, RB.l, RB.t, RB.r - RB.l, RB.b - RB.t); g.restore(); g.globalAlpha = 1;
}
