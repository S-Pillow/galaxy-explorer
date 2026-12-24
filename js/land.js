/* The landings: a real heightfield (or a deck of cloud) marched per pixel, lit by one Sun, with the rider lit to match.
   1 unit = 1 metre here; the rider's own drawing stays in centimetres. */
const DZ = 9, V3 = (a, b, c) => [a, b, c];
/* sky: top, horizon, glow round the Sun. sun: right, up, away. light, amb: colours. fog: thickness per metre. */
const SCENES = {
  mercury: { ride: 'bike', gear: 'sunhat', root: 220, kind: 1, top: V3(.0006, .0006, .001), hor: V3(.002, .0018, .002), glow: V3(.05, .04, .03), sun: V3(-.21, .25, .84), size: .038, light: V3(4.6, 4.1, 3.5), amb: V3(.05, .045, .05), fog: .00004, c1: V3(.34, .29, .25), c2: V3(.17, .145, .13), c3: V3(.5, .44, .38), stars: 1, big: 95, med: 5.5, scrim: .3 },
  venus: { ride: 'bike', gear: 'diver', root: 165, kind: 2, top: V3(.62, .27, .055), hor: V3(1.35, .64, .15), glow: V3(1.5, .8, .28), sun: V3(.45, .42, .8), size: .3, haze: 1, light: V3(1.9, 1.05, .42), amb: V3(.75, .36, .11), fog: .0042, c1: V3(.24, .135, .075), c2: V3(.10, .06, .045), c3: V3(.42, .24, .12), big: 150, med: 3.2, lava: 1, scrim: .62 },
  earth: { ride: 'bike', gear: 'bikehelmet', root: 262, kind: 3, top: V3(.045, .15, .42), hor: V3(.62, .62, .62), glow: V3(1.7, 1.05, .5), sun: V3(-.62, .26, .74), size: .02, light: V3(3.1, 2.45, 1.7), amb: V3(.24, .34, .5), fog: .00042, c1: V3(.13, .19, .045), c2: V3(.06, .10, .03), c3: V3(.30, .27, .21), clouds: 1, water: 1, big: 210, med: 4, snow: 1, scrim: .5, moons: [['moon', .30, .34, .02, [1, 1, 1], .5]] },
  mars: { ride: 'bike', gear: 'cowboy', fat: 1, root: 185, kind: 4, top: V3(.115, .075, .06), hor: V3(.42, .235, .15), glow: V3(.32, .62, 1.05), sun: V3(-.24, .27, .86), size: .0135, light: V3(2.1, 1.65, 1.35), amb: V3(.22, .145, .125), fog: .0009, c1: V3(.46, .19, .085), c2: V3(.22, .085, .05), c3: V3(.62, .33, .17), big: 170, med: 3.4, dust: V3(.9, .5, .3), scrim: .4 },
  jupiter: { ride: 'rocket', gear: 'aviator', scarf: ['#ffd23c', '#d99a10'], root: 98, kind: 5, cloud: 1, top: V3(.035, .055, .10), hor: V3(.52, .27, .14), glow: V3(1.7, 1.05, .55), sun: V3(-.62, .20, .76), size: .009, light: V3(2.9, 2.1, 1.35), amb: V3(.22, .17, .17), fog: 0.00072, c1: V3(.86, .62, .42), c2: V3(.40, .15, .06), c3: V3(.95, .88, .78), stars: .35, big: 60, med: 9, bolt: 1, scrim: .62, moons: [['io', .47, .40, .032, [1, 1, 1], .85], ['europa', .23, .52, .018, [1, 1, 1], .8]] },
  saturn: { ride: 'yacht', gear: 'captain', root: 147, kind: 6, cloud: 1, top: V3(.05, .05, .085), hor: V3(.60, .37, .16), glow: V3(1.7, 1.15, .6), sun: V3(-.60, .17, .78), size: .006, light: V3(2.7, 2.1, 1.35), amb: V3(.26, .21, .17), fog: 0.00078, c1: V3(.90, .66, .34), c2: V3(.50, .27, .10), c3: V3(.95, .85, .62), stars: .4, rings: 1, big: 34, med: 6, scrim: .6, moons: [['titan', .12, .36, .022, [1, 1, 1], .8]] },
  uranus: { ride: 'ufo', gear: 'bobble', root: 131, kind: 7, cloud: 1, top: V3(.03, .13, .19), hor: V3(.12, .40, .47), glow: V3(.8, 1.05, 1.05), sun: V3(.36, .44, .82), size: .004, light: V3(1.55, 1.75, 1.75), amb: V3(.18, .32, .37), fog: 0.00120, c1: V3(.34, .72, .78), c2: V3(.05, .27, .35), c3: V3(.7, .92, .95), stars: .3, rings: 2, big: 22, med: 5, fall: 1, scrim: .55, moons: [['titania', .46, .24, .02, [1, 1, 1], .7]] },
  neptune: { ride: 'sub', gear: 'rainhat', root: 110, kind: 8, cloud: 1, top: V3(.008, .025, .12), hor: V3(.04, .13, .50), glow: V3(.55, .75, 1.25), sun: V3(-.42, .38, .82), size: .003, light: V3(1.25, 1.5, 2.1), amb: V3(.07, .14, .36), fog: 0.00102, c1: V3(.13, .30, .85), c2: V3(.025, .07, .33), c3: V3(.75, .88, 1.1), stars: .5, big: 40, med: 9, streak: 1, scrim: .5, moons: [['triton', .42, .43, .03, [1, 1, 1], .8]] },
  pluto: { ride: 'bike', gear: 'earmuffs', sign: 1, scarf: ['#3b4fc4', '#26348a'], root: 87, kind: 9, top: V3(.001, .0015, .004), hor: V3(.035, .075, .15), glow: V3(.35, .5, .85), sun: V3(-.46, .23, .85), size: .0016, light: V3(1.5, 1.42, 1.35), amb: V3(.07, .085, .13), fog: .00022, c1: V3(.72, .62, .53), c2: V3(.40, .28, .21), c3: V3(.92, .88, .84), stars: 1, big: 120, med: 2.4, scrim: .3, moons: [['charon', .30, .42, .085, [1, 1, 1], 0]] }
};
for (const k in SCENES) SCENES[k].id = k;

/* height tile, built once per landing on the GPU: r large shapes, g middle shapes, b small grain, a cracks */
const pTile = GLOK && lazy(FULL, HEADN() + `in vec2 uv;uniform int kind;out vec4 o;
float ridged(vec2 p,float per,int n){float a=.5,s=0.,t=0.,w=1.;for(int i=0;i<n;i++){float v=1.-abs(np(p,per)*2.-1.);v*=v;s+=a*v*w;w=clamp(v*1.6,0.,1.);t+=a;a*=.5;p*=2.;per*=2.;p+=3.;}return s/t;}
float fb(vec2 p,float per,int n){float a=.5,s=0.,t=0.;for(int i=0;i<n;i++){s+=a*np(p,per);t+=a;a*=.5;p*=2.;per*=2.;p+=5.;}return s/t;}
float crater(vec2 u,float n,float seed){vec2 p=u*n,i=floor(p);float h=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y),w=mod(g,n)+seed;vec2 c=g+.5+(vec2(h1(w+.7),h1(w+9.1))-.5)*.7;float r=.12+.36*pow(h1(w+3.3),2.);float d=length(p-c)/r;float rim=exp(-pow((d-1.)*3.2,2.))*.42;float bowl=-(1.-smoothstep(0.,1.05,d))*.8*(1.-d*.2);h+=(d<2.6?rim+bowl:0.)*r*step(.35,h1(w+5.5));}return h;}
vec2 cell(vec2 u,float n){vec2 p=u*n,i=floor(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y),w=mod(g,n);float d=length(p-g-vec2(h1(w+.3),h1(w+4.7)));if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b-a);}
void main(){vec2 u=uv;vec2 wp=(vec2(fb(u*4.,4.,4),fb(u*4.+2.,4.,4))-.5);float big=ridged(u*4.+wp*.9,4.,8),soft=fb(u*4.+wp,4.,7),med=fb(u*8.,8.,7),gr=fb(u*32.,32.,5);vec2 ce=cell(u+wp*.06,18.);
 if(kind==1){big=soft*.7+big*.4+crater(u,5.,1.)*.75+crater(u,11.,7.)*.5;med=.45+crater(u,7.,3.)*1.15+crater(u,17.,5.)*.65+crater(u,41.,2.)*.3+(med-.5)*.35;}
 if(kind==2){med=mix(med,1.-ce.x*.7,.5);}
 if(kind==3){big=ridged(u*3.+wp*.8,3.,8);}
 if(kind==4){float m=soft;float te=floor(m*7.)/7.;te=mix(te,m,.25)+.12*smoothstep(.75,1.,fract(m*7.));big=mix(te,big,.25)*smoothstep(.38,.62,m)+soft*.15;float a=u.x*TAU*18.+fb(u*5.,5.,4)*13.;float du=pow(.5+.5*sin(a),1.6);med=med*.55+du*.34;}
 if(kind>=5&&kind<=8){vec2 q=u*vec2(3.,3.);float b=0.,a=.5,t=0.,per=3.;vec2 z=q+wp*.8;for(int i=0;i<7;i++){float v=np(z,per);v=1.-abs(v*2.-1.);b+=a*(i<1?np(z,per):1.-v);t+=a;a*=.52;z*=2.;per*=2.;z+=1.;}big=b/t;med=1.-ridged(u*7.+wp*2.,7.,6);}
 if(kind==9){big=ridged(u*5.+wp*.5,5.,8);med=.5+(fb(u*8.,8.,6)-.5)*.5;}
 o=vec4(big,med,gr,ce.y);}`);
function HEADN() { return '#define TAU 6.2831853\n' + NOISE + 'float np(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}\n' }
const TILE = {};
function tile(kind) {
  if (TILE[kind]) return TILE[kind]; const o = target(1024, 1024, HDR, 1); into(o, 0); gl.disable(gl.BLEND); pTile().set({ kind }); tri(); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (ANI) gl.texParameterf(gl.TEXTURE_2D, ANI.TEXTURE_MAX_ANISOTROPY_EXT, 8); return TILE[kind] = o.t;
}
const SKYFN = `uniform vec3 top,hor,glow,sun;uniform float size,haze;
vec3 air(vec3 d){float e=max(d.y,0.);vec3 c=mix(hor,top,1.-exp(-e*mix(4.6,1.6,haze)));float m=max(dot(d,sun),0.);c+=glow*(pow(m,mix(10.,3.,haze))*.30+pow(m,90.)*.55)*mix(1.,.4,haze);c+=glow*.22*exp(-e*9.)*pow(m,3.);return c;}`;
const CAMU = 'uniform vec2 res,c;uniform float f,time,camx;';
const RD = 'vec2 p=vec2(uv.x,1.-uv.y)*res-c;vec3 rd=vec3(p.x/f,-p.y/f,1.);vec3 d=normalize(rd);';
const pAir = GLOK && lazy(FULL, NOISE + DUST + SKYFN + CAMU + `in vec2 uv;uniform sampler2D sky,rtex;uniform float stars,clouds,streak;uniform int rings;uniform vec3 light;out vec4 o;void main(){${RD}
 vec3 c=air(d);if(stars>0.){vec3 g=normalize(vec3(d.x*.8+d.y*.55,d.z,d.y*.8-d.x*.5));vec2 q=vec2(atan(g.y,g.x)/6.2831853+.25,.5-asin(clamp(g.z,-1.,1.))/3.14159);vec3 s=pow(texture(sky,q).rgb,vec3(2.1));s=s*.35+dust(g,dot(s,vec3(.4)))*1.2;c+=s*.6*stars*smoothstep(.02,.35,d.y);}
 float ang=acos(clamp(dot(d,sun),-1.,1.));float disc=smoothstep(size,size*.86,ang);c+=vec3(1.,.93,.82)*disc*mix(26.,0.,haze)*mix(vec3(1),light/max(light.r,light.b),.5);c+=glow*exp(-ang/size*.55)*.9*(1.-haze);
 if(clouds>0.&&d.y>.012){vec2 q=d.xz/(d.y+.045)*.55+vec2(camx*.0006+time*.004,0.);float w=fb2(q*vec2(1.,1.7)+fb2(q*1.3,3)*.9,6);float a=smoothstep(.47,.78,w)*smoothstep(.012,.11,d.y);float l=fb2(q*vec2(1.,1.7)+fb2(q*1.3,3)*.9+sun.xy*vec2(-.10,.10),4);vec3 cc=mix(vec3(.55,.56,.68),vec3(2.0,1.62,1.25),smoothstep(.12,-.10,l-w+.05));cc+=glow*pow(max(dot(d,sun),0.),14.)*.8;c=mix(c,cc,a*.88);}
 if(streak>0.&&d.y>.01){vec2 q=d.xz/(d.y+.09);float w=fb2(vec2(q.x*.35+time*.05+camx*.004,q.y*2.6+fb2(q*.6,3)*1.5),6);c+=vec3(.55,.75,1.15)*smoothstep(.54,.86,w)*.75*smoothstep(.02,.2,d.y);}
 if(rings==1){vec3 n=normalize(vec3(.34,.62,-.70));float t=1.02/max(dot(d,-n),1e-3);vec3 q=d*t+n*1.02;float r=length(q+vec3(.10,.0,.0));float u=(r-1.9)/(3.9-1.9);if(dot(d,-n)>0.&&u>0.&&u<1.){vec4 k=texture(rtex,vec2(u,.5));float sh=1.;float up=smoothstep(.02,.28,d.y);c+=pow(k.rgb,vec3(1.4))*vec3(1.5,1.25,.92)*k.a*1.0*up*(.55+.6*pow(max(dot(d,sun),0.),3.));}}
 if(rings==2){vec3 n=normalize(vec3(-.86,.12,-.5));float t=1./max(dot(d,-n),1e-3);vec3 q=d*t+n;float r=length(q);if(dot(d,-n)>0.){float w=fwidth(r);float a=0.;for(int i=0;i<6;i++){float R=1.5+float(i)*.055+(i==5?.10:0.);float h=i==5?.012:.0035;a+=smoothstep(h+w*1.2,h*.4,abs(r-R))*(i==5?.8:.35);}c+=vec3(.75,1.,1.05)*a*.55*smoothstep(.02,.25,d.y);}}
 o=vec4(c,1);}`);
const HFN = `uniform sampler2D tile;uniform float big,med,water;uniform int kind;
float road(float z){return smoothstep(1.6,8.,abs(z-9.));}
float H(vec2 p,float l){float w=road(p.y);float far=smoothstep(45.,520.,p.y);float b=far>0.?textureLod(tile,p/1500.+vec2(.31,.13),max(l-.55,0.)).r:0.;float m=textureLod(tile,p/90.+.4,l+3.5).g;float h=0.;
 if(kind==4)h=b*big*far*far*1.15;else h=pow(b,kind==3||kind==9?1.7:1.3)*big*far*1.35;
 float mm=(m-.5)*med*(.06+.94*w)*(1.+far*2.);h+=mm;if(water>.5){h-=smoothstep(26.,60.,p.y)*9.*smoothstep(700.,360.,p.y);}
 if(l<4.5){float g=textureLod(tile,p/9.,l+6.5).b;h+=(g-.5)*mix(.10,.42,w);}
 return h;}`;
const pLand = GLOK && lazy(FULL, NOISE + SKYFN + CAMU + HFN + `in vec2 uv;uniform float hc,fog,lava,snow,rx,shw;uniform vec3 light,amb,c1,c2,c3;uniform float pxg,bh;uniform vec4 bx;uniform vec2 bgot;out vec4 o;
float px1;float gap(vec3 ro,vec3 rd,float t){vec3 q=ro+rd*t;return q.y-H(q.xz,log2(max(t*px1*11.,1.)));}
vec3 shade(vec3 ro,vec3 rd,vec3 d,float t,float mxh){
 vec3 p3=ro+rd*t;float lv=log2(max(t*px1*11.,1.));float e=max(t*px1*1.6,.018);float h0=H(p3.xz,lv);vec3 n=normalize(vec3(h0-H(p3.xz+vec2(e,0),lv),e,h0-H(p3.xz+vec2(0,e),lv)));
 float isw=0.,wet=0.;if(water>.5){wet=smoothstep(.03+t*pxg*.35,-.03-t*pxg*.35,p3.y+3.);}if(wet>0.){isw=1.;t=(-3.-hc)/rd.y;p3=ro+rd*t;}
 vec4 T1=textureLod(tile,p3.xz/23.,max(lv+2.,0.)),T2=textureLod(tile,p3.xz/3.1,max(lv+4.8,0.)),T3=textureLod(tile,p3.xz/310.,max(lv-1.,0.));
 float path=smoothstep(1.5,.7,abs(p3.z-9.)+(T1.b-.5)*.9);
 float dn=T1.r*.45+T2.g*.3+T3.g*.35;vec3 alb=mix(c2,c1,smoothstep(.28,.72,dn));alb=mix(alb,c3,smoothstep(.62,.9,T3.r+T2.b*.25)*.55);float steep=smoothstep(.86,.55,n.y);alb=mix(alb,mix(c2,c3,.35)*(.8+.4*T2.b),steep*.8);
 if(kind==4)alb*=.9+.2*sin(p3.y*.42+T3.r*7.)*smoothstep(80.,300.,p3.z);
 if(kind==9){float ck=smoothstep(.10,.015,textureLod(tile,p3.xz/120.,max(lv-.5,0.)).a)*(1.-steep);alb=mix(alb,c2*.8,ck*.65);alb=mix(alb,vec3(.95,.93,.9),smoothstep(35.,80.,p3.y)*smoothstep(.5,.8,n.y));}
 if(snow>.5){float hh=p3.y+(T3.g-.5)*50.;alb=mix(alb,vec3(.86,.89,.95),smoothstep(105.,140.,hh)*smoothstep(.45,.72,n.y));vec2 fc=p3.xz*9.,fi=floor(fc);vec2 fo=vec2(h1(fi+3.),h1(fi+8.))*.5+.25;float fl=step(.93,h1(fi))*smoothstep(.2,.1,length(fc-fi-fo))*smoothstep(26.,7.,t)*(1.-path);alb=mix(alb,vec3(.85,.72,.25),fl*.6);}
 alb=mix(alb,mix(c1,c3,.55)*1.08,path*.75);
 float nd=(T2.b-.5)*smoothstep(60.,4.,t);n=normalize(n+vec3(nd,0.,textureLod(tile,p3.xz/2.3+.4,max(lv+5.2,0.)).b-.5)*vec3(.55)*smoothstep(40.,3.,t));
 float sh=1.;{float s=.25+t*.01;for(int i=0;i<11;i++){vec3 q=p3+sun*s;float k=q.y-H(q.xz,max(lv,2.));sh=min(sh,smoothstep(-.035,.05,k/s));s*=1.75;if(sh<.02||q.y>mxh)break;}}
 float rs=exp(-pow(abs(p3.z-9.-.15)/.42,2.)-pow(abs(p3.x-rx-.05)/1.05,2.))*shw;sh*=1.-rs*.75;
 float mu=max(dot(n,sun),0.);vec3 col=alb*(light*mu*sh+amb*(.55+.45*n.y)*(1.-rs*.55)+light*.05*max(-n.x*sun.x+.4,0.));
 float fz=pow(1.-max(dot(n,-d),0.),4.);col+=light*fz*.06*sh*alb;
 if(lava>.5){float ck=smoothstep(.055,.0,textureLod(tile,p3.xz/70.,max(lv,0.)).a)*smoothstep(.52,.62,T3.g+.12*T1.r)*(1.-path)*smoothstep(11.,16.,p3.z);col+=vec3(5.2,1.15,.10)*ck*(.7+.3*sin(time*.7+p3.x*.2));}
 if(isw>.5){vec3 dry=col;vec2 w=p3.xz*vec2(.35,.8);float k=1./(1.+t*.004);vec3 wn=normalize(vec3((fb2(w+time*.5,4)-.5)*.34*k,1.,(fb2(w+7.-time*.4,4)-.5)*.5*k));vec3 rf=reflect(d,wn);rf.y=abs(rf.y);float fr=.03+.97*pow(1.-max(dot(wn,-d),0.),4.5);col=mix(vec3(.008,.06,.10),air(rf)*vec3(.55,.68,.85),clamp(fr*.85,0.,1.));float gs=pow(max(dot(rf,sun),0.),260.)*14.+pow(max(dot(rf,sun),0.),40.)*.6;col+=light*gs;float shore=smoothstep(.75,.0,abs(h0+3.05)+ (fb2(p3.xz*.8+time*.2,3)-.5)*.9);col=mix(col,vec3(1.4,1.3,1.15),shore*.7);col=mix(dry,col,wet);}
 vec3 fd=normalize(vec3(d.x,max(d.y,.0)+.012,d.z));float fg=1.-exp(-t*fog-pow(t*fog*.55,2.));col=mix(col,air(fd),fg);
 float bp=exp(-pow(length(vec2(bx.x-p3.x,p3.z-11.))*1.1,2.))*bx.y*(1.-bgot.x);col+=vec3(1.5,.92,.34)*bp*alb*3.;
 return col;}
void main(){${RD}vec3 ro=vec3(camx,hc,0.);px1=1./f;float t=1.2,pt=t,ppt=t,far=2600.;bool hit=false;float mxh=big*1.5+6.;
 if(rd.y>0.&&rd.y*far+hc>mxh)far=max((mxh-hc)/rd.y,2.);
 /* k is how many pixels the ray clears the ground by; a dip in k is a ridge line, so it is tracked down exactly and used as soft coverage */
 float kp=99.,kpp=99.,mn=9.,mt=0.;for(int i=0;i<150;i++){float y=gap(ro,rd,t),k=y/(t*pxg);
  if(k>kp&&kp<=kpp&&kp<14.){float a=ppt,b=t;for(int j=0;j<7;j++){float m1=mix(a,b,.38),m2=mix(a,b,.62);if(gap(ro,rd,m1)/m1<gap(ro,rd,m2)/m2)b=m2;else a=m1;}float tm=(a+b)*.5,km=gap(ro,rd,tm)/(tm*pxg);if(km<0.){hit=true;pt=ppt;t=tm;break;}if(km<mn){mn=km;mt=tm;}}
  if(y<0.){hit=true;break;}kpp=kp;kp=k;ppt=pt;pt=t;t+=clamp(y*.55,.0035*t,.12*t+1.);if(t>far)break;}
 if(!hit&&(t<far||rd.y<0.)){hit=true;t=min(t,far);pt=t*.97;}
 float al=0.;vec3 col=vec3(0);
 if(hit){float a=pt,b=t;for(int i=0;i<8;i++){float m=(a+b)*.5;if(gap(ro,rd,m)<0.)b=m;else a=m;}t=b;al=1.;col=shade(ro,rd,d,t,mxh);}
 float e=clamp(1.-mn,0.,1.);if(e>0.&&(!hit||mt<t*.985)){col=mix(col,shade(ro,rd,d,mt,mxh),e);al=mix(al,1.,e);if(e>.5||!hit)t=mt;}
 for(int i=0;i<2;i++){float dx=(bx[i*2]-camx)/11.-rd.x;if(bx[i*2+1]>0.&&(al<1.||t>10.9)){float a2=abs(dx)*11.;float v=smoothstep(bh,0.,hc+rd.y*11.)*smoothstep(-.35-22.*pxg,-.35,hc+rd.y*11.);col+=mix(vec3(1.5,.92,.34),vec3(.35,.42,.5),bgot[i])*(exp(-a2*a2*420.)*1.3+exp(-a2*4.5)*.09)*v*bx[i*2+1];}}
 o=vec4(col,al);}`);
const pDeck = GLOK && lazy(FULL, NOISE + SKYFN + CAMU + `in vec2 uv;uniform sampler2D tile;uniform float hc,fog,big,med,bolt,bh;uniform vec3 light,amb,c1,c2,c3;uniform vec4 bx;uniform vec2 bgot;uniform int kind;out vec4 o;
float top_(vec2 p){float far=smoothstep(18.,420.,p.y);vec2 s=kind==5?vec2(1.):kind==8?vec2(.42,1.):vec2(.6,1.);float w=time*(kind==8?9.:3.);vec2 q=p*s+vec2(w,0.);float b=textureLod(tile,q/760.+.17,0.).r,m=textureLod(tile,q/(kind==8?120.:88.)+.3,1.).g,s2=textureLod(tile,q/19.,1.5).g;return -4.6+(b-.36)*big*far*1.7+(m-.5)*med*(.8+far*1.6)+(s2-.5)*(2.2+far*3.);}
void main(){${RD}vec3 ro=vec3(camx,hc,0.);ivec2 gp=ivec2(gl_FragCoord.xy)&3;int gm=gp.x^gp.y;float dith=(float(((gm&1)<<3)|((gp.y&1)<<2)|(gm&2)|((gp.y&2)>>1))+.5)/16.;float t=4.;vec3 acc=vec3(0);float tr=1.;float tm=0.,tw=0.;
 for(int i=0;i<54;i++){float dt=t*.126;vec3 q=ro+rd*(t+dt*dith);float hh=top_(q.xz);float k=(hh-q.y);float soft=1.1+q.z*.016;float de=smoothstep(0.,soft*1.6,k);
  if(de>.003){float al=1.-exp(-de*dt*mix(.9,.09,smoothstep(8.,300.,q.z))*1.3);float s=2.+q.z*.035;vec3 lq=q+sun*s;float oc=top_(lq.xz)-lq.y;float lit=exp(-max(oc,0.)/(s*.55));float deep=smoothstep(0.,soft*7.+4.,k);
   float tint=textureLod(tile,q.xz/vec2(900.,210.)+.6,1.).r;float belt=.5+.5*sin(q.z*.021+tint*9.+textureLod(tile,q.xz/170.,1.5).g*3.);vec3 al1=mix(c1,c2,clamp(smoothstep(.25,.8,belt)*.8+deep*.6,0.,1.));al1=mix(al1,c3,(1.-deep)*lit*(1.-belt)*.4);float fw=pow(max(dot(d,sun),0.),5.);vec3 c=al1*(light*lit*lit*(.30+.75*fw)+amb*(.75-.6*deep));
   if(bolt>0.){float z=h1(floor(q.xz/150.)+floor(time*1.7)*.37);float fl=step(.985,z)*step(.35,fract(sin(floor(time*17.))*91.));c+=vec3(2.2,2.4,3.4)*fl*deep*exp(-abs(fract(time*1.7)-.12)*9.)*2.;}
   float fg=1.-exp(-q.z*fog-pow(q.z*fog*.5,2.));c=mix(c,air(normalize(vec3(d.x,max(d.y,0.)+.01,d.z))),fg);acc+=c*al*tr;tm+=t*al*tr;tw+=al*tr;tr*=1.-al;if(tr<.01){tr=0.;break;}}
  t+=dt;if(t>2400.)break;}
 vec3 beam=vec3(0);for(int i=0;i<2;i++){float dx=abs((bx[i*2]-camx)/11.-rd.x)*11.;float y=hc+rd.y*11.;beam+=mix(vec3(1.5,.92,.34),vec3(.35,.42,.5),bgot[i])*(exp(-dx*dx*420.)*1.3+exp(-dx*4.5)*.09)*smoothstep(bh+.5,0.,abs(y-1.5))*bx[i*2+1];}
 o=vec4(acc+beam*mix(tr,1.,step(tm/max(tw,.01),0.)*.0+.55),1.-tr);}`);
/* the rider: the flat drawing puffed into relief from its own outline, then lit by this world's Sun and sky */
const pRider = GLOK && lazy('uniform vec4 box;uniform vec2 res,piv;uniform float rot;out vec2 u;void main(){vec2 q=vec2(gl_VertexID%2,gl_VertexID/2);u=q;vec2 p=box.xy+q*box.zw-piv;p=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*p+piv;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}', `in vec2 u;uniform sampler2D art;uniform vec3 light,amb,gnd,sun;uniform vec2 px;uniform float alpha,lod;out vec4 o;float A(vec2 p,float l){return textureLod(art,p,l).a;}
void main(){vec4 c=texture(art,u,-.5);if(c.a<.004)discard;vec3 al=pow(clamp(c.rgb/c.a,0.,1.),vec3(2.2));vec2 g=vec2(0);for(int i=0;i<4;i++){float l=lod+float(i)*.9;vec2 e=px*exp2(l)*.8;g+=vec2(A(u+vec2(e.x,0),l)-A(u-vec2(e.x,0),l),A(u+vec2(0,e.y),l)-A(u-vec2(0,e.y),l))*vec2(-1.,1.)*(1.1-float(i)*.12);}
 vec3 n=normalize(vec3(g*1.15,.62));vec3 L=normalize(vec3(sun.x*1.25,sun.y*.9+.32,.42));float mu=dot(n,L);float w=smoothstep(-.35,1.,mu);float rim=pow(1.-n.z,1.6)*smoothstep(-.1,.75,dot(normalize(n.xy+1e-4),normalize(vec2(sun.x,sun.y+.25))));
 vec3 hem=mix(gnd,amb,smoothstep(-.7,.7,n.y))*1.5;vec3 lk=light/max(max(light.r,light.g),light.b);vec3 key=mix(lk,vec3(1),.35)*1.25;vec3 col=al*(key*w*w*.95+hem+.06)+key*rim*(.22+al*1.5)*.9;col+=key*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),22.)*.10;o=vec4(col*c.a,c.a)*alpha;}`);
const pBits = GLOK && lazy(CAMU + `uniform float dpr,hc,wind,fall,spr;out float a;float q(float n){return fract(sin(n)*43758.5453);}void main(){float i=float(gl_VertexID);float z=mix(2.5,26.,q(i*1.3));float w=z*1.6+6.;float x=mod(q(i*2.7)*w*2.-camx-time*wind*(.6+q(i*3.3)),w*2.)-w;float y=fall>0.?mod(q(i*5.1)*12.-time*fall*(.6+q(i*7.7)*.7),12.)-3.:(q(i*5.1)*q(i*4.1))*4.5-.6+sin(time*1.3+i)*.12;y+=1.6-hc;vec2 s=c+vec2(x,-y)*f/z;gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0,1);gl_PointSize=clamp(f/z*(fall>0.?.055:.022)*(.5+q(i*9.)),1.,26.)*dpr;a=smoothstep(2.4,5.,z)*(fall>0.?.35+.9*pow(abs(sin(time*2.4*(.5+q(i*6.))+i)),12.):.5);}`, 'in float a;uniform vec3 col;uniform float fall;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float s=fall>0.?max(0.,1.-abs(p.x)*1.7-abs(p.y)*.95)*1.6:exp(-r*3.)-.05;o=vec4(col*a*max(s,0.),0);}');

/* draws one frame of a landing into the scene buffer. e: 0 to 1 arrival, rise: 0 to 1 take-off */
let landF = 0, groundT = null, groundB = null; const pBlit = GLOK && lazy(FULL, `in vec2 uv;uniform sampler2D a;uniform float crisp;out vec4 o;void main(){vec4 m=texture(a,uv);if(crisp<.5){o=m;return;}
 /* Catmull-Rom instead of plain stretching, held inside the local range so bright edges don't ring */
 vec2 s=vec2(textureSize(a,0)),p=uv*s,i=floor(p-.5)+.5,f=p-i,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,c=(i+w2/w)/s,l=(i-1.)/s,h=(i+2.)/s;
 vec4 A=texture(a,vec2(c.x,l.y)),B=texture(a,vec2(l.x,c.y)),C=texture(a,c),D=texture(a,vec2(h.x,c.y)),E=texture(a,vec2(c.x,h.y));
 float a0=w.x*w0.y,a1=w0.x*w.y,a2=w.x*w.y,a3=w3.x*w.y,a4=w.x*w3.y;o=clamp((A*a0+B*a1+C*a2+D*a3+E*a4)/(a0+a1+a2+a3+a4),min(min(min(A,B),min(D,E)),C),max(max(max(A,B),max(D,E)),C));}`);
/* clouds: average each 4x4 dither block. land: smooth the edges that are left (FXAA) */
const pClean = GLOK && lazy(FULL, `in vec2 uv;uniform sampler2D a;uniform float soft;out vec4 o;float L(vec4 c){return sqrt(min(dot(c.rgb,vec3(.3,.59,.11)),1.5))+c.a*.25;}
void main(){vec2 e=1./vec2(textureSize(a,0));if(soft>.5){o=(texture(a,uv+e*vec2(-1.5,-1.5))+texture(a,uv+e*vec2(.5,-1.5))+texture(a,uv+e*vec2(-1.5,.5))+texture(a,uv+e*.5))*.25;return;}
 vec4 m=texture(a,uv);float nw=L(texture(a,uv+e*vec2(-1,-1))),ne=L(texture(a,uv+e*vec2(1,-1))),sw=L(texture(a,uv+e*vec2(-1,1))),se=L(texture(a,uv+e)),lm=L(m),lo=min(lm,min(min(nw,ne),min(sw,se))),hi=max(lm,max(max(nw,ne),max(sw,se)));
 vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float k=max((nw+ne+sw+se)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+k),-8.,8.)*e;
 vec4 p=.5*(texture(a,uv-d/6.)+texture(a,uv+d/6.)),q=p*.5+.25*(texture(a,uv-d*.5)+texture(a,uv+d*.5));float l=L(q);o=l<lo||l>hi?p:q;}`);
function ground() { const q = sqrt(min(1, groundMax / (GW * GH))), w = max(8, Math.round(GW * q)), hh = max(8, Math.round(GH * q)); if (!groundT || groundT.w != w || groundT.h != hh) { for (const o of [groundT, groundB]) if (o) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f) } groundT = target(w, hh); groundB = target(w, hh) } return groundT }
function landscape(e, rise) {
  const s = sc, u = 1 - Math.pow(1 - e, 3), flat = s.cloud, ppm = S * 100, f = landF = ppm * DZ, lift = rise ? rise * rise * 60 : (1 - u) * 26, hopM = max(0, hop - 60) / 100 * .6, hc = 1.75 + lift + hopM, cx = OX, cy = OY - (1.75 + hopM) * ppm - (rise || 0) * H * .12 + (1 - u) * H * .2; x = xx;
  const camx = xx / 100, sun = unit(s.sun), b = { res: [W, H], c: [cx, cy], f, time: T % 4000, camx, dpr: GW / W, top: s.top, hor: s.hor, glow: s.glow, sun, size: s.size, haze: s.haze || 0, light: s.light, amb: s.amb };
  const tl = tile(s.kind); into(scene); gl.disable(gl.BLEND); pAir().set({ ...b, sky: image('sky'), stars: s.stars || 0, clouds: s.clouds || 0, streak: s.streak || 0, rings: s.rings || 0, rtex: s.rings == 1 ? image('rings') : null }); tri(); gl.enable(gl.BLEND);
  if (s.stars) { gl.blendFunc(gl.ONE, gl.ONE); if (!starBuf) starData(); gl.bindVertexArray(starBuf); pStars().set({ ...b, view: [.8, .55, 0, -.2, .3, 1, .55, -.78, .3], ob: OB, amt: s.stars * 1.1 }); gl.drawArrays(gl.POINTS, 0, starN); gl.bindVertexArray(null) }
  for (const [m, mx, my, r, tint, wash] of s.moons || []) { const px = mx * W + (portrait() ? .1 : .32) * W, C = [(min(px, W * .93) - cx) / f * 1000, (cy - my * H * (portrait() ? .82 : .62)) / f * 1000, 1000], lx = [sun[0] * 1e6, sun[1] * 1e6 + 2e5, -5e5]; drawBody(LOOK[m], C, r * min(W, H * 1.4) / f * 1000 * .9, lx, { base: { ...b }, tint: tint.map(v => v * (1 - wash * .35)), alpha: 1 - wash * .35, turn: .1, B: [1, 0, 0, 0, 0, 1, 0, 1, 0] }) }
  const bea = cur.facts.map((_, i) => [(FIRST + i * GAP) / 100 + .6, i]).filter(q => q[0] > camx - (cx / f) * 11 - 3 && q[0] < camx + (W - cx) / f * 11 + 3).slice(0, 2), bx = [0, 0, 0, 0], bg = [0, 0]; bea.forEach(([q, i], j) => { bx[j * 2] = q; bx[j * 2 + 1] = (1 + (flash.i == i ? flash.k * 1.4 : 0)) * (portrait() ? 1 : ss(.46, .57, (cx + (q - camx) * f / 11) / W)); bg[j] = nice(i) && !(flash.i == i && flash.k > .1) ? 1 : 0 });
  const off = rise ? 0 : -(1 - ss(.35, 1, e)) * (OX / S + 190), fly = s.ride != 'bike';
  gl.disable(gl.BLEND); into(ground(), 0); (flat ? pDeck : pLand)().set({ ...b, pxg: W / groundT.w / f, bh: portrait() ? 3.1 : 7.5, tile: tl, hc, fog: s.fog, big: s.big, med: s.med, kind: s.kind, water: s.water || 0, lava: s.lava || 0, snow: s.snow || 0, bolt: s.bolt || 0, c1: s.c1, c2: s.c2, c3: s.c3, bx, bgot: bg, rx: camx + off / 100, shw: 1 / (1 + max(0, hop) * .02) }); tri(); into(groundB, 0); pClean().set({ a: groundT.t, soft: flat ? 1 : 0 }); tri(); into(scene, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pBlit().set({ a: groundB.t, crisp: groundB.w < GW * .97 && !flat ? 1 : 0 }); tri();
  paintRider(s, off, cy + 1.75 * ppm + lift * ppm * .9); gl.blendFunc(gl.ONE, gl.ONE);
  if (s.fall || s.dust || flat) { pBits().set({ ...b, hc: 1.75, wind: s.fall ? 1.2 : flat ? 9 : 3.2, fall: s.fall ? 1.5 : 0, col: s.fall ? [1.3, 1.6, 1.7] : s.dust ? s.dust.map(v => v * .5) : s.light.map(v => v * .10) }); gl.drawArrays(gl.POINTS, 0, W < 761 ? 160 : 320) }
}
let riderTex = null;
function paintRider(s, off, gy) {
  const fly = s.ride != 'bike', th = x / (34 * 2.75), k = S * D, bob = fly ? sin(T * 2.3) * 1.2 : sin(th * 2) * .9, lift = hop + (fly ? 16 + sin(T * 1.7) * 6 : 0);
  g = rg; rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, rc.width, rc.height); rg.setTransform(k, 0, 0, k, -RB.l * k, -RB.t * k); RIDES[s.ride]({ th, bob, roll: fly ? 0 : sin(th) * .012, gear: s.gear, coat: COATS[s.id], scarf: s.scarf, fat: s.fat, sign: s.sign });
  if (!riderTex) { riderTex = tex(2, 2, 0); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) } gl.bindTexture(gl.TEXTURE_2D, riderTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rc); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  const tilt = clamp(-hv * .0005, -.12, .12) + (s.id == 'uranus' ? -.16 + sin(T * .9) * .07 - clamp(hop / 90) * .5 : fly ? sin(T * 1.1) * .03 : 0), z = fly && W < 600 ? .78 : 1, q = S * z, px = OX + (off + 2) * S, py = gy - lift * S - 60 * S;
  pRider().set({ res: [W, H], piv: [px, py], rot: tilt, box: [px + (RB.l - 2) * q, py + (RB.t + 60) * q, (RB.r - RB.l) * q, (RB.b - RB.t) * q], art: riderTex, px: [1 / rc.width, 1 / rc.height], lod: Math.log2(k * 1.3), light: s.light, amb: s.amb.map((v, i) => v + s.hor[i] * .22 + .03), gnd: s.c1.map((v, i) => v * s.light[i] * .13 + s.amb[i] * .3), sun: unit(s.sun), alpha: 1 }); quad();
}
