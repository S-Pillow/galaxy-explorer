/* One landscape per planet. Each draws from the sky down; `li` lights the rider to match. */
const craters = (seed, light, dark, mid, step = 58) => tiles(1, step, 40, (a, i) => { const w = 7 + h(i, seed) * 18, b = 9 + h(i, seed + 2) * 40, q = a + h(i, seed + 3) * 30; disc(light, q, b + .9, w, w * .23); disc(dark, q, b, w * .95, w * .2); disc(mid, q + w * .13, b + w * .05, w * .76, w * .14) });
const SCENES = {
  mercury: {
    ride: 'bike', gear: 'sunhat', root: 220, li: { sh: '#2a1030', a: .5, rim: '#fff3c4', ra: 1, dx: -2, dy: -.8 },
    draw() {
      rect(grad(y0, 0, '#0d0918', '#1c1030', '#3a1c3c'), x0, y0, x1 - x0, -y0 + 1); stars(110, 3);
      const a = -44, b = -176; for (let i = 0; i < 16; i++) { const t = i * TAU / 16 + T * .02, r = 128 + (i % 2) * 34 + sin(T + i) * 4; poly('#ff7a3324', a + cos(t - .07) * 70, b + sin(t - .07) * 70, a + cos(t) * r, b + sin(t) * r, a + cos(t + .07) * 70, b + sin(t + .07) * 70) }
      disc('#ff6a2f40', a, b, 104); disc('#ff9a3c90', a, b, 86); disc('#ffc65a', a, b, 72); disc('#fff3c4', a, b, 60);
      ridge(.03, 190, -22, 60, 9, '#4a2c4c'); ridge(.08, 120, -14, 40, 19, '#6d4a58');
      tiles(.12, 330, 180, (q, i) => { const w = 90 + h(i) * 60, t = -26 - h(i, 2) * 14; poly('#8d6a66', q - w, 2, q - w * .8, t, q + w * .7, t - 6, q + w * .84, 2); poly('#c99a7c', q - w, 2, q - w * .8, t, q + w * .7, t - 6, q + w * .72, t, q - w * .74, t + 7, q - w * .9, 2) });
      ridge(.3, 90, -1, 13, 29, '#a88478'); tiles(.3, 74, 30, (q, i) => { const r = 9 + h(i, 5) * 14; disc('#d9ae8c', q, -1, r, r * .26); disc('#7c5c60', q + 1, -.4, r * .8, r * .17) });
      rect(grad(0, y1, '#e8c39a', '#a27c70', '#5a3d50'), x0, 0, x1 - x0, y1); rect('#ffe6bd', x0, 0, x1 - x0, 1.2); craters(3, '#ffe6bd', '#6d4f58', '#b08a78');
      tiles(1, 37, 20, (q, i) => { const r = 1.4 + h(i, 6) * 3.4, b2 = 6 + h(i, 7) * 34; poly('#5a3d5080', q, b2 + r * .4, q + r * 5, b2 + r * .9, q, b2 + r); disc('#ffe6bd', q, b2, r, r * .7); disc('#8d6a66', q + r * .3, b2 + r * .1, r * .7, r * .55) });
    }
  },
  venus: {
    ride: 'bike', gear: 'diver', root: 165, li: { sh: '#6b1c0c', a: .42, rim: '#ffe6a0', ra: .9, dx: .2, dy: -1.8 },
    draw() {
      sky('#8a3316', '#c9601f', '#ee9c3a', '#fbd078'); glow(-30, -190, 130, '#fff0b070', '#fff0b000');
      for (let k = 0; k < 5; k++)tiles(.02 + k * .014, 150 - k * 12, 130, (a, i) => { const b = -300 + k * 42 + h(i, k) * 18 + sin(T * .1 + i) * 2; disc(['#a84618', '#c25a1c', '#d97727', '#e88f35', '#f3a94c'][k] + 'b0', a - T * (2 + k) % 1, b, 96 + h(i, k + 5) * 40, 13 + h(i, k + 9) * 8, -.03) });
      const vol = (a, w, q, c, c2, hot) => { sh([[a - w, 2], [a - w * .4, -q * .25, a - w * .22, -q * .9, a - w * .1, -q], [a + w * .1, -q], [a + w * .22, -q * .9, a + w * .4, -q * .25, a + w, 2]], c); sh([[a + w * .1, -q], [a + w * .22, -q * .9, a + w * .4, -q * .25, a + w, 2], [a + w * .3, 2], [a + w * .1, -q * .4, a + w * .02, -q * .8, a, -q]], c2); if (hot) { glow(a, -q, 26, '#ffd36090', '#ffd36000'); sh([[a - w * .07, -q], [a - w * .1, -q * .75, a - w * .22, -q * .6, a - w * .26, -q * .3], [a - w * .2, -q * .26], [a - w * .13, -q * .55, a - w * .02, -q * .7, a + w * .03, -q]], '#ff8f3a'); sh([[a - w * .05, -q], [a - w * .08, -q * .78, a - w * .17, -q * .62, a - w * .23, -q * .4], [a - w * .1, -q * .6, a - w * .01, -q * .75, a + w * .01, -q]], '#ffd766'); disc('#fff0b0', a, -q, w * .1, 1.8) } };
      tiles(.04, 280, 200, (a, i) => vol(a, 170 + h(i) * 50, 62 + h(i, 2) * 40, '#c9682c', '#a84c20', 0)); tiles(.1, 360, 170, (a, i) => vol(a + 60, 130 + h(i, 3) * 40, 58 + h(i, 4) * 46, '#94401c', '#73290f', h(i, 5) > .3));
      tiles(.24, 150, 60, (a, i) => { const w = 28 + h(i, 6) * 26; disc('#5a1e0c', a, 0, w, 11); disc('#a14c22', a, -3, w * .94, 9); disc('#c26a30', a - 2, -5.6, w * .74, 5) });
      rect(grad(0, y1, '#b9561f', '#7a2c12', '#3f120c'), x0, 0, x1 - x0, y1); rect('#ffc46a', x0, 0, x1 - x0, 1.2);
      tiles(1, 46, 30, (a, i) => { const b = 5 + h(i) * 8, w = 38 + h(i, 2) * 8; poly('#cf6c2a', a, b, a + w * .5, b - 2.5, a + w, b + 1.5, a + w * .9, b + 6.5, a + w * .35, b + 8.5, a - 3, b + 5.5); const b2 = 22 + h(i, 3) * 14; poly('#a04519', a + 12, b2, a + 44, b2 - 3, a + 64, b2 + 4, a + 48, b2 + 11, a + 14, b2 + 10); poly('#84340f', a + 20, b2 + 24, a + 70, b2 + 20, a + 86, b2 + 32, a + 30, b2 + 38) });
      tiles(1, 3300, 200, a => { const q = a + 2500; for (const s of [-1, 0, 1])line('#6d5a4a', 2.4, q + s * 10, -24, q + s * 25, -1); disc('#cdb48c', q, -4, 32, 5); ci('#dcc9a4', q, -34, 15); disc('#8a7452', q, -30, 15.4, 3); rect('#dcc9a4', q - 9, -62, 18, 16); disc('#efe0bd', q, -62, 21, 4); line('#6d5a4a', 1.4, q, -62, q, -84) });
    }, fore() { for (let i = 0; i < 5; i++) { const w = x1 - x0 + 400, a = x0 - 200 + (((h(i) * w - x * 1.2 - T * 12) % w) + w) % w; g.globalAlpha = .16; disc('#ffd890', a, -30 + i * 22, 150, 11); } g.globalAlpha = 1 }
  },
  earth: {
    ink: '#0c3553', ride: 'bike', gear: 'bikehelmet', root: 262, li: { sh: '#17547d', a: .27, rim: '#ffffff', ra: .8, dx: 1.4, dy: -1.2 },
    draw() {
      sky('#4ab4e2', '#8ad8ee', '#d3f1ef'); disc('#fffbe0', -58, -196, 17); glow(-58, -196, 60, '#fffbe099', '#fffbe000'); g.globalAlpha = .5; disc('#fff', 74, -262, 11); disc('#79cbe8', 78, -265, 9.6); g.globalAlpha = 1;
      tiles(.03, 120, 60, (a, i) => cloud(a, -165 - h(i, 5) * 90, 13 + h(i) * 11, '#ffffffdd'));
      rect(grad(-64, 0, '#2f9fc9', '#1b78ab'), x0, -64, x1 - x0, 65); tiles(.05, 38, 30, (a, i) => rect('#fff7', a, -58 + h(i) * 24, 7 + h(i, 2) * 9, .7));
      tiles(.04, 210, 20, (a, i) => { const q = a + 40 + sin(T * .3 + i) * 4; poly('#fff', q, -66, q, -92, q + 15, -68); poly('#ffe1d2', q - 1.5, -66, q - 1.5, -86, q - 10, -68); poly('#0c3553', q - 12, -65, q + 16, -65, q + 11, -61, q - 8, -61) });
      const hill = a => -34 - 52 * (.68 * n1((a + x * .22) / 120, 21) + .24 * n1((a + x * .22) / 120 * 2.7, 22) + .08 * n1((a + x * .22) / 120 * 7, 23));
      ridge(.22, 120, -34, 52, 21, '#e9c98b');
      tiles(.22, 17, 20, (a, i) => {
        if (h(i, 31) < .3) { const b = hill(a) + 4; disc('#3b8a5c', a, b - 9, 3.2, 10); disc('#2b6f4d', a + 1, b - 7, 2.2, 9); return }
        const w = 12 + h(i, 3) * 6, q = 14 + h(i, 4) * 17, b = hill(a) + 13, c = ['#fff3df', '#ff9d7a', '#ffd275', '#f7b6a4', '#fff'][floor(h(i, 6) * 5)];
        rect(c, a - w / 2, b - q, w, q + 14); rect('#0c355322', a + w / 2 - w * .3, b - q, w * .3, q + 14); poly('#d4573f', a - w / 2 - 1, b - q, a + w / 2 + 1, b - q, a + w / 2 - 2, b - q - 4, a - w / 2 + 2, b - q - 4);
        for (let k = 0; k < 3; k++)for (let j = 0; j < 2; j++)rect(h(i * 9 + k, j) > .5 ? '#2a6f92' : '#0c3553', a - w / 2 + 2.4 + j * (w * .42), b - q + 4 + k * 7.5, 2.4, 3.8)
      });
      ridge(.45, 90, -5, 24, 41, '#57a868');
      tiles(.45, 74, 40, (a, i) => { const b = -10 - h(i, 2) * 8, k = .8 + h(i, 7) * .4; line('#7c4a35', 3 * k, a, b + 12, a + 3 * k, b - 36 * k); disc('#2c7a50', a + 4 * k, b - 42 * k, 22 * k, 8 * k); disc('#46a065', a + 1 * k, b - 45 * k, 16 * k, 5.5 * k) });
      rect('#f4ead2', x0, -7, x1 - x0, 7); rect('#cdb98f', x0, -2, x1 - x0, 2); tiles(1, 30, 30, a => rect('#cdb98f', a, -7, .9, 7));
      rect('#3c5568', x0, 0, x1 - x0, y1); rect('#6d8798', x0, 0, x1 - x0, 1.4); tiles(1, 90, 60, a => poly('#fff', a, 13, a + 46, 13, a + 42, 17, a - 6, 17)); rect('#f4ead2', x0, 34, x1 - x0, 4); rect(grad(38, y1, '#5bb06c', '#2c7a50'), x0, 38, x1 - x0, y1); tiles(1.1, 23, 10, (a, i) => { const b = 46 + h(i) * 50; line('#2c7a50', 1, a, b, a, b - 6); ci(['#fff', '#ffd275', '#ff9d7a'][floor(h(i, 3) * 3)], a, b - 7, 2) });
    }
  },
  mars: {
    ride: 'bike', gear: 'cowboy', fat: 1, root: 185, li: { sh: '#3a1430', a: .44, rim: '#cfe9ff', ra: 1, dx: -1.9, dy: -.5 },
    draw() {
      sky('#4a2f3a', '#8d5a52', '#bf8469', '#d3a888'); stars(26, 6);
      const a = -84, b = -116; glow(a, b, 190, '#8fd0ffd0', '#8fd0ff00'); glow(a, b, 84, '#d2efffd8', '#d2efff00'); disc('#f7fdff', a, b, 11);
      disc('#e8d8cc', 62, -236, 4.4, 3.6, .4); disc('#e8d8cc', 28, -258, 2);
      sh([[x0, -30], [mix(x0, 60, .5), -34, 20, -74, 62, -78], [84, -80, 92, -80, 112, -76], [160, -66, 220, -34, x1 + 80, -30], [x1 + 80, 2], [x0, 2]], '#a25a58'); disc('#7d4048', 88, -77, 17, 2.4);
      ridge(.05, 170, -22, 30, 9, '#94484a');
      tiles(.12, 270, 120, (q, i) => { const w = 44 + h(i) * 46, t = -44 - h(i, 2) * 34; poly('#7d3438', q - w - 18, 2, q - w, t, q + w, t, q + w + 18, 2); poly('#c4604a', q - w, t, q + w, t, q + w + 2, t + 6, q - w - 2, t + 6); poly('#a5493f', q - w - 4, t + 16, q + w + 4, t + 16, q + w + 6, t + 22, q - w - 6, t + 22); poly('#5e2430', q + w * .5, t, q + w, t, q + w + 18, 2, q + w * .7, 2) });
      tiles(.2, 620, 60, (q, i) => { g.globalAlpha = .4; for (let k = 0; k < 22; k++)disc('#e8a888', q + 200 + sin(T * 4 + k * .5) * (2 + k * .25) + k * k * .08, -4 - k * 5, 4 + k * .9 + h(k, 2) * 4, 5); g.globalAlpha = 1 });
      ridge(.35, 100, -1, 16, 41, '#a8452f');
      tiles(1, 3300, 200, q0 => { const q = q0 + 1500; rect('#e9e3da', q - 34, -34, 62, 13); rect('#b5aca2', q - 34, -24, 62, 3); line('#cfc7bd', 3, q + 16, -34, q + 16, -66); rect('#fff', q + 6, -76, 22, 11); ci('#2b2d44', q + 23, -70.5, 3); for (const w of [-28, -4, 20]) { ci('#3a2f34', q + w, -9, 9.4); ci('#9b9088', q + w, -9, 3.6) } line('#b5aca2', 2.4, q - 28, -10, q - 20, -22, q + 20, -10); rect('#4a4548', q - 44, -44, 12, 14) });
      rect(grad(0, y1, '#d4603a', '#a33f28', '#5c1f22'), x0, 0, x1 - x0, y1); rect('#ffb58a', x0, 0, x1 - x0, 1.2);
      tiles(1, 70, 60, (q, i) => { g.strokeStyle = '#8a3322'; g.lineWidth = 1.6; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const b2 = 8 + k * 13 + h(i, k) * 7, q2 = q + h(i, k + 4) * 40; g.beginPath(); g.moveTo(q2, b2); g.quadraticCurveTo(q2 + 18, b2 - 4, q2 + 40, b2); g.stroke() } });
      tiles(1, 41, 20, (q, i) => { const r = 1.6 + h(i, 6) ** 2 * 9, b2 = 5 + h(i, 7) * 46; disc('#5c1f2266', q + r * .6, b2 + r * .6, r * 1.3, r * .35); disc('#e98a5e', q, b2, r, r * .72); disc('#8a3322', q + r * .28, b2 + r * .14, r * .74, r * .54) });
    }
  },
  jupiter: {
    ride: 'rocket', gear: 'aviator', scarf: ['#ffd23c', '#d99a10'], root: 98, li: { sh: '#4a1838', a: .28, rim: '#ffe6bd', ra: 1, dx: -1.6, dy: -1.1 },
    draw() {
      sky('#1d1238', '#5a2c4c', '#b8604c', '#eeb37c'); stars(60, 12); ci('#f4d86a', -70, -262, 7); disc('#c98a3a', -68, -261, 2); disc('#e0603a', -72, -264, 1.4); ci('#efe6da', 80, -286, 5.4); line('#b98f74', .6, 76, -287, 84, -284);
      const w0 = x1 - x0 + 500, a = x0 - 250 + (((330 - x * .035) % w0) + w0) % w0, b = -146; const bands = [['#8a4450', -200, 22], ['#c97a58', -178, 26], ['#f0c79a', -152, 20], ['#d98e62', -132, 34], ['#f6dcb4', -98, 18], ['#c9764e', -80, 30], ['#eeb37c', -50, 52]];
      for (const [c, b2, q] of bands) { g.fillStyle = c; g.beginPath(); g.moveTo(x0, b2 + q + 4); for (let p = x0; p <= x1 + 6; p += 6) { const v = p + x * .05 + T * 3 * (b2 % 4 ? 1 : -1); g.lineTo(p, b2 + sin(v * .03 + b2) * 3 + sin(v * .071 + b2 * 2) * 2) } g.lineTo(x1 + 6, b2 + q + 4); g.fill() }
      g.save(); g.translate(a, b + 24); disc('#f6dcb4', 0, 0, 116, 48); disc('#e3a070', 0, 0, 104, 41); for (let i = 0; i < 6; i++)disc(['#c9502f', '#dd6a41', '#c34a2c', '#e07a4e', '#bb4026', '#d9623c'][i], sin(T * .2 + i) * 2, i * .5, 92 - i * 15, 34 - i * 5.6, sin(i) * .05); g.restore();
      bank(.12, 74, -34, 26, 5, '#dd9a6c', '#f6c79a'); const f = Math.pow(max(0, sin(T * .9)), 24); if (f > .02) { const q = -60 + 150 * h(floor(T * .9 / TAU), 3); glow(q, 4, 90, `rgba(255,250,220,${f * .75})`, 'rgba(255,250,220,0)') }
      bank(.32, 96, -6, 30, 8, '#c4714e', '#e9a478'); bank(.7, 118, 30, 34, 11, '#a14e44', '#cf7a5c'); rect(grad(30, y1, '#a14e4400', '#4a1c3c'), x0, 30, x1 - x0, y1);
    }, fore() { g.globalAlpha = .5; tiles(1.6, 420, 120, (a, i) => cloud(a, y1 * .72 + h(i) * 16, 34, '#ffd9b4')); g.globalAlpha = 1 }
  },
  saturn: {
    ride: 'yacht', gear: 'captain', root: 147, li: { sh: '#3a1c4c', a: .4, rim: '#ffe9bd', ra: 1, dx: -1.8, dy: -1 },
    draw() {
      rect(grad(y0, y1, '#150d2b', '#2a1743'), x0, y0, x1 - x0, y1 - y0); stars(120, 8);
      const sx = 34, sy = -128, r = 116; glow(sx, sy, 190, '#ffcf8a3a', '#ffcf8a00'); g.save(); g.beginPath(); g.ellipse(sx, sy, r, r * .93, -.12, 0, TAU); g.clip(); g.translate(sx, sy); g.rotate(-.12); rect('#b97b4e', -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
      ['#c98a55', '#e0a665', '#f0c484', '#e7b172', '#f8dba4', '#eec384', '#f9e2b2', '#e3aa6b', '#f2cb8d', '#d79a5e', '#e5b273', '#b97b4e'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, -r * 1.08 + i * r * .185 + 16, r * 1.2, 26, 0, 0, PI); g.lineTo(-r * 1.2, r * 1.2); g.lineTo(r * 1.2, r * 1.2); g.fill() });
      for (let i = 0; i < 9; i++)disc('#fff3', ((h(i) * 300 + T * 3) % 260) - 130, -60 + h(i, 2) * 130, 14 + h(i, 3) * 14, 1.2);
      const q = g.createLinearGradient(-r, 0, r, 0); q.addColorStop(0, '#fff2'); q.addColorStop(.35, '#0000'); q.addColorStop(1, '#1c0c34ee'); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
      glow(-78, -236, 22, '#ffb35c80', '#ffb35c00'); disc('#f0b062', -78, -236, 9); disc('#c98544', -75, -234, 5.6); disc('#d8d2e8', -34, -270, 4); disc('#e9f4ff', 96, -272, 3);
      const cs = ['#8e7a78', '#c9b295', '#efe0bd', '#b69d86', '#e2cda6', '#5b4a5c', '#d6bf9b', '#f5e8c9', '#a48c7e', '#dcc59e']; let b = -13;
      for (let i = 0; i < 10; i++) { const w = [1, 1.2, 2, 1.4, 2.6, .9, 3, 3.8, 2, 3][i]; rect(cs[i], x0, b, x1 - x0, w + .2); b += w * .62 }
      rect(grad(-3, y1, '#f3e4c0', '#c9ad8c', '#6d5266', '#2a1743'), x0, -1, x1 - x0, y1 + 2); rect('#fffbe9', x0, -.5, x1 - x0, 1.4);[6, 13, 16, 27, 42, 47, 64, 70].forEach((v, i) => rect(i % 2 ? '#fff4' : '#4a2f5144', x0, v, x1 - x0, 1 + i * .6));
      tiles(.4, 26, 10, (a, i) => disc('#fff', a + h(i) * 20, -7 - h(i, 2) * 8, .7 + h(i, 3)));
      tiles(1, 19, 20, (a, i) => { const r = 1.2 + h(i, 2) ** 3 * 8, b = 5 + h(i) * 60; disc('#5b425a66', a + 1.5, b + r * .7, r * 1.1, r * .4); disc('#fff', a, b, r, r * .8); disc('#a9c4de', a + r * .25, b + r * .2, r * .72, r * .56) });
    }, fore() { tiles(1.7, 150, 30, (a, i) => { const r = 3 + h(i) * 6, b = y1 * .55 + h(i, 3) * 8 - 4; disc('#eaf4ff', a, b, r, r * .8); disc('#9db6d4', a + r * .3, b + r * .2, r * .7, r * .55) }) }
  },
  uranus: {
    ride: 'ufo', gear: 'bobble', root: 131, li: { sh: '#0e4a66', a: .22, rim: '#ffffff', ra: 1, dx: -1.2, dy: -1.5 },
    draw() {
      sky('#0b2f48', '#1f7186', '#6cc4c6', '#d3f5ea'); stars(70, 17); glow(-76, -238, 26, '#ffffffc0', '#ffffff00'); disc('#fff', -76, -238, 2.4);
      g.save(); g.translate(56, -150); g.rotate(1.71 - PI / 2 + .06);[['#ffffff30', 150, 5], ['#ffffff70', 160, 1.4], ['#d9f7ee50', 172, 3], ['#ffffffa0', 186, 2.2], ['#a9e4e040', 196, 6]].forEach(([c, r, w]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, r * .16, r, 0, 0, TAU); g.stroke() }); g.restore();
      disc('#c9d6da', -28, -282, 5); disc('#8fa9b0', -26.5, -281, 3.4); disc('#dfe7e6', 92, -300, 3.6); disc('#bfcfd0', -92, -190, 2.4);
      for (let k = 0; k < 4; k++)tiles(.03 + k * .02, 240, 160, (a, i) => { g.globalAlpha = .28; disc('#f2fffb', a, -120 + k * 26 + h(i, k) * 12, 130, 5 + k) }); g.globalAlpha = 1;
      bank(.1, 110, -26, 26, 3, '#a5e0da', '#c8f2ea'); bank(.3, 120, 2, 30, 6, '#7fcfcf', '#aee8e2'); bank(.7, 130, 36, 34, 9, '#4fabb5', '#7fd0d2'); rect(grad(36, y1, '#4fabb500', '#14506a'), x0, 36, x1 - x0, y1);
    }, fore() { for (let i = 0; i < 46; i++) { const z = .5 + h(i, 3), w = x1 - x0 + 20, q = y1 - y0, a = x0 + (((h(i) * w - x * z * .5) % w) + w) % w, b = y0 + ((h(i, 2) * q + T * 13 * z) % q), r = z * 1.7, t = T + i; g.globalAlpha = .8; poly('#fff', a, b - r * 1.6, a + r * abs(cos(t)), b, a, b + r * 1.6, a - r * abs(cos(t)), b) } g.globalAlpha = 1 }
  },
  neptune: {
    ride: 'sub', gear: 'rainhat', root: 110, li: { sh: '#0a1a6a', a: .24, rim: '#cfe4ff', ra: 1, dx: -1.6, dy: -1.1 },
    draw() {
      sky('#060a2c', '#0f2370', '#2350b4', '#5a9ae6'); stars(90, 23); glow(-72, -270, 16, '#ffffffc0', '#ffffff00'); disc('#fff', -72, -270, 1.7);
      disc('#e9d6d4', 74, -258, 12); disc('#b9a4b4', 78, -256, 9); disc('#f7eeee', 70, -262, 4, 2.6);
      const w0 = x1 - x0 + 420, a = x0 - 210 + (((260 - x * .05) % w0) + w0) % w0; disc('#3a6fd0', a, -128, 96, 32, -.04); disc('#163a9a', a, -128, 84, 25, -.04); disc('#0d2470', a + 4, -127, 58, 15, -.04); line('#fff', 3, a - 70, -98, a - 20, -92, a + 40, -94); line('#ffffffb0', 2, a - 40, -88, a + 10, -85);
      g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const z = h(i, 3), w = x1 - x0 + 300, p = x0 - 150 + (((h(i) * w - x * (.1 + z * .5) - T * (60 + z * 160)) % w) + w) % w, b = -250 + h(i, 2) * 240, l = 26 + z * 70; g.globalAlpha = .16 + z * .34; g.strokeStyle = '#d6e8ff'; g.lineWidth = .8 + z * 1.6; g.beginPath(); g.moveTo(p, b); g.quadraticCurveTo(p + l * .5, b + sin(T + i) * 5, p + l, b); g.stroke() } g.globalAlpha = 1;
      const wave = (par, st, base, amp, sp, c, c2) => { for (const [k, col] of [[0, c2], [3, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x0, y1 + 2); for (let p = x0; p <= x1 + 4; p += 4) { const v = (p + x * par + T * sp) / st * TAU; g.lineTo(p, base + k - amp * (.7 * Math.pow(.5 + .5 * sin(v), 1.6) + .3 * sin(v * .43 + 1))) } g.lineTo(x1 + 4, y1 + 2); g.fill() } };
      wave(.12, 150, -20, 16, 14, '#3f7ad6', '#8fc0ff'); wave(.32, 190, 2, 18, 22, '#2a5cc0', '#6fa6f4'); wave(.7, 230, 30, 20, 34, '#1a3f9c', '#4b86e6'); wave(1.1, 270, 66, 20, 46, '#0f2670', '#2f62c8');
    }, fore() { for (let i = 0; i < 12; i++) { const z = h(i, 3), w = x1 - x0 + 400, p = x0 - 200 + (((h(i) * w - x * 1.4 - T * 420) % w) + w) % w; g.globalAlpha = .3; line('#fff', 1.4, p, y0 + h(i, 2) * (y1 - y0), p + 90 + z * 80, y0 + h(i, 2) * (y1 - y0)) } g.globalAlpha = 1 }
  },
  pluto: {
    ride: 'bike', gear: 'earmuffs', sign: 1, scarf: ['#3b4fc4', '#26348a'], root: 87, li: { sh: '#1c1840', a: .44, rim: '#d9ecff', ra: 1, dx: -1.6, dy: -1 },
    draw() {
      rect(grad(y0, 0, '#07060f', '#15122c', '#2c2f5c'), x0, y0, x1 - x0, -y0 + 1); stars(170, 31); disc('#a29a9c', 58, -206, 40); disc('#c4bcba', 52, -211, 32); disc('#8a5a50', 50, -236, 15, 7, -.2); disc('#8d8588', 66, -196, 6, 4); disc('#8d8588', 44, -198, 4, 3); glow(-74, -226, 20, '#ffffffd0', '#ffffff00'); disc('#fff', -74, -226, 1.8);
      rect(grad(-150, 0, '#5a8fe000', '#5a8fe060', '#9cc4ffb0'), x0, -150, x1 - x0, 150); for (let i = 0; i < 4; i++) { g.globalAlpha = .12 - i * .02; rect('#cfe4ff', x0, -62 - i * 17, x1 - x0, 1.6) } g.globalAlpha = 1;
      tiles(.07, 120, 110, (a, i) => { const q = 44 + h(i) * 52, w = 60 + h(i, 2) * 40; poly('#5a4048', a - w, 2, a - w * .3, -q * .7, a, -q, a + w * .4, -q * .6, a + w, 2); poly('#e8d4cc', a, -q, a - w * .22, -q * .74, a - w * .08, -q * .66, a + w * .04, -q * .72, a + w * .2, -q * .62, a + w * .26, -q * .73) });
      ridge(.2, 80, -4, 22, 15, '#9a7568'); rect(grad(0, y1, '#f3e4d2', '#cfae9a', '#6d4c5c'), x0, 0, x1 - x0, y1); rect('#fffaf0', x0, 0, x1 - x0, 1.3);
      tiles(1, 96, 60, (a, i) => { g.strokeStyle = '#a98474'; g.lineWidth = 1.5; for (let k = 0; k < 2; k++) { const b = 6 + k * 27, q = a + k * 44 + h(i, k) * 10; g.beginPath(); g.moveTo(q, b); g.lineTo(q + 40, b - 2); g.lineTo(q + 84, b + 7); g.lineTo(q + 66, b + 22); g.lineTo(q + 18, b + 24); g.closePath(); g.stroke() } });
      tiles(1, 53, 10, (a, i) => { const b = 8 + h(i) * 50, r = 1.5 + h(i, 2) * 3; disc('#a98474', a + 1, b + r * .6, r * 1.3, r * .4); disc('#fff', a, b, r, r * .7) });
    }
  }
};
for (const k in SCENES) SCENES[k].id = k;

/* roadside stop signs, or floating buoys when there is no ground */
function stopSign(a, n, got, fly, col) {
  const b = fly ? -206 + sin(T * 2 + n) * 5 : -128;
  if (fly) { line('#fff9', 1.2, a, b + 14, a, b + 34); disc('#e5352b', a, b + 38, 5) } else { rect('#fff', a - 1.6, b, 3.2, -b); rect('#0003', a + .6, b, 1, -b) }
  ci('#fff', a, b, 16); ci(got ? '#fff' : '#e5352b', a, b, 12.6); if (got) ci('#e5352b', a, b, 11.4, 2.6); g.fillStyle = got ? '#e5352b' : '#fff'; g.font = '13px "Dela Gothic One",sans-serif'; g.textAlign = 'center'; g.fillText(n + 1, a, b + 4.8);
}
