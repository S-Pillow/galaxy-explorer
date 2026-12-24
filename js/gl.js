/* The WebGL2 side: one HDR scene buffer, bloom, and a film-like finish. space.js and land.js draw into it. */
const glc = document.getElementById('gl'), gl = glc.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
const GLOK = !!gl, HDR = GLOK && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
let GW = 0, GH = 0, quality = 1, scene, chain = [];
/* GPUs disagree on pow() of a hair below zero, normalize(0) and backwards smoothstep(): some return NaN, which shows as black holes. These give every card the same answer. */
const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;
float pw(float a,float b){return pow(max(a,1e-9),b);}vec3 pw(vec3 a,vec3 b){return pow(max(a,1e-9),b);}
vec2 nz(vec2 v){return v*inversesqrt(max(dot(v,v),1e-12));}vec3 nz(vec3 v){return v*inversesqrt(max(dot(v,v),1e-12));}
float sm(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
vec3 sane(vec3 c){return c.r>=-1.&&c.r<9e2&&c.g>=-1.&&c.g<9e2&&c.b>=-1.&&c.b<9e2?max(c,0.):vec3(0);}
#define pow pw
#define normalize nz
#define smoothstep sm
`;
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb2(vec2 p,int o){float a=.5,s=0.,t=0.;for(int i=0;i<o;i++){s+=a*n2(p);t+=a;a*=.5;p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;}return s/t;}
float fb3(vec3 p,int o){float a=.5,s=0.,t=0.;for(int i=0;i<o;i++){s+=a*n3(p);t+=a;a*=.5;p=p*2.03+5.3;}return s/t;}
`;
/* faint unresolved stars, thicker where the Milky Way is brighter */
const DUST = `vec3 dust(vec3 d,float dens){vec3 r=vec3(0);vec3 a=abs(d);vec2 q=a.z>max(a.x,a.y)?d.xy/a.z:a.x>a.y?d.yz/a.x+7.:d.xz/a.y+13.;for(int k=0;k<2;k++){float n=k==0?210.:390.;vec2 p=q*n,i=floor(p);float x=h1(i+float(k)*37.),y=h1(i+91.),z=h1(i+17.);float on=step(1.-(.035+dens*1.1),x);vec2 c=vec2(.25)+.5*vec2(y,z);float l=length(p-i-c);float fw=max(fwidth(p.x),.0001);r+=on*smoothstep(.16+fw*.6,.0,l)*mix(vec3(.7,.82,1.2),vec3(1.2,.9,.65),z)*(.10+.75*pow(y,5.))*min(1.,.45/fw);}return r;}`;
const FULL = 'out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0,1);}';
/* programs compile in parallel where the browser can; the first use waits for the link */
function program(vs, fs) {
  const p = gl.createProgram(), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o); gl.attachShader(p, o); return o };
  const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); gl.linkProgram(p); let u = null;
  return { p, use() { if (!u) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([a, b].map(o => gl.getShaderInfoLog(o)).join('\n') + gl.getProgramInfoLog(p)); u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(p, i), k = f.name.replace('[0]', ''); u[k] = [gl.getUniformLocation(p, f.name), f.type, f.size] } } gl.useProgram(p); this.n = 0; return this },
    set(o) { for (const k in o) { const q = u[k]; if (!q) continue; const [l, t] = q, v = o[k]; if (t == gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + this.n); gl.bindTexture(gl.TEXTURE_2D, v || BLANK); gl.uniform1i(l, this.n++) } else if (t == gl.FLOAT) q[2] > 1 ? gl.uniform1fv(l, v) : gl.uniform1f(l, v); else if (t == gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t == gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t == gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (t == gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v); else gl.uniform1i(l, v) } return this } };
}
const lazy = (v, f) => { let p; return () => (p ||= program(v, f)).use() };
function tex(w, h, half, data = null, wrap) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); half ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t }
const BLANK = GLOK && tex(1, 1, 0, new Uint8Array([0, 0, 0, 0]));
function target(w, h, half = HDR, wrap) { const t = tex(w, h, half, null, wrap), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h } }
const into = (o, clear = 1) => { gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null); gl.viewport(0, 0, o ? o.w : glc.width, o ? o.h : glc.height); if (clear) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT) } };
const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3), quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

/* images: a small blurred stand-in is never needed, each file is under 300 KB; load.n counts what is still coming */
const IMG = {}, load = { n: 0, of: 0 }, ANI = GLOK && gl.getExtension('EXT_texture_filter_anisotropic');
function upload(im) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (ANI) gl.texParameterf(gl.TEXTURE_2D, ANI.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t }
function image(name) {
  const k = IMG[name]; if (k) return k.ok ? k.t : null; const o = IMG[name] = { ok: 0 }, im = new Image; load.n++; load.of++;
  im.onload = () => { o.t = upload(im); o.im = im; o.ok = 1; load.n--; o.then?.(im) };
  im.onerror = () => { load.n-- }; im.src = 'img/' + name + (name == 'rings' ? '.png' : '.webp'); return null;
}

/* the planet being looked at gets a map twice as fine; only the last few are kept, so a phone never holds them all */
const FINE = new Set(['mercury', 'venus', 'earth', 'earth2', 'mars', 'jupiter']), sharp = [];
function swap(o, im) { const t = upload(im); gl.deleteTexture(o.t); o.t = t }
function sharpen(look) {
  if (GLOK && look) for (const n of [look.map, look.ext]) { if (!FINE.has(n) || sharp.includes(n)) continue; sharp.push(n); const im = new Image; im.src = `img/4k/${n}.webp`;
    im.decode().then(() => { const o = IMG[n]; if (!sharp.includes(n)) return; if (o?.ok) swap(o, im); else if (o) o.then = () => swap(o, im); else drop(n) }, () => drop(n)); while (sharp.length > 3) { const old = sharp.shift(); if (IMG[old]?.ok) swap(IMG[old], IMG[old].im) } }
}
const drop = n => { const i = sharp.indexOf(n); if (i >= 0) sharp.splice(i, 1) };

/* ---------- finish: bloom, tone curve, vignette, grain ---------- */
const pDown = lazy(FULL, 'in vec2 uv;uniform sampler2D a;uniform vec2 px;uniform float first;out vec4 o;void main(){vec3 c=vec3(0);float w=0.;for(int i=0;i<4;i++){vec2 d=vec2(i%2==0?-1.:1.,i<2?-1.:1.);vec3 s=min(sane(texture(a,uv+d*px).rgb),vec3(24.));float l=max(s.r,max(s.g,s.b));if(first>.5)s*=smoothstep(.55,1.5,l);float k=first>.5?1./(1.+l*.25):1.;c+=s*k;w+=k;}o=vec4(c/w,1);}');
const pUp = lazy(FULL, 'in vec2 uv;uniform sampler2D a;uniform vec2 px;uniform float k;out vec4 o;void main(){vec3 c=texture(a,uv).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i%2==0?-1.:1.,i<2?-1.:1.);c+=texture(a,uv+d*px).rgb+2.*texture(a,uv+(i==0?vec2(px.x,0):i==1?vec2(-px.x,0):i==2?vec2(0,px.y):vec2(0,-px.y))).rgb;}o=vec4(c/16.*k,1);}');
const pEnd = lazy(FULL, NOISE + `in vec2 uv;uniform sampler2D a,b;uniform float bloom,fade,time,vig;uniform vec3 wash;uniform vec2 res;out vec4 o;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=sane(texture(a,uv).rgb)+sane(texture(b,uv).rgb)*bloom;vec2 q=uv-.5;c*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.1,1.)));c=mix(c,wash,fade);c=pow(aces(c*.92),vec3(1./2.2));c+=(h1(gl_FragCoord.xy+fract(time)*61.)-.5)*.018;o=vec4(c,1);}`);
function glSize() {
  if (!GLOK) return; const d = min(devicePixelRatio || 1, 3); glc.width = W * d; glc.height = H * d; const k = d * quality, cap = sqrt(min(1, 4e6 / (W * H * k * k))); GW = max(2, Math.round(W * k * cap)); GH = max(2, Math.round(H * k * cap));
  for (const o of [scene, ...chain]) if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f) } scene = target(GW, GH); chain = []; let w = GW, h2 = GH; for (let i = 0; i < 6 && min(w, h2) > 12; i++) { w = max(2, w >> 1); h2 = max(2, h2 >> 1); chain.push(target(w, h2)) }
}
function finish(o = {}) {
  gl.disable(gl.BLEND); let src = scene, p = pDown(); chain.forEach((c, i) => { into(c, 0); p.n = 0; p.set({ a: src.t, px: [.5 / src.w, .5 / src.h].map(v => v * 2), first: i ? 0 : 1 }); tri(); src = c });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); p = pUp(); for (let i = chain.length - 1; i > 0; i--) { into(chain[i - 1], 0); p.n = 0; p.set({ a: chain[i].t, px: [1 / chain[i].w, 1 / chain[i].h], k: .85 }); tri() } gl.disable(gl.BLEND);
  into(null, 0); pEnd().set({ a: scene.t, b: chain[0]?.t, bloom: o.bloom ?? .22, fade: o.fade || 0, wash: o.wash || [0, 0, 0], vig: o.vig ?? .55, time: T, res: [W, H] }); tri();
}
/* Detail follows the graphics chip, and aims for 60 frames a second. One level per kind of view: 0 is the floor, 1 is everything.
   A slow frame rate does not prove a slow chip: iPhones hold pages to 30 in Low Power Mode, and in embedded pages until the first tap.
   So when frames run long, look at the floor for a moment. If that is no faster, the limit is not the picture, and full detail comes straight back. */
const TOUCH = matchMedia('(pointer: coarse)').matches, FLOOR = TOUCH ? .7 : .55, FAST = .0195, level = { ride: .6, space: 1 };
const pace = { a: [], wait: 1.5, view: 'space', ok: FAST, probe: 0, up: -1, hold: 0, back: 15 };
let groundMax = 14e5;
function detail() { const l = level[pace.view], q = mix(FLOOR, 1, min(1, l * 2)); groundMax = mix(4.5e5, 28e5, l * l); if (abs(q - quality) > .004) { quality = q; glSize() } }
function setLevel(l, wait) { level[pace.view] = clamp(l); detail(); pace.a.length = 0; pace.wait = wait }
function governor(dt) {
  const v = mode == 'ride' || mode == 'rise' ? 'ride' : 'space', p = pace;
  if (v != p.view) { if (p.probe) { level[p.view] = p.probe.l; p.probe = 0 } p.view = v; p.up = -1; return setLevel(level[v], .8) }
  p.hold -= dt; if (dt > .12 || load.n || (p.wait -= dt) > 0) return; p.a.push(dt); if (p.a.length < (p.probe ? 14 : 36)) return;
  const f = p.a.sort((a, b) => a - b)[p.a.length >> 1], l = level[v]; p.a.length = 0;
  if (p.probe) { const was = p.probe; p.probe = 0; p.ok = max(FAST, f * 1.12); if (was.f <= p.ok) return setLevel(was.l, .3); p.hold = 0; return }
  if (f < p.ok * .8) p.ok = max(FAST, f * 1.12);
  if (f > p.ok) { if (p.up >= 0) { p.hold = p.back; p.back = min(240, p.back * 2); const u = p.up; p.up = -1; return setLevel(u, .4) } if (l > 0) { p.probe = { f, l }; setLevel(0, .12) } return }
  p.up = -1; if (l < 1 && p.hold <= 0) { p.up = l; setLevel(l + .2, .3) }
}
