import { SAMPLES } from './profile.js';

/* ─────────────  Position d’un point de la feuille  ───────────── */
const PLACE = `
uniform sampler2D tPath, tDrape;
uniform vec2 uSize;
uniform vec4 uWave;   // souffle : amplitude, fréquence u, fréquence v, phase
uniform vec3 uPin;    // là où le papier est libre : le long de u, de v, partout
uniform float uPlane, uCut, uTable, uDrape, uFlap;
uniform vec4 uTiles[24];  // épreuves au mur : x, y, rotation, échelle
uniform vec2 uTile;
const float N = ${SAMPLES}.;
float hash(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
vec4 path(float s, int row){
  float x = clamp(s,0.,1.)*N; float i = min(floor(x), N-1.);
  return mix(texelFetch(tPath, ivec2(int(i),row),0), texelFetch(tPath, ivec2(int(i)+1,row),0), x-i);
}
vec3 drape(vec2 p){
  vec2 q = clamp(vec2(p.x,1.-p.y),0.,1.)*72.; vec2 i = min(floor(q),71.), f = q-i; ivec2 c = ivec2(i);
  vec3 a = mix(texelFetch(tDrape,c,0).xyz, texelFetch(tDrape,c+ivec2(1,0),0).xyz, f.x);
  vec3 b = mix(texelFetch(tDrape,c+ivec2(0,1),0).xyz, texelFetch(tDrape,c+ivec2(1,1),0).xyz, f.x);
  return mix(a,b,f.y);
}
vec3 plane(vec2 p){
  float x = p.x*2.-1., tail = p.y, ax = abs(x), s = sign(x)+step(x,0.)*step(0.,x);
  float w = tail*.60, keel = .22;
  vec3 q = ax < keel ? vec3(.012*s, 0., -(1.-ax/keel)*.24*tail) : vec3(s*(ax-keel)/(1.-keel)*w, 0., .16*(ax-keel)*tail);
  return vec3(q.x, .5-p.y, q.z)*uSize.y*1.05;
}
vec3 sheet(vec2 p){
  vec4 a = path(p.x,0), b = path(p.y,1);
  vec3 side = vec3(-a.w,0.,a.z);
  float w = uPin.x*p.x + uPin.y*p.y + uPin.z;
  float h = uWave.x*w*( sin(6.2832*(p.x*uWave.y+p.y*uWave.z)-uWave.w)*.62 + sin(6.2832*(p.x*uWave.y*1.7-p.y*uWave.z*1.3)+uWave.w*1.31+1.7)*.38 );
  vec3 P = vec3(a.x,0.,a.y)*uSize.x + side*b.y*uSize.y + vec3(0.,b.x*uSize.y,0.) + (side*b.z + vec3(0.,b.w,0.))*h;
  // les rabats latéraux passent sous les deux autres
  if (uFlap > 0.) { float lat = step(.5, mod(floor(p.x*4.)+1.,2.)); P.y += uFlap*lat*uSize.y*.009*(step(5./6.,p.y)*smoothstep(5./6.,.87,p.y) - step(p.y,1./6.)*smoothstep(1./6.,.13,p.y)); }
  if (uDrape > 0.) P = mix(P, drape(p)*uSize.y + vec3(0.,0.,h*(1.-p.y)*.5), uDrape);
  return uPlane > 0. ? mix(P, plane(p), uPlane) : P;
}
mat3 rot(vec3 a, float t){ float c=cos(t), s=sin(t), o=1.-c; return mat3(a.x*a.x*o+c, a.y*a.x*o+a.z*s, a.z*a.x*o-a.y*s, a.x*a.y*o-a.z*s, a.y*a.y*o+c, a.z*a.y*o+a.x*s, a.x*a.z*o+a.y*s, a.y*a.z*o-a.x*s, a.z*a.z*o+c); }
vec3 put(vec2 p, vec3 tile){
  if (uCut <= 0.) return sheet(p);
  float id = tile.z, r = hash(id), r2 = hash(id+7.);
  // chaque pièce s’envole en gardant la courbure qu’elle avait
  vec3 C = sheet(tile.xy), d = sheet(p) - C;
  float k = clamp(uCut*1.6 - (tile.x*.35+tile.y*.25), 0., 1.); k = k*k*(3.-2.*k);
  vec3 ax = normalize(vec3(r-.5, r2-.5, .35));
  vec3 Q = C + rot(ax, k*(1.1+r*1.3))*d + (vec3((tile.x-.5)*.6, (.5-tile.y)*.4+.02, (r-.3)*.7))*uSize.x*k;
  if (uTable <= 0.) return Q;
  float t = clamp(uTable*1.55 - r*.55, 0., 1.); t = t*t*(3.-2.*t);
  vec4 T = uTiles[int(id)];
  vec2 l = (p-tile.xy)*vec2(6.,-4.)*uTile*T.w;
  float f = 6.2832*t, c = cos(T.z), s = sin(T.z);
  vec3 L = vec3(l.x*cos(f), l.y, l.x*sin(f));
  // une épreuve posée au mur garde un léger galbe
  float lift = .030*uTile.x*(pow(abs(p.x-tile.x)*12.,3.)*.5 + .6);
  return mix(Q, vec3(T.x + L.x*c - L.y*s, T.y + L.x*s + L.y*c, L.z + lift), t) + vec3(0.,0.,sin(t*3.14159)*uSize.x*.35);
}`;

const SHEET_IN = `layout(location=0) in vec2 uv; layout(location=1) in vec3 tile; uniform mat4 uModel;`;
const PROP_IN = `layout(location=0) in vec3 position; layout(location=1) in vec3 normal; layout(location=2) in float ao; layout(location=3) in float kind; uniform mat4 uModel; uniform vec4 uBox;`;

/* ─────────────  Lumière commune  ───────────── */
const LIGHT = `
uniform vec3 uCam, uL, uLu, uLv, uSun, uSky, uGround;
uniform mat4 uShadowM; uniform sampler2D tShadow, tGobo;
uniform vec4 uGobo;      // force, échelle, décalage x, y
uniform float uTime, uGrain;
/** Hautes lumières adoucies, puis passage à l’écran. */
vec3 toScreen(vec3 c){ c = max(c,0.); vec3 h = max(c-.78,0.); c = min(c,.78) + .22*(1.-exp(-h/.22)); return mix(12.92*c, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
float dither(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; }
/** Part de soleil qui arrive en P. Plus lod est grand, plus le bord de l’ombre est doux. */
float shade(vec3 P, float lod, float bias){
  vec3 s = (uShadowM*vec4(P,1.)).xyz; vec2 e = abs(s.xy);
  if (max(e.x,e.y) > 1.) return 1.;
  vec2 m = textureLod(tShadow, s.xy*.5+.5, lod).xy;
  float d = min(s.z,.985) - m.x - bias, v = max(m.y - m.x*m.x, 1.5e-5);
  float p = d <= 0. ? 1. : smoothstep(.12, 1., v/(v+d*d));
  return mix(p, 1., smoothstep(.82,1.,max(e.x,e.y)));
}
/** Ombre d’un rameau d’olivier hors champ, à peine agitée par l’air. */
float olive(vec3 P){
  if (uGobo.x <= 0.) return 1.;
  vec2 g = vec2(dot(P,uLu),-dot(P,uLv))*uGobo.y + uGobo.zw;
  vec2 w = vec2(sin(uTime*.42+g.y*3.1), cos(uTime*.33+g.x*2.3))*.010;
  float a = textureLod(tGobo, g+w, 3.3).r, b = textureLod(tGobo, g*.71+vec2(.22,.05)+w*1.7, 4.6).r;
  return 1. - uGobo.x*(1.-a*mix(1.,b,.75));
}`;

/* ─────────────  Décor : un sol et un mur reliés par une courbe  ───────────── */
export const ROOM_VERT = `out vec2 v; void main(){ v = vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); gl_Position = vec4(v,.99999,1.); }`;
export const ROOM_FRAG = `${LIGHT}
in vec2 v; out vec4 o;
uniform vec3 uBg, uShade, uGlow, uRight, uUp, uFront; uniform vec2 uLens; uniform vec3 uRoom; uniform vec4 uPool;
void main(){
  vec3 d = normalize(uRight*v.x*uLens.x + uUp*v.y*uLens.y + uFront), P, n;
  float F = uRoom.x, Z = uRoom.y, R = uRoom.z;
  float tf = d.y < -1e-4 ? (F-uCam.y)/d.y : 1e9, tw = (Z-uCam.z)/d.z;
  vec3 pf = uCam+d*min(tf,1e6), pw = uCam+d*tw;
  if (tf < 1e6 && pf.z > Z+R) { P = pf; n = vec3(0.,1.,0.); }
  else if (pw.y > F+R) { P = pw; n = vec3(0.,0.,1.); }
  else {
    vec2 c = vec2(F+R,Z+R), a = vec2(uCam.y,uCam.z)-c, b = vec2(d.y,d.z); float A = dot(b,b), B = dot(a,b), C = dot(a,a)-R*R;
    P = uCam + d*(-B+sqrt(max(B*B-A*C,0.)))/A; n = vec3(0., -(vec2(P.y,P.z)-c)/R);
  }
  float far = length(P-uPool.xyz)/uPool.w;
  float sun = shade(P, clamp(.5+far*2.5,.5,4.2), .004);  // plus le mur est loin de l’objet, plus l’ombre est douce
  float near = shade(P, 5.4, 0.);                        // pénombre large, comme un ciel caché par l’objet
  float lit = sun*olive(P);
  float turn = clamp(dot(n,uL)*1.35,0.,1.);
  vec3 c = uBg*mix(uShade, vec3(1.), lit*mix(.82,1.,turn));
  c *= mix(.86,1.,near)*mix(1.025,.95,smoothstep(.4,3.4,far));
  c *= mix(vec3(1.), (vec3(.72)+uGlow*1.15*exp(-far*far*.62))/(vec3(.72)+uGlow*.35), step(.001,uGlow.r));
  o = vec4(toScreen(c)+dither()*(1.4/255.),1.);
}`;

/* ─────────────  Feuille  ───────────── */
export const SHEET_VERT = `${SHEET_IN}
uniform mat4 uView;
${PLACE}
out vec2 vUv, vLoc; out vec3 vN, vP; flat out float vId;
void main(){
  vec2 e = vec2(.005,0.);
  vec3 P = put(uv,tile);
  vec3 du = put(uv+e.xy,tile)-put(uv-e.xy,tile), dv = put(uv-e.yx,tile)-put(uv+e.yx,tile);
  vUv = uv; vId = tile.z; vLoc = (uv-tile.xy)*vec2(6.,4.)+.5;
  vN = mat3(uModel)*cross(du,dv);
  vec4 w = uModel*vec4(P,1.); vP = w.xyz; gl_Position = uView*w;
}`;

const SURFACE = `
uniform vec3 uGold;
/** Ce que reflète un métal ou un émail : une grande fenêtre, un plafond clair, un sol sombre. */
vec3 room(vec3 r, float rough){
  float up = r.y*.5+.5, s = dot(r,uL);
  vec3 c = mix(uGround*.55, uSky*1.5, smoothstep(.22-rough*.2,.72+rough*.2,up));
  c += uSun*(smoothstep(.62-rough*.5,.95,s)*1.9 + smoothstep(-.1,.9,s)*.22);
  float band = sin(r.x*4.2 + r.y*3.1 + 1.1);
  return c*mix(.72,1.3,smoothstep(-.55-rough,.55+rough,band));
}
float glint(vec3 n, vec3 v, float rough){
  vec3 h = normalize(uL+v); float a = rough*rough, d = dot(n,h); d = d*d*(a*a-1.)+1.;
  return a*a/(3.1416*d*d)*.25*max(dot(n,uL),0.);
}`;

export const SHEET_FRAG = `${LIGHT}${SURFACE}
in vec2 vUv, vLoc; in vec3 vN, vP; flat in float vId; out vec4 o;
uniform sampler2D tA, tB, tAtlas, tNoise;
uniform vec3 uPaperA, uInkA, uTintA, uBackA, uPaperB, uInkB, uTintB, uBackB;
uniform vec2 uDie;        // découpe à la forme : maquette A, maquette B
uniform vec4 uMat;        // rugosité, reflet, transparence du papier, trame textile
uniform float uWipe, uPrint, uPhotos, uGhost, uPeel, uClip;
/** Hauteur de la surface imprimée : la dorure est bombée, l’encre à peine creusée. */
float press(vec2 u, float w, float lod){
  float h = 0.; const vec2 k = vec2(-.15,.9);
  if (w < 1.) h += (1.-w)*dot(textureLod(tA,u,lod).rg, k);
  if (w > 0.) h += w*dot(textureLod(tB,u,lod).rg, k);
  return h;
}
void main(){
  if (vUv.x < uPeel*1.004 || vUv.y > uClip) discard;
  vec2 uv = gl_FrontFacing ? vUv : vec2(1.-vUv.x,vUv.y);
  vec4 a = texture(tA,vUv), b = texture(tB,vUv);
  vec4 grain = texture(tNoise, vUv*vec2(5.2,5.2));
  // d’une maquette à l’autre : l’encre passe comme une vague douce
  float edge = vUv.y*.75 + vUv.x*.25 + (grain.g-.5)*.05;
  float w = smoothstep(edge-.10, edge+.10, uWipe*1.24-.12);
  vec4 art = mix(a,b,w);
  float cover = mix(mix(1.,a.a,uDie.x), mix(1.,b.a,uDie.y), step(.5,uWipe));
  float wet = uPrint > 0. ? smoothstep(uPrint-.012, uPrint+.012, vUv.y) : 1.;
  if (uPrint < 0.) wet = smoothstep(0., .16, -uPrint*1.2 - (1.-vUv.x)*.6 - vUv.y*.4 + (grain.r-.5)*.05);
  float ink = art.r*wet, tint = art.b*wet, foil = art.g*wet;
  vec3 paper = mix(uPaperA,uPaperB,w), back = mix(uBackA,uBackB,w);
  vec3 c = mix(paper, mix(uTintA,uTintB,w), tint); c = mix(c, mix(uInkA,uInkB,w), ink);
  if (uPhotos > 0.) {
    vec2 q = (vec2(mod(vId,6.), floor(vId/6.+.001)) + clamp((vLoc-.5)*1.0+.5,.004,.996))/vec2(6.,4.);
    vec3 ph = texture(tAtlas,q).rgb; ph = pow(ph,vec3(2.2));
    c = mix(c, ph, uPhotos); foil *= 1.-uPhotos;
  }
  if (!gl_FrontFacing) { c = back; foil = 0.; ink = 0.; }
  float solid = cover*(1.-uGhost*(1.-clamp(ink+tint+foil,0.,1.)));
  solid = clamp((solid-.5)/max(fwidth(solid),1e-3)+.5,0.,1.);
  if (solid < .02) discard;

  vec3 n = normalize(gl_FrontFacing ? vN : -vN);
  // grain du papier, trame du tissu et léger creux de l’encre et de la dorure
  vec3 px = dFdx(vP), py = dFdy(vP); float det = max(dot(px,px),1e-6);
  float relief = (grain.b-.5)*.30 + uMat.w*(texture(tNoise,vUv*vec2(34.,34.)).r-.5)*.5;
  vec2 g = vec2(dFdx(relief),dFdy(relief)), ux = dFdx(vUv), uy = dFdy(vUv);
  if (gl_FrontFacing && uPhotos < 1.) {
    vec2 tx = ux*vec2(textureSize(tA,0)), ty = uy*vec2(textureSize(tA,0)); float lod = .5*log2(max(dot(tx,tx),dot(ty,ty)));
    ux *= .6; uy *= .6;
    g += vec2(press(vUv+ux,w,lod)-press(vUv-ux,w,lod), press(vUv+uy,w,lod)-press(vUv-uy,w,lod))*wet*(1.-uPhotos)*.8;
  }
  n = normalize(n - (px*g.x + py*g.y)*.55/sqrt(det)*clamp(1.6/sqrt(det)+.25,.25,1.));
  vec3 v = normalize(uCam-vP); float nl = dot(n,uL);
  float sun = shade(vP + n*2., 1.6, .012)*mix(1.,olive(vP),.85);
  float d = clamp((nl+.22)/1.22,0.,1.); 
  vec3 L = mix(uGround,uSky,n.y*.5+.5) + uSun*d*sun;
  L += uSun*vec3(1.,.93,.82)*uMat.z*clamp(-nl,0.,1.)*.55;             // la lumière traverse le papier
  c *= L*(1.+(grain.r-.5)*.028*uGrain);
  c += uSun*glint(n,v,uMat.x)*uMat.y*sun;
  if (foil > .01) {
    vec3 gn = normalize(n + (grain.rgb-.5)*.10);
    vec3 m = uGold*(room(reflect(-v,gn),.24)*(.45+.4*sun) + L*.32) + uGold*uSun*glint(gn,v,.34)*sun*1.2;
    c = mix(c,m,foil);
  }
  o = vec4(toScreen(c)+dither()*(1.2/255.), solid);
}`;

/* ─────────────  Objets  ───────────── */
export const PROP_VERT = `${PROP_IN}
uniform mat4 uView; out vec3 vN, vP, vO; out float vAo; flat out int vK;
void main(){ vec3 p = position*uBox.w+uBox.xyz; vO = p; vAo = ao; vK = int(kind+.5); vec4 w = uModel*vec4(p,1.); vP = w.xyz; vN = mat3(uModel)*normal; gl_Position = uView*w; }`;
export const PROP_FRAG = `${LIGHT}${SURFACE}
in vec3 vN, vP, vO; in float vAo; flat in int vK; out vec4 o;
uniform vec4 uSkin[18];   // couleur, rugosité
uniform vec4 uGloss;      // libre, émail, éclairage intérieur, enseigne allumée
uniform float uSee;       // 1 : vitre de magasin, on voit à travers
uniform sampler2D tSign, tDecal, tNoise; uniform vec4 uDecal; uniform vec3 uDecalInk, uDecalTint, uSignInk, uSignBg;
void main(){
  if (vK==3 && uSee > .5) discard;
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 c = uSkin[vK].rgb, v = normalize(uCam-vP); float rough = uSkin[vK].a, foil = 0., glow = 0.;
  bool metal = vK==2 || vK==5 || vK==9, glaze = vK==4 || vK==10 || vK==3 || vK==13;
  if (vK==11 && abs(n.z) > .5) { vec4 s = texture(tSign, vec2((vO.x+2.15)/4.3, (3.53-vO.y)/.5)); c = mix(uSignBg, uSignInk, s.r); glow = s.r*uGloss.w; }
  if (vK==10 && uDecal.x > 0. && abs(normalize(vN).z) > .35) {
    vec2 q = vec2(vO.x/5.1, 1.-(vO.y-.02)/2.35);
    if (q.x < uDecal.x) { vec4 s = texture(tDecal,q); c = mix(c,uDecalTint,s.b); c = mix(c,uDecalInk,s.r); foil = s.g; }
  }
  float nl = dot(n,uL), sun = shade(vP+n*2., 1.5, .014)*mix(1.,olive(vP),.8);
  vec3 L = mix(uGround,uSky,n.y*.5+.5)*mix(.35,1.,vAo) + uSun*clamp((nl+.08)/1.08,0.,1.)*sun*mix(.7,1.,vAo);
  vec3 k = c*L + uSun*glint(n,v,max(rough,.2))*.35*sun;
  vec3 r = reflect(-v,n);
  if (metal) k = c*room(r,rough)*mix(.4,1.,vAo)*(.6+.4*sun);
  if (glaze) { float f = .04+.96*pow(1.-max(dot(n,v),0.),5.); k += room(r,.12)*f*uGloss.y*mix(.3,1.,vAo); }
  if (foil > 0.) k = mix(k, uGold*(room(r,.25)*.35 + L*.75), foil);
  if (vK==12 || vK==15 || (vK==7 && vO.z < -.3)) k = mix(k, c*mix(vec3(.96,.88,.62),vec3(1.2,1.14,.88),vAo)*1.1, uGloss.z);
  k = mix(k, uSignInk*1.05, glow);
  o = vec4(toScreen(k)+dither()*(1.2/255.),1.);
}`;

/* ─────────────  Carte d’ombre : distance au soleil et son carré  ───────────── */
export const SHEET_DEPTH_VERT = `${SHEET_IN}${PLACE} uniform mat4 uShadowM; out vec2 vUv; out float d;
void main(){ vec4 s = uShadowM*(uModel*vec4(put(uv,tile),1.)); d = s.z; vUv = uv; gl_Position = vec4(s.xy, s.z, 1.); }`;
export const SHEET_DEPTH_FRAG = `in vec2 vUv; in float d; out vec4 o; uniform sampler2D tA, tB; uniform vec2 uDie; uniform float uWipe, uPeel, uClip, uGhost;
void main(){ float a = mix(mix(1.,texture(tA,vUv).a,uDie.x), mix(1.,texture(tB,vUv).a,uDie.y), step(.5,uWipe)); if (a<.5 || vUv.x<uPeel*1.004 || vUv.y>uClip || uGhost>.5) discard; float x = dFdx(d), y = dFdy(d); o = vec4(d, d*d+min(.25*(x*x+y*y),2e-4), 0., 1.); }`;
export const PROP_DEPTH_VERT = `${PROP_IN} uniform mat4 uShadowM; out float d; void main(){ vec4 s = uShadowM*(uModel*vec4(position*uBox.w+uBox.xyz,1.)); d = s.z; gl_Position = vec4(s.xy,s.z,1.); }`;
export const PROP_DEPTH_FRAG = `in float d; out vec4 o; void main(){ float x = dFdx(d), y = dFdy(d); o = vec4(d, d*d+min(.25*(x*x+y*y),2e-4), 0., 1.); }`;
export const BLUR_FRAG = `in vec2 v; out vec4 o; uniform sampler2D tMap; uniform vec2 uDir; uniform float uLevel;
vec2 at(float k){ return textureLod(tMap, v*.5+.5+uDir*k, uLevel).xy; }
void main(){ o = vec4(at(0.)*.2270270270 + (at(1.3846153846)+at(-1.3846153846))*.3162162162 + (at(3.2307692308)+at(-3.2307692308))*.0702702703, 0., 1.); }`;
