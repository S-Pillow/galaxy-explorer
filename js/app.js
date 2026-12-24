/* Modes: space (solar system, planet close-up, galaxy) -> dive -> ride -> rise -> space */
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'space-atlas-1', STATE = { got: {}, stamps: [], lb: 150, unit: 'lb', met: 0, mute: 0 };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s == 'object') { for (const p of PLANETS) if (Array.isArray(s.got?.[p.id])) STATE.got[p.id] = s.got[p.id].filter(n => n >= 0 && n < p.facts.length); if (Array.isArray(s.stamps)) STATE.stamps = PLANETS.map(p => p.id).filter(i => s.stamps.includes(i)); if (s.lb > 0) STATE.lb = +s.lb; if (s.unit == 'kg') STATE.unit = 'kg'; STATE.met = s.met ? 1 : 0; STATE.mute = s.mute ? 1 : 0 } } catch { }
const stamped = () => PLANETS.filter(p => !p.dwarf && STATE.stamps.includes(p.id)).length;
const SECRET = 'Visit all eight planets to unlock a secret.', unlocked = () => stamped() == 8, stops = () => PLANETS.filter(p => !p.dwarf || unlocked());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(STATE)) } catch { } $('count').textContent = stamped() + '/8'; $('secret').textContent = unlocked() ? 'Secret unlocked. Look past Neptune.' : SECRET };
const P = id => PLANETS.find(p => p.id == id), got = id => STATE.got[id] ||= [];
$('site').textContent = SITE.name; $('tag').textContent = SITE.tag;

/* ---------- camera ---------- */
let mode = 'space', focus = null, mark = 'home', paused = false, trueOn = false, moved = false, from = null, k = 1, zoom = 1, dy = 0, dp = 0;
const portrait = () => W < 761 && H > 480, wrap = a => atan2(sin(a), cos(a));
function home() { F = min(W, H * 1.5) * (portrait() ? 1.7 : 1); return portrait() ? { dist: 1290, pitch: 1.1 } : { dist: max(760, 990 * F / W), pitch: .47 } }
function goal() {
  const b = home(); if (!focus || focus == 'galaxy') return { X: 0, Z: 0, dist: b.dist * zoom, pitch: b.pitch, yaw: null, ox: 0, oy: portrait() ? (focus ? -H * .2 : H * .1) : -H * .015, gz: focus == 'galaxy' ? 1 : 0, ...(focus == 'galaxy' && !portrait() ? { ox: -min(200, W * .15), oy: -10 } : {}) };
  const sunny = focus == 'sun', p = sunny ? { r: 30 } : P(focus), q = sunny ? { X: 0, Z: 0, a: 0 } : place(p), R = (portrait() ? min(W * .33, H * .17) : min((W - 420) * .34, H * .335) * (focus == 'uranus' ? .7 : 1) * (H < 480 ? .84 : 1)) * (focus == 'saturn' ? .61 : sunny ? .62 : 1);
  return { X: q.X, Z: q.Z, dist: p.r * F / max(30, R) * zoom, pitch: focus == 'saturn' ? .42 : .22, yaw: sunny ? null : (focus == 'saturn' ? (portrait() ? 2.0 : 2.45) : .72) - q.a, ox: portrait() ? 0 : -min(215, W * .16), oy: portrait() ? -H * .2 : -24, gz: 0 };
}
function aim(id) { from = { ...cam }; k = still.matches ? 1 : 0; zoom = 1; dy = dp = 0; focus = id }
function moveCam(dt) {
  if (k < 1) k = min(1, k + dt / (focus == 'galaxy' || from?.gz > .5 ? 2.6 : 1.7)); const t = goal(), e = k * k * k * (k * (k * 6 - 15) + 10), f = from || cam;
  if (k >= 1 && t.yaw != null) cam.yaw = t.yaw + dy; else if (t.yaw != null) cam.yaw = f.yaw + wrap(t.yaw + dy - f.yaw) * e; else { if (!still.matches && !paused && !focus) dy += dt * .012; cam.yaw = f.yaw + dy }
  const lim = v => clamp(v, .06, 1.5); cam.pitch = lim(mix(f.pitch, t.pitch, e) + dp); for (const n of ['X', 'Z', 'ox', 'oy', 'gz']) cam[n] = mix(f[n], t[n], e); cam.dist = exp(mix(Math.log(f.dist), Math.log(t.dist), e));
}

/* ---------- words and controls in space ---------- */
const src = (s, calc) => `<a class="src" href="${SRC[s]}" target="_blank" rel="noopener">${calc ? 'Worked out from NASA' : 'Source: NASA'}</a>`;
const stats = a => `<dl>${a.map(([t, v, s]) => `<div><dt>${t}</dt><dd>${v}${s ? `<small>${s}</small>` : ''}</dd></div>`).join('')}</dl>`;
const pic = a => 'img/' + a + '.webp';
function weigh(p) { const v = STATE.unit == 'lb' ? STATE.lb : STATE.lb / 2.20462, w = v * p.g; return (w < 20 ? w.toFixed(1) : Math.round(w)) + ' ' + STATE.unit }
function drawCard() {
  const c = $('card'); c.hidden = !focus || mode != 'space'; $('intro').style.opacity = focus && (W < 1100 || H < 480) ? 0 : 1; $('intro').inert = !!focus; if (c.hidden) return;
  c.classList.toggle('pic', focus == 'galaxy'); const x = '<button class="x" id="close" aria-label="Close">×</button>';
  if (focus == 'sun') c.innerHTML = `${x}<p class="kind">${SUN.kind}</p><h2>${SUN.name}</h2><p>${SUN.line}</p>${stats(SUN.stats)}<p>${SUN.more}</p><p style="margin-top:8px">${src('sun')}</p>`;
  else if (focus == 'galaxy') { const m = LANDMARKS.find(l => l.id == mark); c.innerHTML = `${x}<img alt="" src="${pic(m.art)}"><p class="credit">Illustration</p><p class="kind">${m.dist}</p><h2>${m.name}</h2><p>${m.text} ${src(m.src)}</p><div class="chips">${LANDMARKS.map(l => `<button data-mark="${l.id}" aria-current="${l.id == mark}">${l.name}</button>`).join('')}</div>` }
  else { const p = P(focus), n = got(p.id).length, st = STATE.stamps.includes(p.id); c.innerHTML = `${x}<p class="kind">${p.kind}</p><h2>${p.name}</h2><p>${p.line}</p>${stats(p.stats)}<div class="w"><label for="lb">If you weigh</label><input id="lb" type="number" inputmode="decimal" min="1" max="2000" value="${Math.round(STATE.unit == 'lb' ? STATE.lb : STATE.lb / 2.20462)}"><button id="unit" aria-label="Switch between pounds and kilograms">${STATE.unit}</button><span>on Earth, here it’s <b id="wt">${weigh(p)}</b></span></div><button class="go" id="go">${p.go}</button><p class="prog">${st ? 'Stamped. ' : ''}${n} of ${p.facts.length} facts found. ${src('sheet')}</p>` }
}
function drawStops() {
  const all = [{ id: 'sun', name: 'Sun', col: '#ffb23e' }, ...stops(), { id: 'galaxy', name: 'Milky Way', col: '#b48cf0' }]; $('stops').style.setProperty('--n', all.length);
  $('stops').innerHTML = all.map(p => `<li><button data-stop="${p.id}" class="${STATE.stamps.includes(p.id) ? 'done' : ''}" aria-current="${focus == p.id}" aria-label="${p.name}${STATE.stamps.includes(p.id) ? ', stamped' : ''}" style="--c:${p.col}"><i></i>${p.name}</button></li>`).join('');
}
const HASH = ['sun', 'galaxy', ...PLANETS.map(p => p.id)];
function select(id, fromHash) {
  if (mode != 'space') return; if (trueOn && id) setTrue(false); aim(id); drawCard(); drawStops(); say(''); if (id) for (const m of [LOOK[id]?.map, LOOK[id]?.nor, LOOK[id]?.ext]) if (m && GLOK) image(m);
  sharpen(LOOK[id]);
  if (!fromHash) try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search) } catch { }
  $('c').setAttribute('aria-label', id ? (id == 'sun' ? 'The Sun' : id == 'galaxy' ? 'The Milky Way galaxy' : P(id).name) + ', close up' : 'The solar system');
}
const say = t => { $('note').textContent = t; $('note').hidden = !t };
function setTrue(v) { trueOn = v; $('scale').setAttribute('aria-pressed', v); if (v) { if (focus) { trueOn = false; select(null); trueOn = true } say('These are the real gaps between orbits. For Earth to be just one pixel wide, this picture would need to be about 600 feet (190 m) across.') } else say('') }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.stop) select(d.stop == focus ? null : d.stop); else if (d.mark) { mark = d.mark; drawCard(); document.querySelector(`[data-mark=${mark}]`).focus() }
  else if (b.id == 'close') { const f = focus; select(null); document.querySelector(`[data-stop=${f}]`)?.focus() } else if (b.id == 'go') dive(focus);
  else if (b.id == 'unit') { STATE.unit = STATE.unit == 'lb' ? 'kg' : 'lb'; save(); drawCard(); $('unit').focus() }
  else if (d.fact) showFact(+d.fact); else if (d.quiz) quiz(); else if (d.ans) answer(+d.ans, b); else if (b.id == 'nextf') { dash = 1; setPause(false) } else if (d.next) leave(d.next); else if (d.stay) showFact(-1);
});
document.addEventListener('input', e => { if (e.target.id == 'lb') { const v = +e.target.value; if (v > 0 && v <= 2000) { STATE.lb = STATE.unit == 'lb' ? v : v * 2.20462; save(); $('wt').textContent = weigh(P(focus)) } else $('wt').textContent = '…' } });
$('scale').onclick = () => setTrue(!trueOn);
function setPause(v) { paused = v; for (const i of ['pause', 'rpause']) { $(i).textContent = v ? 'Play' : 'Pause'; $(i).setAttribute('aria-pressed', v) } }
$('pause').onclick = $('rpause').onclick = () => setPause(!paused);

/* ---------- passport ---------- */
function stamp(p, on = 1) {
  const c = on ? { mercury: '#d3b9a0', venus: '#f0a04b', earth: '#6db6f2', mars: '#f07f5a', jupiter: '#eaa583', saturn: '#eec476', uranus: '#7fdcdf', neptune: '#7f9dff', pluto: '#c9ace8' }[p.id] : '#8b8fa0', r = (PLANETS.indexOf(p) * 37 % 23) - 11, id = 'a' + p.id + (stamp.n = (stamp.n || 0) + 1);
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${p.name} stamp${on ? '' : ', not collected yet'}"><g transform="rotate(${on ? r : 0} 60 60)" fill="none" stroke="${c}" stroke-width="3"><circle cx="60" cy="60" r="55" ${on ? '' : 'stroke-dasharray="6 6"'}/>${on ? `<circle cx="60" cy="60" r="38" stroke-width="2"/><path id="${id}" d="M60 60m-43.5 0a43.5 43.5 0 1 1 87 0a43.5 43.5 0 1 1 -87 0" stroke="none"/><text fill="${c}" stroke="none" font-family="Marcellus,serif" font-size="11.5"><textPath href="#${id}" startOffset="25%" text-anchor="middle">${p.name}</textPath></text><text fill="${c}" stroke="none" font-family="Figtree,sans-serif" font-weight="700" font-size="9"><textPath href="#${id}" startOffset="75%" text-anchor="middle">${p.facts.length} of ${p.facts.length} facts</textPath></text><circle cx="60" cy="60" r="${p.id == 'saturn' ? 14 : 19}" fill="${c}" stroke="none"/><path d="M${p.id == 'saturn' ? '47 57h26M47 64h25' : '43 53h31M42 61h36M45 69h27'}" stroke="#0d1018" stroke-width="2.6"/>${p.id == 'saturn' || p.id == 'uranus' ? `<ellipse cx="60" cy="60" rx="30" ry="8" transform="rotate(${p.id == 'saturn' ? -18 : 80} 60 60)" stroke-width="3.4"/>` : ''}` : `<text x="60" y="66" fill="${c}" stroke="none" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="700" font-size="15">${p.name}</text>`}</g></svg>`;
}
$('credb').onclick = () => $('cred').showModal();
$('passport').onclick = () => { const n = stamped(); $('bookp').textContent = n == 8 ? 'All eight planets, and one dwarf planet with a grudge.' : `Find every fact on a planet, answer one question, and its stamp is yours. ${n ? `${n} of 8 so far.` : ''} Collect all eight to unlock a secret.`; $('pages').innerHTML = stops().map(p => { const on = STATE.stamps.includes(p.id); return `<figure class="${on ? '' : 'no'}">${stamp(p, on)}</figure>` }).join(''); $('wipe').textContent = 'Start over'; $('book').showModal() };
$('wipe').onclick = () => { if ($('wipe').textContent == 'Start over') { $('wipe').textContent = 'Tap again to erase your stamps'; return } STATE.got = {}; STATE.stamps = []; STATE.met = 0; save(); drawStops(); drawCard(); $('book').close(); if (mode == 'ride') showFact(-1); else if (focus == 'pluto') select(null) };

/* ---------- the ride ---------- */
const V = 417, GAP = 3300, FIRST = 1500; let cur = null, sc = null, t0 = 0, xx = 0, shown = -1, hold = 0, holdKey = 0, enter = 1, dash = 0, ease = 1, capT = 0; const flash = { i: -1, k: 0 };
function dive(id) { cur = P(id); sc = SCENES[id]; mode = 'dive'; t0 = 0; $('card').hidden = true; document.body.dataset.mode = 'ride'; $('lineup').hidden = true; $('intro').hidden = true; say(''); from = { ...cam } }
function arrive() {
  mode = 'ride'; xx = 0; x = 0; hop = hv = 0; dash = 0; ease = 1; flash.k = 0; enter = still.matches ? 1 : 0; shown = -1; $('ride').hidden = false; $('place').textContent = cur.name; $('ride').style.setProperty('--scrim', sc.scrim); $('hop').textContent = sc.ride == 'bike' ? 'Hop' : 'Boost'; tick.seen = null; showFact(-1); $('leave').focus({ preventScroll: true });
  $('c').setAttribute('aria-label', `${cur.name}. A pelican travels past by ${{ bike: 'bicycle', rocket: 'rocket', yacht: 'sailing spaceship', ufo: 'flying saucer', sub: 'space submarine' }[sc.ride]}.`);
  if (!STATE.met) { STATE.met = 1; save(); setTimeout(() => toast('Your guide is a pelican. We should have mentioned that.', 5200), still.matches ? 300 : 2300) }
}
function leave(next) { if (mode != 'ride') return; mode = 'rise'; t0 = 0; $('ride').hidden = true; leave.next = next == 'map' ? null : next || cur.id }
function landed() { mode = 'space'; document.body.dataset.mode = 'space'; $('lineup').hidden = false; $('intro').hidden = false; const n = leave.next; focus = cur.id; from = null; k = 1; zoom = 1; dy = dp = 0; moveCam(0); drawStops(); drawCard(); if (n != cur.id) select(n); document.querySelector(`[data-stop=${n || cur.id}]`)?.focus({ preventScroll: true }) }
let toastT; function toast(t, ms = 2600) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms) }
const nice = i => got(cur.id).includes(i);
const route = i => { const f = cur.facts, n = got(cur.id); return `<div class="route" role="group" aria-label="Facts">${f.map((_, j) => `<button data-fact="${j}" class="${n.includes(j) ? 'got' : ''}" aria-current="${j == i}" aria-label="Fact ${j + 1}${n.includes(j) ? ': ' + esc(HEADLINES[cur.id][j]) : ', not found yet'}" ${n.includes(j) ? '' : 'disabled'}><i></i></button>`).join('')}</div>` };
function showFact(i) {
  shown = i; const f = cur.facts, n = got(cur.id), all = n.length == f.length, st = STATE.stamps.includes(cur.id); $('fact').className = i < 0 ? 'hello' : 'on';
  const cta = all && !st ? '<button class="go" data-quiz="1">Answer one question for your stamp</button>' : all ? '' : `<button class="next" id="nextf">${i < 0 ? 'Race to the first fact' : 'Race to the next fact'}</button>`;
  $('factbody').innerHTML = i < 0 ? `<p class="t lead">${esc(cur.cap)}</p><p class="t sub">${all ? 'You’ve found every fact here. Pick a point on the line to read one again.' : `Seven facts are waiting along the way. Each light is one.`}</p>${route(i)}<div class="do">${cta}</div>`
    : `<p class="n">${i + 1} of ${f.length}</p><h3>${esc(HEADLINES[cur.id][i])}</h3><p class="t">${esc(f[i][0])}</p>${src(f[i][1] || cur.id, f[i][2])}${route(i)}<div class="do">${cta}</div>`;
}
function collect(i) { flash.i = i; flash.k = 1; ease = .0; dash = 0; if (!nice(i)) { got(cur.id).push(i); save() } if (!$('factbody').querySelector('.opts,.won')) showFact(i); chime(i) }
function quiz() { const [q, a] = cur.quiz; $('fact').className = 'on'; $('factbody').innerHTML = `<p class="n">One question</p><h3 class="q">${esc(q)}</h3><div class="opts">${a.map((o, i) => `<button data-ans="${i}">${esc(o)}</button>`).join('')}</div><p id="hint" style="min-height:1.5em"></p>`; $('factbody').querySelector('button').focus({ preventScroll: true }) }
function answer(i, b) {
  if (i != cur.quiz[2]) { b.classList.add('no'); b.disabled = true; $('hint').textContent = 'Not quite. Have another go.'; jig.v -= 40; return }
  let isNew = 0; if (!STATE.stamps.includes(cur.id)) { STATE.stamps.push(cur.id); isNew = 1 } save(); const extra = isNew && !cur.dwarf && unlocked(), open = stops().filter(p => !STATE.stamps.includes(p.id)), after = open.find(p => PLANETS.indexOf(p) > PLANETS.indexOf(cur)) || open[0];
  $('factbody').innerHTML = `<div class="won">${stamp(cur)}<div><h3 class="q">${extra ? 'You unlocked the secret. The line keeps going…' : 'Stamped.'}</h3><p class="t">${esc(cur.quiz[3])}${after && !unlocked() ? ` ${8 - stamped()} more to unlock the secret.` : ''}</p><div class="btns">${after ? `<button class="go" data-next="${after.id}">Next stop: ${after.name}</button>` : '<button class="go" data-next="map">You’ve seen it all. Back to the map</button>'}<button data-stay="1">Stay a while</button></div></div></div>`; $('factbody').querySelector('.go').focus({ preventScroll: true }); for (let j = 0; j < 5; j++)note(523 * [1, 1.25, 1.5, 2, 2.5][j], .14, .7, 'triangle', j * .09)
}
function jump() {
  if (hop > 0 || mode != 'ride') return; const fly = sc.ride != 'bike', v = 152, gg = fly ? 420 : 981 * cur.g; hv = fly ? 230 : v; hop = .01; ring = 1; bell();
  if (!fly) { const cm = v * v / (2 * gg), s = 2 * v / gg, inch = cm / 2.54; toast(cur.id == 'earth' ? `Hop: ${Math.round(inch)} inches (${Math.round(cm)} cm). Remember that number.` : `Hop: ${inch < 24 ? Math.round(inch) + ' inches' : (inch / 12).toFixed(1) + ' feet'} (${Math.round(cm)} cm), ${s.toFixed(1)} seconds up. On Earth: 5 inches.`, 3200) }
}
$('leave').onclick = () => leave(); $('hop').onclick = jump;
{ const r = $('run'), on = v => { holdKey = v; r.classList.toggle('on', !!v) }; r.onpointerdown = e => { on(1); try { r.setPointerCapture(e.pointerId) } catch { } }; r.onpointerup = r.onpointercancel = r.onblur = () => on(0); r.onkeydown = e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); on(1) } }; r.onkeyup = () => on(0); r.oncontextmenu = e => e.preventDefault() }

/* ---------- pointer and keys ---------- */
const pts = new Map; let downAt = 0, start = null, pinch = 0;
const nearest = (list, a, b) => list.filter(q => hypot(q.x - a, q.y - b) < q.r + 6).sort((m, n) => hypot(m.x - a, m.y - b) - hypot(n.x - a, n.y - b))[0];
cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId) } catch { } downAt = performance.now(); start = [e.clientX, e.clientY]; moved = pts.size > 1; if (mode == 'ride') hold = 1; pinch = 0 });
cv.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) { if (mode == 'space') cv.classList.toggle('hit', !!nearest(cam.gz > .9 ? marks : hits, e.clientX, e.clientY)); return } const dx = e.clientX - p[0], d2 = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (hypot(e.clientX - start[0], e.clientY - start[1]) > 8) { moved = true; hold = 0 } if (!moved) return;
  if (mode == 'ride') xx = max(-600, xx - dx / S); else if (mode == 'space') { if (pts.size == 2) { const [a, b] = [...pts.values()], l = hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomBy(pinch / l); pinch = l } else if (focus == 'galaxy') { gcam.yaw -= dx * .004; gcam.pitch = clamp(gcam.pitch + d2 * .003, .16, 1.45) } else { dy -= dx * .005; dp = clamp(dp + d2 * .004, -1, 1.1) } }
});
const up = e => { if (!pts.delete(e.pointerId)) return; const tap = !moved && performance.now() - downAt < 350 && e.type == 'pointerup'; hold = 0; if (!tap) return; if (mode == 'ride') return jump(); if (mode != 'space') return; const q = nearest(cam.gz > .9 ? marks : hits, e.clientX, e.clientY); if (cam.gz > .9) { if (q) { mark = q.id; drawCard() } } else if (q) select(q.id); else if (focus) select(null) };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
function zoomBy(f) { if (mode != 'space' || k < 1) return; if (focus == 'galaxy') { if (f < .97) select(null); return } const z = zoom * f; if (!focus && z > 2.3) { select('galaxy'); return } if (focus && z > 2.6) { select(null); return } zoom = clamp(z, focus ? .55 : .12, 2.6) }
cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(exp(clamp(e.deltaY, -90, 90) * .0016)) }, { passive: false });
addEventListener('keydown', e => {
  if ($('book').open || e.target.closest('input') || e.ctrlKey || e.metaKey || e.altKey) return; const btn = e.target.closest('button,a');
  if (mode == 'ride') { if (e.key == 'ArrowUp') { e.preventDefault(); jump() } else if (e.key == 'ArrowRight') { e.preventDefault(); holdKey = 1 } else if (e.key == 'ArrowLeft') { e.preventDefault(); xx = max(-600, xx - 60) } else if (e.key == 'Escape') leave(); else if (e.key == ' ' && !btn) { e.preventDefault(); setPause(!paused) } }
  else if (mode == 'space') { const all = [...document.querySelectorAll('[data-stop]')].map(b => b.dataset.stop), i = all.indexOf(focus); if (e.key == 'ArrowRight' || e.key == 'ArrowLeft') { e.preventDefault(); const n = clamp(i + (e.key == 'ArrowRight' ? 1 : -1), 0, all.length - 1); select(all[n]); document.querySelector(`[data-stop=${all[n]}]`).focus() } else if (e.key == 'Escape' && focus) select(null); else if (e.key == '+' || e.key == '=') zoomBy(.85); else if (e.key == '-') zoomBy(1.18); else if (e.key == ' ' && !btn) { e.preventDefault(); setPause(!paused) } }
});
addEventListener('keyup', e => { if (e.key == 'ArrowRight') holdKey = 0 }); addEventListener('blur', () => { holdKey = hold = 0 });

/* ---------- sound: each pedal stroke plucks a note, so his pace sets the tempo ---------- */
let ac, out, wind, wf, sndOn = !STATE.mute, stepN = 0; const MAJ = [0, 2, 4, 7, 9, 12, 14, 16], PAT = [0, 3, 5, 3, 1, 4, 6, 4, 2, 5, 7, 5, 3, 4, 2, 1];
function audio() { if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++)q[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; wf = ac.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 200; wind = ac.createGain(); wind.gain.value = 0; s.connect(wf); wf.connect(wind); wind.connect(out); s.start() }
function note(f, v, d, type = 'sine', at = 0) { if (!sndOn || !ac) return; const o = ac.createOscillator(), q = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.value = f; q.gain.setValueAtTime(0, n); q.gain.linearRampToValueAtTime(v, n + .006); q.gain.exponentialRampToValueAtTime(.0005, n + d); o.connect(q); q.connect(out); o.start(n); o.stop(n + d) }
const bell = () => { for (const a of [0, .13]) { note(2093, .12, 1, 'sine', a); note(5210, .03, .4, 'sine', a) } }, chime = i => { note(659 * Math.pow(2, MAJ[i % 8] / 12), .16, 1, 'triangle'); note(988 * Math.pow(2, MAJ[i % 8] / 12), .1, 1.2, 'triangle', .09) };
/* sound is on unless the visitor has muted it. Browsers hold all sound until the first click or key, so that is when it starts */
const sndShow = () => { $('snd').textContent = sndOn ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', sndOn) };
const sndWake = () => { if (!sndOn || document.hidden) return; try { audio(); ac.resume(); out.gain.value = .5 } catch { sndOn = false; sndShow() } };
$('snd').onclick = () => { sndOn = !sndOn; STATE.mute = sndOn ? 0 : 1; save(); if (sndOn) sndWake(); else if (ac) out.gain.value = 0; sndShow() };
for (const e of ['pointerup', 'keydown', 'click']) addEventListener(e, v => { if (ac?.state != 'running' && !v.target.closest?.('#snd')) sndWake() }, true);
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : sndWake() });
sndShow();
function sound() { if (!sndOn || !ac) return; const r = mode == 'ride' && !paused; wind.gain.setTargetAtTime(r ? { mercury: 0, pluto: .02, neptune: .16, uranus: .1, jupiter: .12 }[cur.id] ?? .05 : 0, ac.currentTime, .4); if (r) wf.frequency.setTargetAtTime({ neptune: 700, venus: 160, earth: 900 }[cur.id] || 300, ac.currentTime, .4); const n = mode == 'ride' ? floor(x / (34 * 2.75) / PI * 2) : floor(T * .8); if (n == stepN) return; stepN = n; const p = ((n % 16) + 16) % 16, root = mode == 'ride' ? sc.root : 131; if (mode == 'ride') { note(root * Math.pow(2, MAJ[PAT[p]] / 12) * (root < 150 ? 2 : 1), .11, .9, 'triangle'); if (p % 8 == 0) note(root * (root < 150 ? .5 : .25) * (p ? 1.5 : 1) * 1, .18, 1.8) } else if (p % 2 == 0) note(root * Math.pow(2, MAJ[PAT[p]] / 12) * 2, .04, 3) }

/* ---------- the loop ---------- */
function tick(dt) {
  if (!paused) { T += dt; if (mode == 'space' && !still.matches) days += dt * 2 } trueK += clamp((trueOn ? 1 : 0) - trueK, -dt * .9, dt * .9); if (still.matches) trueK = trueOn ? 1 : 0;
  if (mode == 'space') moveCam(dt); if (mode == 'dive') { t0 += dt / (still.matches ? .35 : 1.7); if (t0 >= 1) arrive() } if (mode == 'rise') { t0 += dt / (still.matches ? .35 : 1.6); if (t0 >= 1) landed() }
  if (mode != 'ride') return; enter = min(1, enter + dt / 2.6);
  const near = cur.facts.findIndex((_, i) => !tick.seen?.[i] && !nice(i)); if (dash && near < 0) dash = 0; const fast = holdKey || dash || (hold && performance.now() - downAt > 350); if (!paused) ease = min(1, ease + dt / 7); flash.k = max(0, flash.k - dt * .7); sprint += ((fast ? 1 : 0) - sprint) * min(1, dt * 5); const go = paused && !fast ? 0 : (still.matches ? .5 : mix(.42, .85, ss(.55, 1, ease))) + sprint * (dash ? 4.2 : 1.8); const was = xx; if (enter > .45) xx += dt * go * V;
  ring = max(0, ring - dt * 1.3); blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3; const fly = sc.ride != 'bike', gv = fly ? 420 : 981 * cur.g; let acc = go ? sin(xx / (34 * 2.75) * 2) * 70 * go : 0;
  if (hop > 0) { hv -= gv * dt; hop += hv * dt; if (hop <= 0) { jig.v += min(150, -hv * .7); hd.v += 60; hop = 0; hv = 0 } } jig.v += (-jig.p * 190 - jig.v * 5 + acc) * dt; jig.p += jig.v * dt; hd.v += (-hd.p * 120 - hd.v * 12) * dt; hd.p += hd.v * dt; x = xx;
  cur.facts.forEach((_, i) => { const at = FIRST + i * GAP; if (xx >= at && !tick.seen?.[i]) { (tick.seen ||= {})[i] = 1; collect(i) } }); if (xx < 10) tick.seen = null;
}
function draw() {
  if (!GLOK) return; main.setTransform(D, 0, 0, D, 0, 0); main.globalAlpha = 1; main.clearRect(0, 0, W, H);
  if (mode == 'space') {
    into(scene); const lab = focus && focus != 'galaxy' ? 0 : trueK > .5 ? .9 : clamp((cam.gz > 0 ? 1 - cam.gz * 6 : 1)), away = ss(.05, .6, cam.gz); backdrop(1 - .96 * away, 1 - .82 * away);
    if (cam.gz < .5) drawSystem(focus, lab, clamp(1 - cam.gz * 2.6), focus && focus != 'galaxy' ? k : 0); else { hits = []; shown3 = null } if (cam.gz > .03) drawGalaxy(cam.gz, mark); finish({ bloom: .2 }); names(); if (cam.gz > .03) galaxyNames(cam.gz, mark); return
  }
  const wash = sc.hor.map((v, i) => mix(v, sc.amb[i], .3) * .7), end = { bloom: .16, vig: .5, wash };
  if (mode == 'ride') { landscape(enter); finish({ ...end, fade: still.matches ? 0 : 1 - ss(0, .3, enter) }); return }
  const rising = mode == 'rise', q = rising ? 1 - clamp((t0 - .4) / .6) : t0; if (rising && t0 < .4) { landscape(1, t0 / .4); finish({ ...end, fade: ss(.12, .4, t0) }); return }
  focus = cur.id; const gl_ = goal(), e = q * q * q, pr = place(cur), far = rising ? gl_.dist : from.dist; cam.X = pr.X; cam.Z = pr.Z; if (rising) { cam.yaw = gl_.yaw; cam.pitch = gl_.pitch } cam.gz = 0; const near = cur.r * F / (hypot(W, H) * 1.5); if (!still.matches) { cam.dist = exp(mix(Math.log(far), Math.log(near), e)); cam.ox = gl_.ox * (1 - ss(0, .7, q)); cam.oy = gl_.oy * (1 - ss(0, .7, q)) }
  into(scene); backdrop(); drawSystem(cur.id, 0, 1, 1); finish({ bloom: .2, wash, fade: still.matches ? q : ss(.66, 1, q) });
}
let last = 0, dd0 = ''; const fmt = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
function words() { if (mode != 'space') return; const s = fmt.format(new Date(Date.UTC(2000, 0, 1, 12) + days * 864e5)); const run = !still.matches && !paused, small = W < 761 || H < 480; const w = `${run && small ? 'Fast-forward:' : 'Planets on'} ${s}${run && !small ? ', moving two days a second' : ''}. ${trueOn ? 'Orbits' : 'Not'} to scale.`; if (w != dd0) { dd0 = w; $('date').textContent = w } }
function loop(n) { const raw = (n - last) / 1000 || 0, dt = min(.05, raw); last = n; if (raw < .25 && !document.hidden) governor(raw); tick(dt); draw(); words(); sound(); requestAnimationFrame(loop) }
size(); { const b = home(); cam.dist = b.dist * (still.matches ? 1 : 1.5); cam.pitch = b.pitch; aim(null) } addEventListener('resize', () => { size(); if (mode == 'space') { from = { ...cam }; k = 1; drawCard() } });
save(); drawStops(); const byHash = () => { const i = location.hash.slice(1); if (HASH.includes(i) && (i != 'pluto' || unlocked()) && i != focus) select(i, 1) }; byHash(); addEventListener('hashchange', byHash);
window.__atlas = { tick, draw: () => { draw(); words() }, dive: id => { select(id); k = 1; moveCam(0); dive(id) }, info: () => ({ mode, focus, xx, gz: cam.gz, dist: cam.dist, shown }), setT: v => { t0 = v }, jumpTo: v => { xx = v } };
if (GLOK) requestAnimationFrame(loop); else { document.body.classList.add('flat'); $('flat').innerHTML = '<p>Your browser can’t draw the 3D view, so here are the facts on their own.</p>' + PLANETS.filter(p => !p.dwarf).map(p => `<h2>${p.name}</h2><p>${p.line}</p><ul>${p.facts.map(f => `<li>${esc(f[0])}</li>`).join('')}</ul>${src(p.id)}`).join('') }
if (GLOK) for (const n of ['sky', 'mercury', 'venus', 'earth', 'earth2', 'mars', 'jupiter', 'saturn', 'rings', 'neptune']) image(n);
