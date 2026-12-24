/* The solar system and the galaxy, in 3D. Planet maps come from spacecraft (see CREDITS.md); positions, poles and stars are real. */
const DAY0 = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 864e5;
let days = DAY0, trueK = 0;
/* the planet's real direction from the Sun on this date */
function place(p) { const c = days / 36525, L = (p.L + p.n * c) * PI / 180, M = L - p.w * PI / 180, e = p.e, a = L + 2 * e * sin(M) + 1.25 * e * e * sin(2 * M), r = mix(p.R, p.au * 400 / 30.07, trueK); return { a, r, X: cos(a) * r, Z: sin(a) * r } }
const cam = { yaw: 2.72, pitch: .5, dist: 900, X: 0, Z: 0, ox: 0, oy: 0, gz: 0 };
let F = 900, hits = [], marks = [];
function project(X, Y, Z) { const a = X - cam.X, b = Z - cam.Z, cy = cos(cam.yaw), sy = sin(cam.yaw), cp = cos(cam.pitch), sp = sin(cam.pitch), u = a * cy - b * sy, w = a * sy + b * cy, up = Y * cp + w * sp, dep = cam.dist + w * cp - Y * sp, k = F / max(1, dep); return { x: W / 2 + cam.ox + u * k, y: H / 2 + cam.oy - up * k, k, dep, v: [u, up, dep] } }
/* a direction in ecliptic x, y, z as the camera sees it: right, up, forward */
function toView(x, y, z) { const cy = cos(cam.yaw), sy = sin(cam.yaw), cp = cos(cam.pitch), sp = sin(cam.pitch), w = x * sy + y * cy; return [x * cy - y * sy, z * cp + w * sp, w * cp - z * sp] }
const viewMat = () => [...toView(1, 0, 0), ...toView(0, 1, 0), ...toView(0, 0, 1)];
const OB = 23.4393 * PI / 180, eq2ec = (ra, de) => { const x = cos(de) * cos(ra), y = cos(de) * sin(ra), z = sin(de); return [x, y * cos(OB) + z * sin(OB), z * cos(OB) - y * sin(OB)] };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = hypot(...v) || 1; return v.map(q => q / l) }, dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* what each globe is made of. pole: right ascension and declination. spin: turns per second on screen. air: colour, strength, height */
const LOOK = {
  mercury: { map: 'mercury', nor: 'mercury-n', bump: 1.9, pole: [281, 61.4], spin: .004, air: [.5, .45, .4, 0, .01], gain: 1.15 },
  venus: { map: 'venus', nor: 0, bump: 0, pole: [272.8, 67.2], spin: -.003, air: [1.15, .72, .34, 1.1, .05], gain: 1.1, kind: 2 },
  earth: { map: 'earth', ext: 'earth2', pole: [0, 90], spin: .012, air: [.22, .48, 1.25, .75, .035], gain: 1.25, kind: 1 },
  mars: { map: 'mars', nor: 'mars-n', bump: 2.6, pole: [317.7, 52.9], spin: .012, air: [1, .62, .42, .55, .03], gain: 1.15 },
  jupiter: { map: 'jupiter', pole: [268.1, 64.5], spin: .022, air: [1, .82, .62, .3, .018], gain: 1.02, soft: 1 },
  saturn: { map: 'saturn', pole: [40.6, 83.5], spin: .02, air: [1, .85, .6, .35, .02], gain: 1.02, soft: 1, ring: 1 },
  uranus: { map: 0, pole: [257.3, -15.2], spin: -.014, air: [.55, .95, 1.05, .8, .03], gain: 1, soft: 1, ring: 2, kind: 3 },
  neptune: { map: 'neptune', pole: [299.4, 43.5], spin: .016, air: [.3, .52, 1.2, 1, .035], gain: 1.0, soft: 1 },
  pluto: { map: 'pluto', nor: 'pluto-n', bump: 1.6, pole: [133, -6.2], spin: -.006, air: [.42, .62, 1, .7, .03], gain: 1.1 },
  moon: { map: 'moon', nor: 'moon-n', bump: 1.6, pole: [270, 66.5], spin: .003, air: [0, 0, 0, 0, .01], gain: 1.1 },
  io: { kind: 10 }, europa: { kind: 11 }, ganymede: { kind: 12 }, callisto: { kind: 13 }, titan: { kind: 14, air: [1.1, .62, .2, .8, .05] }, triton: { kind: 15 }, titania: { kind: 16 }, charon: { kind: 17 }
};
/* moons that share the close-ups: parent, distance and size in planet radii, speed, tint */
for (const k in LOOK) if (LOOK[k].kind > 9) LOOK[k] = { pole: [270, 66.5], spin: .003, air: [0, 0, 0, 0, .01], gain: 1, soft: k == 'titan' ? 1 : 0, ...LOOK[k] };
const MOONS = [['earth', 2.7, .272, .1, 'moon'], ['jupiter', 1.75, .045, .5, 'io'], ['jupiter', 2.25, .038, .36, 'europa'], ['jupiter', 3, .062, .24, 'ganymede'], ['jupiter', 4.1, .058, .16, 'callisto'], ['saturn', 3.2, .075, .2, 'titan'], ['neptune', 2.7, .09, -.2, 'triton'], ['uranus', 2.7, .055, .2, 'titania'], ['pluto', 2.9, .5, .12, 'charon']];

const pSky = GLOK && lazy(FULL, NOISE + DUST + `in vec2 uv;uniform sampler2D sky;uniform vec2 res,c;uniform float f,amt;uniform mat3 inv,gal;out vec4 o;void main(){vec2 p=vec2(uv.x,1.-uv.y)*res-c;vec3 d=gal*(inv*normalize(vec3(p.x/f,-p.y/f,1.)));vec2 q=vec2(atan(d.y,d.x)/6.2831853+.5,.5-asin(clamp(d.z,-1.,1.))/3.14159265);vec2 gx=dFdx(q),gy=dFdy(q);gx.x-=round(gx.x);gy.x-=round(gy.x);vec3 s=textureGrad(sky,q,gx,gy).rgb;s=pow(s,vec3(2.1));o=vec4((s*1.5+dust(d,dot(s,vec3(.45)))*1.3)*amt+vec3(.0012,.0016,.0034),1);}`);
const pStars = GLOK && lazy(`layout(location=0)in vec2 rd;layout(location=1)in vec2 mc;uniform mat3 view;uniform vec2 res,c;uniform float f,dpr,time,amt,ob;out vec3 col;out float sz;
void main(){float ra=rd.x*6.2831853,de=(rd.y-.5)*3.14159265;vec3 e=vec3(cos(de)*cos(ra),cos(de)*sin(ra),sin(de));e=vec3(e.x,e.y*cos(ob)+e.z*sin(ob),e.z*cos(ob)-e.y*sin(ob));vec3 v=view*e;if(v.z<.02){gl_Position=vec4(2);gl_PointSize=0.;return;}
vec2 s=c+vec2(v.x,-v.y)*f/v.z;gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0,1);float m=mc.x*255./28.-1.5,bv=mc.y*255./100.-.4;float flux=pow(10.,-.4*(m-3.));float b=pow(flux,.62);
sz=clamp(1.5+b*1.5,1.6,7.);gl_PointSize=sz*dpr;float tw=1.-.25*step(m,4.)*(.5+.5*sin(time*(2.+fract(ra*91.)*3.)+ra*77.));
vec3 hot=vec3(.66,.78,1.25),mid=vec3(1.,.97,.92),cool=vec3(1.25,.82,.5);col=(bv<.5?mix(hot,mid,clamp((bv+.2)/.7,0.,1.)):mix(mid,cool,clamp((bv-.5)/1.2,0.,1.)))*(.25+b*1.35)*tw*amt;}`, 'in vec3 col;in float sz;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;o=vec4(col*(exp(-r*4.5)-.011),0);}');
const pOrbit = GLOK && lazy(`uniform vec2 res,c;uniform float f,r,a0,w,cp,sp,cy,sy,dist;uniform vec2 at;out float s;out float e;out float dz;
vec3 V(float t){float a=a0-t*6.2831853;vec2 q=vec2(cos(a),sin(a))*r-at;float ww=q.x*sy+q.y*cy;return vec3(q.x*cy-q.y*sy,ww*sp,dist+ww*cp);}
void main(){int i=gl_VertexID/2;float t=float(i)/255.;s=t;e=gl_VertexID%2==0?-1.:1.;vec3 v=V(t),n=V(t+.002);dz=v.z;float z=max(v.z,1.),z2=max(n.z,1.);vec2 p=vec2(v.x,-v.y)*f/z,q=vec2(n.x,-n.y)*f/z2;vec2 d=normalize(q-p+1e-5);p+=c+vec2(-d.y,d.x)*e*w;gl_Position=v.z<2.?vec4(2.,2.,0.,0.):vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`, 'in float s,e,dz;uniform vec3 col;uniform float amt,dash;out vec4 o;void main(){if(dz<6.)discard;float k=.16+.84*pow(1.-s,3.);if(dash>.5&&fract(s*90.)>.5)discard;o=vec4(col*k*amt*(1.-e*e),0);}');
const QUAD = `uniform vec2 res,c;uniform float f,span;uniform vec3 C;uniform float r;out vec2 px;void main(){vec2 q=vec2(gl_VertexID%2==0?-1.:1.,gl_VertexID<2?-1.:1.);vec2 m=c+vec2(C.x,-C.y)*f/C.z;px=m+q*r*span*f/max(C.z-r*1.02,r*.05);px=clamp(px,vec2(-4.),res+4.);gl_Position=vec4(px.x/res.x*2.-1.,1.-px.y/res.y*2.,0,1);}`;
const RAY = 'vec3 rd=normalize(vec3((px.x-c.x)/f,-(px.y-c.y)/f,1.));float b=dot(rd,C);vec3 q=rd*b-C;float d=length(q);float pix=b/f/dpr;';
const pBody = GLOK && lazy(QUAD, NOISE + `in vec2 px;uniform vec2 c;uniform float f,r,dpr,rot,bump,soft,gain,time,alpha;uniform float fill;uniform int kind,ring,hasMap;uniform vec3 C,S,tint;uniform vec4 air;uniform float airH;uniform mat3 B;uniform sampler2D map,nor,ext,rtex;out vec4 o;
vec4 ringAt(float rr,float w){if(ring==1){float u=(rr-1.236)/1.034;w=clamp(w/1.034,.0004,.12);if(u<-w||u>1.+w)return vec4(0);
  /* averaged over the pixel's own width, so the fine gaps blend instead of breaking into dots */
  vec4 s=vec4(0);float lod=max(0.,log2(w*2048./6.));for(int i=0;i<8;i++){float v=u+w*(float(i)-3.5)*.16;vec4 t=textureLod(rtex,vec2(clamp(v,0.,1.),.5),lod);s+=vec4(t.rgb*t.a,t.a)*step(0.,v)*step(v,1.);}return vec4(pow(s.rgb/max(s.a,1e-4)*vec3(1.16,1.0,.8),vec3(1.5)),s.a/8.);}
 float a=0.;a+=.75*smoothstep(.018,.0,abs(rr-2.0));a+=.28*smoothstep(.01,.0,abs(rr-1.86));a+=.22*smoothstep(.01,.0,abs(rr-1.79));a+=.18*smoothstep(.01,.0,abs(rr-1.7));a+=.16*smoothstep(.01,.0,abs(rr-1.64));return vec4(vec3(.7,.85,.9),a);}
vec2 sph(vec3 l){return vec2((atan(l.y,l.x)+rot)/6.2831853+.5,.5-asin(clamp(l.z,-1.,1.))/3.14159265);}
/* moons with no free map: painted from what the probes saw */
vec3 moonSkin(vec3 l){float a=fb3(l*2.3+float(kind)*7.,5),b=fb3(l*7.+a*2.+3.,5),c=fb3(l*22.+9.,3);
 if(kind==10){vec3 k=mix(vec3(.80,.62,.16),vec3(.88,.80,.50),smoothstep(.35,.62,a));k=mix(k,vec3(.62,.26,.07),smoothstep(.55,.70,b)*.75);k=mix(k,vec3(.42,.30,.14),smoothstep(.62,.95,abs(l.z))*.6);for(int i=0;i<16;i++){float q=float(i);vec3 v=normalize(vec3(sin(q*2.4)*1.2,cos(q*2.4)*1.2,sin(q*5.7)));float e=acos(clamp(dot(l,v),-1.,1.));float r=.035+.05*h1(vec2(q,3.));k=mix(k,vec3(.70,.30,.10),smoothstep(r*2.6,r*1.4,e)*.45);k=mix(k,vec3(.05,.035,.02),smoothstep(r,r*.6,e));}return k;}
 if(kind==11){vec3 k=mix(vec3(.80,.74,.64),vec3(.62,.46,.32),smoothstep(.48,.72,a)*.6);for(int i=0;i<11;i++){float q=float(i);vec3 v=normalize(vec3(sin(q*1.9),cos(q*3.1),sin(q*4.3+1.)));float e=abs(dot(l,v)-.35*sin(q*2.7)+(a-.5)*.16);k=mix(k,vec3(.42,.20,.11),smoothstep(.016,.003,e)*.65);}return k*(.92+.16*c);}
 if(kind==14)return vec3(.80,.48,.13)*(.95+.08*sin(l.z*3.));
 if(kind==15){vec3 k=mix(vec3(.62,.60,.60),vec3(.82,.70,.66),smoothstep(.1,-.25,l.z+(a-.5)*.5));k*=.72+.5*b;k=mix(k,vec3(.30,.26,.25),smoothstep(.60,.70,fb3(l*vec3(9.,9.,16.),4))*smoothstep(0.,-.3,l.z)*.6);return k;}
 float cr=0.;for(int o=0;o<2;o++){vec3 p=l*(o==0?5.:11.)+float(kind),i=floor(p),f=fract(p);for(int n=0;n<8;n++){vec3 g=vec3(n&1,(n>>1)&1,(n>>2)&1);float h=h3(i+g);vec3 v=g+(vec3(h,h3(i+g+9.),h3(i+g+17.))-.5)*.5-f;float r=.16+.22*h,e=length(v)/r;cr+=(smoothstep(.95,.6,e)*-.22+exp(-pow((e-1.)*5.,2.))*.5)*step(.45,h3(i+g+31.));}}
 vec3 base=kind==12?mix(vec3(.30,.26,.22),vec3(.62,.58,.52),smoothstep(.42,.58,a)):kind==13?vec3(.27,.23,.19):kind==17?mix(vec3(.46,.44,.43),vec3(.42,.22,.15),smoothstep(.72,.95,l.z)):vec3(.50,.48,.47);return max(base*(.7+.55*b+cr*(kind==13?1.6:.8)),.02);}
vec4 tx(sampler2D s,vec2 u,vec2 gx,vec2 gy){return textureGrad(s,u,gx,gy);}
void main(){${RAY}
 float hs=sqrt(max(r*r-d*d,0.));vec3 n=(q-rd*hs)/r;vec3 L=normalize(S-C);vec3 l=vec3(dot(n,B[0]),dot(n,B[1]),dot(n,B[2]));vec2 u=sph(l);vec2 gx=dFdx(u),gy=dFdy(u);gx.x-=round(gx.x);gy.x-=round(gy.x);if(d>r*.995){gx=vec2(0);gy=vec2(0);}
 float cov=clamp((r-d)/pix+.5,0.,1.);vec3 col=vec3(0);float nv=clamp(hs/r,0.,1.),mu=dot(n,L);
 if(cov>0.){vec3 N=n;vec3 alb=vec3(.6);
  if(kind==3){float lat=l.z;alb=mix(vec3(.20,.50,.58),vec3(.42,.72,.76),smoothstep(-.2,1.,lat));alb*=.97+.05*sin(lat*26.)*smoothstep(1.,.3,abs(lat))+.05*(fb3(vec3(l.xy*2.,l.z*14.),3)-.5);}
  else if(kind>9)alb=moonSkin(l);
  else if(hasMap==1){vec2 w=u;if(soft>.5&&ring!=1){float g=n2(vec2(u.x*40.,u.y*70.)+time*.05)-.5;w+=vec2(g*.0022,(n2(vec2(u.x*50.+9.,u.y*60.)-time*.05)-.5)*.0012);}alb=pow(tx(map,w,gx,gy).rgb,vec3(2.2));}
  alb*=tint;{float y=dot(alb,vec3(.3,.6,.1));alb=max(mix(vec3(y),alb,1.08),0.)*mix(.92,.70,smoothstep(.3,.9,y));}
  if(bump>0.){vec3 t=tx(nor,u,gx,gy).rgb*2.-1.;vec3 T=normalize(vec3(-l.y,l.x,1e-4)),Bt=cross(l,T);vec3 m=normalize(T*t.x*bump+Bt*t.y*bump+l*max(t.z,.2));N=normalize(B*m);}
  float m2=dot(N,L),lit=max(m2,0.)*smoothstep(-.06,.12,mu);if(soft>.5)lit=pow(max(mu,0.),.85)*mix(1.,pow(nv,.42),.85);else lit*=mix(.86,1.,pow(nv,.35));
  float ringSh=1.;if(ring>0){float k=dot(L,B[2]);float t=-dot(n,B[2])/(abs(k)<1e-3?1e-3:k);if(t>0.){float rr=length(n+L*t);ringSh=1.-ringAt(rr,.012).a*(ring==1?.8:.25);}}
  vec3 sun=vec3(1.5,1.43,1.34)*lit*ringSh;
  if(kind==1){vec3 e=tx(ext,u,gx,gy).rgb;vec2 cu=u+vec2(time*.0006,0);float cl=tx(ext,cu,gx,gy).r;vec2 so=vec2(-dot(L,B*normalize(vec3(-l.y,l.x,1e-4))),0.)*.0035;float sh=tx(ext,cu+so,gx,gy).r;cl=smoothstep(.04,.95,cl);
   vec3 hv=normalize(L-rd);float sp=pow(max(dot(n,hv),0.),150.)*.75+pow(max(dot(n,hv),0.),16.)*.13;col=alb*sun*(1.-.6*smoothstep(.1,.9,sh));col+=e.b*sp*vec3(1.5,1.35,1.15)*smoothstep(0.,.2,mu)*(1.-cl);col=mix(col,vec3(.93,.95,1.)*vec3(1.12,1.09,1.05)*pow(max(mu,0.),.9)*(.62+.55*cl),cl*.94);
   float nt=smoothstep(.08,-.16,mu);col+=nt*pow(e.g,1.4)*vec3(3.4,2.1,.95)*(1.-cl*.8);col+=vec3(1.1,.42,.14)*smoothstep(.2,.02,abs(mu-.05))*.10*(cl+.3);col+=vec3(.010,.014,.028)*(cl*.9+.35)*nt;}
  else if(kind==2){float w=fb3(vec3(l.xy*1.6+l.z*.7,l.z*4.)+vec3(time*.012,0,0),5);float v=smoothstep(.34,.7,w+.12*sin(l.z*9.+l.x*2.));col=alb*sun;col=mix(col,vec3(1.,.80,.50)*sun*.8,v*.62+.12);}
  else col=alb*sun+alb*(vec3(.010,.013,.022)+vec3(.13,.145,.18)*fill)*nv;
  col*=gain;float rim=pow(1.-nv,3.2);col+=air.rgb*air.w*rim*smoothstep(-.18,.55,mu)*1.05;
  col+=air.rgb*air.w*.05*max(mu,0.);
 }
 vec4 res=vec4(col*cov,cov);
 /* thin glowing air beyond the edge */
 if(air.w>0.){float hh=airH*r,x=(d-r)/hh;if(x>-.3){vec3 en=normalize(q);float g=smoothstep(-.28,.6,dot(en,L));float a=exp(-max(x,0.)*1.5)*(1.-cov)*g;res.rgb+=air.rgb*air.w*a*1.15;res.a=max(res.a,a*.25*min(air.w,1.));}}
 if(ring>0){float k=dot(rd,B[2]);float t=dot(C,B[2])/(abs(k)<1e-4?1e-4:k);vec3 p=rd*t-C;float rr=length(p)/r;float fw=fwidth(rr);vec4 g=ringAt(rr,fw*1.2);if(t>0.&&g.a>0.){float bL=dot(p,L);float sh=bL<0.?smoothstep(.965,1.02,length(p-L*bL)/r):1.;float fwd=pow(max(dot(rd,L),0.),6.);
   vec3 rc=g.rgb*vec3(1.6,1.5,1.36)*(.34+.66*pow(abs(dot(L,B[2])),.35))*(sh*.985+.015)*(1.+fwd*1.2);rc+=0.;float grain=ring==1?.93+.14*h1(vec2(floor(rr*900.),1.)):1.;rc*=grain;float a=g.a*(ring==1?.96:.5);bool front=t<b-hs||d>r;
   if(front)res=vec4(rc*a+res.rgb*(1.-a),a+res.a*(1.-a));else res=vec4(res.rgb+rc*a*(1.-res.a),res.a+a*(1.-res.a));}}
 o=res*alpha;}`);
const pSun = GLOK && lazy(QUAD, NOISE + `in vec2 px;uniform vec2 c;uniform float f,r,dpr,time,alpha,far;uniform vec3 C;uniform mat3 B;out vec4 o;void main(){${RAY}
 float hs=sqrt(max(r*r-d*d,0.)),nv=hs/r;vec3 n=(q-rd*hs)/r;float cov=clamp((r-d)/pix+.5,0.,1.);vec3 col=vec3(0);
 if(cov>0.){vec3 l=vec3(dot(n,B[0]),dot(n,B[1]),dot(n,B[2]));float a=time*.02;l.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*l.xy;vec3 w=vec3(fb3(l*3.+time*.03,3),fb3(l*3.+9.-time*.025,3),fb3(l*3.+20.,2))-.5;float big=fb3(l*4.+w*2.4,5),fine=fb3(l*26.+w*5.+time*.08,3),fil=1.-abs(2.*fb3(l*7.+w*4.+3.,4)-1.);
  float v=big*.62+fine*.38;col=mix(vec3(1.5,.24,.02),vec3(3.2,1.25,.22),smoothstep(.34,.56,v));col=mix(col,vec3(5.2,3.3,1.25),smoothstep(.52,.72,v));col+=vec3(3.4,1.7,.5)*pow(fil,14.)*.9;float act=smoothstep(.62,.72,fb3(l*2.4+4.,3))*smoothstep(.75,.2,abs(l.z));col+=vec3(5.,3.2,1.6)*act*pow(fil,5.);col*=1.-.9*smoothstep(.70,.76,fb3(l*6.+31.,3))*smoothstep(.6,.2,abs(l.z));
  col*=mix(.42,1.12,pow(nv,.55));col+=vec3(2.6,.7,.10)*pow(1.-nv,3.);col=mix(col,vec3(6.,4.6,2.6),far*.75);}
 float x=max(d/r-1.,0.);vec2 an=normalize(vec2(dot(q,vec3(1,0,0)),dot(q,vec3(0,1,0)))+1e-5);float st=fb2(an*3.2+vec2(time*.015,x*.5),4),fl=fb2(an*9.+vec2(x*2.2-time*.12,4.),4);
 float edge=exp(-x*13.)*(.55+1.5*smoothstep(.42,.75,fl))*1.5,cor=exp(-x*2.3)*(.10+.9*pow(st,2.6))*1.0+.035/(x*x*3.+.12)*exp(-x*.9);
 float k=(1.-cov)*smoothstep(5.,2.2,x+1.);vec3 co=vec3(3.4,1.05,.18)*edge+vec3(1.7,.95,.42)*cor;o=vec4(col*cov+co*k,cov)*alpha;}`);
const pBelt = GLOK && lazy(`uniform vec2 res,c;uniform float f,cp,sp,cy,sy,dist,time,dpr,r0,r1;uniform vec2 at;out float b;float q(float n){return fract(sin(n)*43758.5453);}void main(){float i=float(gl_VertexID),a=q(i*1.7)*6.2831853+time*.012*(.7+q(i*3.1)*.6),rr=mix(r0,r1,.5+(q(i*5.3)+q(i*7.9)-1.)*.5),y=(q(i*2.3)+q(i*4.7)-1.)*5.*(r1-r0)/34.;vec2 p=vec2(cos(a),sin(a))*rr-at;float w=p.x*sy+p.y*cy;vec3 v=vec3(p.x*cy-p.y*sy,y*cp+w*sp,dist+w*cp-y*sp);vec2 s=c+vec2(v.x,-v.y)*f/max(v.z,1.);gl_Position=v.z<12.?vec4(2.):vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0,1);float k=q(i*9.1);gl_PointSize=clamp((.35+k*k*.9)*f/v.z*.75,1.,5.)*dpr;b=(.10+.5*k*k)*clamp(v.z/60.,0.,1.);}`, 'in float b;uniform float amt;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;o=vec4(vec3(1.,.84,.66)*b*amt*(1.-r),0);}');

let starBuf, starN = 0;
function starData() { const b = atob(STARS), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++)u[i] = b.charCodeAt(i); starN = u.length / 6; starBuf = gl.createVertexArray(); gl.bindVertexArray(starBuf); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, u, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, true, 6, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_BYTE, true, 6, 4); gl.bindVertexArray(null) }
/* galactic frame from equatorial (J2000), applied to ecliptic directions */
const GAL = [[-.05487556, -.87343709, -.48383502], [.49410943, -.44482963, .74698224], [-.86766615, -.19807637, .45598378]].map(r => [r[0], r[1] * cos(OB) + r[2] * sin(OB), r[2] * cos(OB) - r[1] * sin(OB)]);
const colMat = rows => [0, 1, 2].flatMap(c => rows.map(r => r[c])), transpose = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const base = () => ({ res: [W, H], c: [W / 2 + cam.ox, H / 2 + cam.oy], f: F, dpr: GW / W, time: T });
function backdrop(amt = 1, starAmt = 1) {
  const v = viewMat(), b = base(); gl.disable(gl.BLEND); pSky().set({ ...b, sky: image('sky'), amt: .42 * amt, inv: transpose(v), gal: colMat(GAL) }); tri();
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); if (!starBuf) starData(); gl.bindVertexArray(starBuf); pStars().set({ ...b, view: v, ob: OB, amt: starAmt * 1.7 }); gl.drawArrays(gl.POINTS, 0, starN); gl.bindVertexArray(null);
}
/* the globe's own axes, seen by the camera */
function axes(L) { const n = eq2ec(L.pole[0] * PI / 180, L.pole[1] * PI / 180), e1 = unit(cross([0, 0, 1], n).some(v => abs(v) > 1e-6) ? cross([0, 0, 1], n) : [1, 0, 0]), e2 = cross(n, e1); return [...toView(...e1), ...toView(...e2), ...toView(...n)] }
function drawBody(L, C, r, S, o = {}) {
  const map = L.map && image(L.map), nor = L.nor && image(L.nor); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  pBody().set({ fill: focus && focus != 'galaxy' ? 0 : 1, ...base(), ...o.base, C, r, S, span: L.ring && !o.noRing ? 2.4 : 1.35, B: o.B || axes(L), rot: (o.turn ?? T * L.spin) * TAU, bump: nor ? L.bump : 0, soft: L.soft || 0, gain: L.gain, alpha: o.alpha ?? 1, kind: L.kind || 0, ring: L.ring && !o.noRing ? L.ring : 0, hasMap: map ? 1 : 0, tint: o.tint || [1, 1, 1], air: L.air.slice(0, 4), airH: L.air[4], map, nor, ext: L.ext && image(L.ext), rtex: L.ring == 1 ? image('rings') : null });
  quad();
}
const ring3 = (B, t, d) => [0, 1, 2].map(i => (B[i] * cos(t) + B[3 + i] * sin(t)) * d);
let shown3 = [];
function drawSystem(focus, labels, alpha, near = 0) {
  hits = []; const real = ss(0, 1, trueK), list = stops().map(p => { const q = place(p), s = project(q.X, 0, q.Z), wr = mix(p.r * mix(W < 761 ? 1.7 : 1.3, 1, near), .02, real); return { p, q, s, wr, R: max(1.6, wr * s.k) } });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const b = base(), cp = cos(cam.pitch), sp = sin(cam.pitch), cy = cos(cam.yaw), sy = sin(cam.yaw), geo = { ...b, cp, sp, cy, sy, dist: cam.dist, at: [cam.X, cam.Z] };
  const lineAmt = alpha * (cam.dist < 160 ? clamp((cam.dist - 34) / 126) : 1);
  if (lineAmt > .01) { const m = mix, r0 = m(160, 2.15 * 13.3, trueK), r1 = m(182, 3.25 * 13.3, trueK); pBelt().set({ ...geo, r0, r1, amt: alpha * (1 - near * .85) }); gl.drawArrays(gl.POINTS, 0, W < 761 ? 1600 : 3200);
    for (const { p, q } of list) { const c = hexc(p.col); pOrbit().set({ ...geo, r: q.r, a0: q.a, w: 1.15, col: c.map(v => .10 + v * .5), amt: lineAmt * (1 - near * .72), dash: p.dwarf ? 1 : 0 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 512) } }
  const sun = project(0, 0, 0), sr = mix(30, .062, real), all = [...list, { sun: 1, s: sun, wr: sr, R: max(1.4, sr * sun.k) }].sort((a, b) => b.s.dep - a.s.dep);
  for (const o of all) {
    const { p, s } = o; if (s.dep < 3) continue; const al = alpha * (near && o.p?.id != focus && !(o.sun && focus == 'sun') ? 1 - near * ss(6, 24, o.R) * (o.sun ? .0 : 1) : 1) * (near && o.p?.id != focus && !(o.sun && focus == 'sun') ? mix(1, ss(cam.dist * .75, cam.dist * 1.0, s.dep), near) : 1); if (al < .01) continue; const r = max(o.wr, (o.sun ? 1.4 : 1.1) / s.k);
    if (o.sun) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pSun().set({ ...b, C: s.v, r, span: 5, alpha: al, far: 1 - ss(20, 90, o.R), B: axes({ pole: [286, 63.9] }) }); quad(); hits.push({ id: 'sun', x: s.x, y: s.y, r: max(24, o.R) }); continue }
    if (s.x < -o.R * 4 || s.x > W + o.R * 4 || s.y < -o.R * 4 || s.y > H + o.R * 4) continue; const L = LOOK[p.id], B = axes(L), ms = near > .02 && p.id == focus ? MOONS.filter(m => m[0] == p.id).map(m => { const v = ring3(B, T * m[3] * .5 + m[1] * 9 + 2.2, m[1] * r).map((q, i) => q + s.v[i]); return { m, v } }) : [];
    const moon = ({ m, v }) => { if (v[2] > 4) drawBody(LOOK[m[4]], v, m[2] * r, sun.v, { alpha: al * ss(.02, .8, near) }) };
    ms.filter(q => q.v[2] > s.dep).forEach(moon); drawBody(L, s.v, r, sun.v, { B, alpha: al }); ms.filter(q => q.v[2] <= s.dep).forEach(moon); hits.push({ id: p.id, x: s.x, y: s.y, r: max(24, o.R * 1.1) });
  }
  shown3 = labels > .02 ? { list, sun, sr: all.find(o => o.sun).R * 1.25, a: alpha * labels, focus } : null;
}
const hexc = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
/* names, biggest planets first; one that would land on another is left to the stops below */
function names() {
  if (!shown3) return; const { list, sun, sr, a, focus } = shown3, c = main, boxes = [[sun.x - sr, sun.y - sr, sun.x + sr, sun.y + sr]]; c.font = '500 14px Figtree,system-ui,sans-serif'; c.textAlign = 'center';
  for (const { p, s, R } of list.filter(o => o.p.id != focus).sort((a, b) => b.p.r * (trueK > .5 ? b.p.au : 1) - a.p.r * (trueK > .5 ? a.p.au : 1))) { c.globalAlpha = a * .92; const ty = s.y + max(R * (p.id == 'saturn' ? 1.5 : 1.12), 3) + 18, hw = c.measureText(p.name).width / 2 + 4, bx = [s.x - hw, ty - 13, s.x + hw, ty + 4]; if (bx[0] < 2 || bx[2] > W - 2 || boxes.some(q => q[0] < bx[2] && q[2] > bx[0] && q[1] < bx[3] && q[3] > bx[1])) continue; boxes.push(bx); c.shadowColor = '#000'; c.shadowBlur = 6; c.fillStyle = '#f4efe6'; c.fillText(p.name, s.x, ty); c.shadowBlur = 0 }
  c.globalAlpha = 1;
}

/* ---------- the galaxy: a real 3D disc built from thin sheets, with stars scattered through it ---------- */
const gcam = { yaw: .5, pitch: .62 };
const GV = `uniform vec2 res,c;uniform float f,dist,R;uniform mat3 view;vec4 put(vec3 p){vec3 v=view*p*R;v.z+=dist;vec2 s=c*v.z+vec2(v.x,-v.y)*f;return vec4(s.x/res.x*2.-v.z,v.z-s.y/res.y*2.,0,v.z);}`;
const pGal = GLOK && lazy(GV + 'uniform float z;out vec2 u;void main(){vec2 q=vec2(gl_VertexID%2==0?-1.:1.,gl_VertexID<2?-1.:1.);u=q*.5+.5;gl_Position=put(vec3(q,z));}', 'in vec2 u;uniform sampler2D map;uniform float amt,z,thick;out vec4 o;void main(){vec3 s=pow(texture(map,u,-.4).rgb,vec3(1.9));vec3 b=pow(textureLod(map,u,4.5).rgb,vec3(1.9));float r=length(u*2.-1.);float l=dot(b,vec3(.33));float h=.010+.13*exp(-r*7.5)+.018*l;float k=exp(-(z*z)/(h*h));vec3 c=mix(s,b,clamp(abs(z)/.03,0.,.85))*k;c*=mix(.5,1.,smoothstep(.0,.5,r));c/=1.+.55*max(c.r,max(c.g,c.b));float dust=k*smoothstep(.0,.30,max(b.r-s.r*1.2,0.))*exp(-abs(z)*90.);o=vec4(c*amt*thick,dust*.55*amt);}');
const pGst = GLOK && lazy(GV + 'layout(location=0)in vec3 p;layout(location=1)in vec4 k;uniform float dpr,amt,time;out vec3 col;void main(){gl_Position=put(p);float w=k.a*3.1+.5;gl_PointSize=clamp(w*(R*f/dist)/520.,1.,7.)*dpr;col=k.rgb*(.25+k.a*k.a*2.6)*amt*(.85+.15*sin(time*2.+p.x*900.));}', 'in vec3 col;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;o=vec4(col*(exp(-r*4.)-.018),0);}');
let galBuf, galN = 0;
function galStars() {
  const im = IMG.galaxy?.ok && IMG.galaxy.im; if (!im) return; const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const k = c.getContext('2d'); k.drawImage(im, 0, 0, n, n); const d = k.getImageData(0, 0, n, n).data, cnt = W < 761 ? 16000 : 34000, out = new Float32Array(cnt * 7); let i = 0, s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  while (i < cnt) { const u = rnd(), v = rnd(), q = (floor(v * n) * n + floor(u * n)) * 4, l = (d[q] + d[q + 1] + d[q + 2]) / 765; if (rnd() > l * 1.2 + .015) continue; const a = u * 2 - 1, b = v * 2 - 1, r = hypot(a, b); if (r > 1) continue; const g = (rnd() + rnd() + rnd() - 1.5) * .9, t = d[q] / 255, bl = d[q + 2] / 255, m = max(t, bl, .05); out.set([a, b, g * (.028 + .11 * exp(-r * 7)), .25 + .75 * t / m, .3 + .62 * d[q + 1] / 255 / m, .25 + .85 * bl / m, Math.pow(rnd(), 7)], i++ * 7) }
  galN = cnt; galBuf = gl.createVertexArray(); gl.bindVertexArray(galBuf); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.bindVertexArray(null);
}
function galProject(x, y, z) { const v = galView.v, R = galView.R, q = [0, 1, 2].map(i => (v[i] * x + v[3 + i] * y + v[6 + i] * z) * R), k = galView.f / (q[2] + galView.dist); return [galView.c[0] + q[0] * k, galView.c[1] - q[1] * k] }
let galView = null;
function drawGalaxy(gz, focus) {
  const e = gz * gz * (3 - 2 * gz), fit = min(W * .47, H * (portrait() ? .3 : .62), 760), zoomed = exp((1 - e) * 5.2), cy = cos(gcam.yaw), sy = sin(gcam.yaw), cp = cos(gcam.pitch), sp = sin(gcam.pitch), v = [cy, sy * sp, sy * cp, -sy, cy * sp, cy * cp, 0, cp, -sp], f = max(W, H) * 1.1, R = 1, dist = f / (fit * zoomed) * 1.0 + .0;
  /* on the way out, start at home and drift to the middle */
  const hx = LANDMARKS[0].x, hy = LANDMARKS[0].y, hv = [0, 1, 2].map(i => v[i] * hx + v[3 + i] * hy), pull = 1 - ss(.45, 1, e), c = [W / 2 + cam.ox * e, H / 2 + cam.oy * e]; galView = { v, R, f, dist, c };
  const pv = [c[0] - hv[0] * f / dist * pull, c[1] + hv[1] * f / dist * pull]; galView.c = pv; const geo = { res: [W, H], c: pv, f, dist, R, view: v, dpr: GW / W, time: T }, amt = ss(.04, .5, gz), map = image('galaxy'); if (!map) return;
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const n = W < 761 ? 11 : 17, order = sp > 0 ? 1 : -1; for (let i = 0; i < n; i++) { const t = (i / (n - 1) * 2 - 1) * order, z = t * abs(t) * .13; pGal().set({ ...geo, z, map, amt, thick: (i == (n - 1) / 2 ? .95 : .13 + .13 * abs(t)) }); quad() }
  if (!galBuf) galStars(); if (galBuf) { gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(galBuf); pGst().set({ ...geo, amt }); gl.drawArrays(gl.POINTS, 0, galN); gl.bindVertexArray(null) }
}
function galaxyNames(gz, focus) {
  marks = []; if (gz < .85 || !galView) return; const c = main; c.globalAlpha = ss(.85, 1, gz); c.font = '500 14px Figtree,system-ui,sans-serif';
  LANDMARKS.forEach((m, i) => {
    const far = m.id == 'andromeda', on = focus == m.id, [px, py] = far ? [min(W * (W > 760 ? .5 : .86) + (W > 760 ? min(W * .1, 150) : 0), W - 60), portrait() ? 128 : H < 600 ? 70 : 118] : galProject(m.x, m.y, 0), len = [58, H < 600 ? 34 : 74, 112, 96, 96, 0][i], ly = far ? py + 30 : py - m.up * len, col = on ? '#ffc46b' : '#f4efe6'; c.shadowColor = '#000'; c.shadowBlur = 5; c.lineJoin = 'round';
    if (!far) { c.strokeStyle = col; c.lineWidth = 1; c.globalAlpha = ss(.85, 1, gz) * (on ? 1 : .7); c.beginPath(); c.moveTo(px, py - m.up * 7); c.lineTo(px, ly + m.up * 6); c.stroke(); c.beginPath(); c.arc(px, py, 6, 0, TAU); c.stroke(); if (on) { c.fillStyle = col; c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill() } }
    c.fillStyle = col; c.textAlign = far || m.id == 'crab' || m.x >= -.3 ? 'center' : 'left'; const tx = c.textAlign == 'left' ? px - 4 : px, ty = ly + (far ? 0 : m.up > 0 ? -4 : 16); c.globalAlpha = ss(.85, 1, gz); c.strokeStyle = 'rgba(5,6,10,.85)'; c.lineWidth = 4; c.strokeText(m.name, tx, ty); c.fillText(m.name, tx, ty); marks.push({ id: m.id, x: tx + (c.textAlign == 'left' ? 45 : 0), y: ty - 4, r: 30 }, { id: m.id, x: px, y: py, r: 14 }); c.shadowBlur = 0;
  }); c.globalAlpha = 1;
}
