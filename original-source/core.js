// Engine: renderer, shared uniforms, weather-aware materials, geometry builder, sky and water.
import * as THREE from 'three';
export { THREE };

// ---------- small helpers ----------
export const PI = Math.PI, TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function RNG(seed) {
  let s = seed >>> 0 || 1;
  const f = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.r = (a, b) => a + (b - a) * f(); f.i = (a, b) => Math.floor(f.r(a, b + 1)); f.pick = a => a[Math.floor(f() * a.length)]; f.chance = p => f() < p;
  return f;
}
const hashN = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(hashN(i, j), hashN(i + 1, j), a), lerp(hashN(i, j + 1), hashN(i + 1, j + 1), a), b);
}
export function fbm(x, y, o = 5) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; }
export function ridge(x, y, o = 5) { let s = 0, a = .5, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(vnoise(x, y) * 2 - 1); n *= n * w; w = clamp(n * 1.6); s += a * n; x = x * 2.07 + 31.7; y = y * 2.07 + 11.3; a *= .5; } return s; }
export const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// ---------- soft shadows ----------
export const softShadows = n => { const C = THREE.ShaderChunk, a = '#if defined( SHADOWMAP_TYPE_PCF )', i = C.shadowmap_pars_fragment.indexOf(a); if (i < 0) return; C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.slice(0, i) + `#if defined( SHADOWMAP_TYPE_PCF_SOFT )
  { vec2 tx=vec2(1.)/shadowMapSize; vec2 uv=shadowCoord.xy*shadowMapSize-.5,b=floor(uv),f=fract(uv); float s=0.,w=0.; float z=shadowCoord.z-.00010; // a smooth bell over whole texels: no speckle at all
    #define SH_T(i,j) texture2DCompare(shadowMap,(b+.5+vec2(i,j))*tx,z)
    // look at the rim and the middle first: open sun and deep shade need no more than that
    float q=SH_T(${n > 5 ? '-3.,-3.' : '-2.,-2.'})+SH_T(${n > 5 ? '4.,-3.' : '3.,-2.'})+SH_T(${n > 5 ? '-3.,4.' : '-2.,3.'})+SH_T(${n > 5 ? '4.,4.' : '3.,3.'})+SH_T(0.,0.)+SH_T(1.,1.)+SH_T(${n > 5 ? '-3.,1.' : '-2.,1.'})+SH_T(${n > 5 ? '4.,0.' : '3.,0.'})+SH_T(${n > 5 ? '0.,-3.' : '0.,-2.'})+SH_T(${n > 5 ? '1.,4.' : '1.,3.'});
    if(q<.5) shadow=0.; else if(q>9.5) shadow=1.; else {
    for(int j=-${n > 5 ? 3 : 2};j<=${n > 5 ? 4 : 3};j++) for(int i=-${n > 5 ? 3 : 2};i<=${n > 5 ? 4 : 3};i++){ vec2 o=vec2(float(i),float(j))-f; float k=exp(-dot(o,o)*${n > 5 ? '.22' : '.34'}); s+=k*texture2DCompare(shadowMap,(b+.5+vec2(float(i),float(j)))*tx,z); w+=k; } shadow=s/w; } }
` + C.shadowmap_pars_fragment.slice(i).replace('#if defined( SHADOWMAP_TYPE_PCF )', '#elif defined( SHADOWMAP_TYPE_PCF )').replace('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', '#elif defined( SHADOWMAP_TYPE_NONE_ )'); };
// ---------- renderer ----------
export const coarse = matchMedia('(pointer:coarse)').matches;
export const canvas = document.getElementById('view');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.info.autoReset = false;
export const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = false;
export const camera = new THREE.PerspectiveCamera(62, 1, .12, 11000);
camera.rotation.order = 'YXZ';

// ---------- shared uniforms ----------
export const U = {
  uTime: { value: 0 }, uNoise: { value: null },
  uSnowA: { value: 0 }, uSnowB: { value: 0 },                 // old season, new season
  uSweep: { value: 1e5 }, uSweepO: { value: new THREE.Vector2() },
  uWet: { value: 0 }, uIce: { value: 0 },
  uGrassA: { value: new THREE.Color() }, uGrassB: { value: new THREE.Color() },
  uLeafA1: { value: new THREE.Color() }, uLeafA2: { value: new THREE.Color() }, uLeafB1: { value: new THREE.Color() }, uLeafB2: { value: new THREE.Color() },
  uLeafAmtA: { value: 1 }, uLeafAmtB: { value: 1 }, uFlower: { value: 0 }, uCrocus: { value: 0 },
  uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
  uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
  uNight: { value: 0 }, uLamps: { value: 0 }, uPower: { value: 1 }, uCloud: { value: .5 },
  uFog: { value: .0004 }, uMist: { value: 0 }, uHole: { value: new THREE.Vector3(1e6, 1e6, 0) },
  uCandle: { value: 0 }, uRain: { value: 0 }, uOver: { value: 0 }, uFlash: { value: 0 },
};
const blackT = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blackT.needsUpdate = true;
export const cloudU = { uDome0: { value: blackT }, uDome1: { value: blackT }, uDomeK: { value: 0 }, uDomeOn: { value: 0 } };
export const WATER_Y = -3;

const SKY_GLSL = /* glsl */`
uniform vec3 uSun,uSunCol,uTop,uHor,uGlow; uniform float uNight,uCloud,uTime; uniform sampler2D uNoise;
vec3 skyCol(vec3 d){
  float h=max(d.y,0.); vec3 c=mix(uHor,uTop,pow(clamp(h*1.25,0.,1.),.5));
  float s=max(dot(d,uSun),0.); c+=uGlow*(pow(s,6.)*.35+pow(s,40.)*.5)*(1.-h*.6);
  return c; }
`;
const FOG_PARS = /* glsl */`
uniform float uFog,uMist; varying vec3 vWP;
vec3 applyAir(vec3 c){ vec3 r=vWP-cameraPosition; float d=length(r); vec3 dir=r/max(d,.001);
  float f=1.-exp(-d*uFog); float cam=exp(-max(cameraPosition.y+3.,0.)/14.);
  float m=uMist*exp(-max(vWP.y+3.,0.)/9.)*(1.-exp(-d*.011))*(.35+.65*cam);
  vec3 fc=skyCol(normalize(vec3(dir.x,max(dir.y,.02),dir.z))); return mix(c,fc,clamp(f+m*(1.-f),0.,1.)); }
`;
// ---------- weather-aware standard material ----------
export function wx(mat, o = {}) {
  mat.onBeforeCompile = sh => {
    for (const k in U) sh.uniforms[k] = U[k];
    if (o.uniforms) Object.assign(sh.uniforms, o.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; varying vec3 vWN; uniform float uTime; ${o.vpars || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.nvert || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
${o.proj || ''}
      { vec4 q=vec4(transformed,1.); vec3 n0=objectNormal;
        #ifdef USE_INSTANCING
          q=instanceMatrix*q; n0=mat3(instanceMatrix)*n0;
        #endif
        vWP=(modelMatrix*q).xyz; vWN=normalize(mat3(modelMatrix)*n0); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWN; uniform float uSnowA,uSnowB,uSweep,uWet,uLamps,uPower; uniform vec2 uSweepO; ${SKY_GLSL} ${FOG_PARS}
      float gSnow; float gSw; ${o.fpars || ''}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        gSw=smoothstep(uSweep-60.,uSweep,distance(vWP.xz,uSweepO)); ${o.map || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${o.color || ''}
        { float am=mix(uSnowB,uSnowA,gSw)*${(o.snow ?? 1).toFixed(2)}; float n=texture2D(uNoise,vWP.xz*.043).r*.6+texture2D(uNoise,vWP.xz*.31+vWP.y*.1).g*.4; n=mix(n,.5,smoothstep(250.,900.,distance(vWP,cameraPosition))*.85);
          float up=normalize(vWN).y; gSnow=am>.01?smoothstep(.0,.20,up-.13+(n-.5)*.34-(1.-am)*1.1):0.;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.745,.82)*(.90+.16*n),gSnow); ${o.ovr || ''} }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${o.rough || ''}\n roughnessFactor=mix(roughnessFactor,.82,gSnow);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n metalnessFactor*=1.-gSnow;`)
      .replace('#include <normal_fragment_maps>', `vec3 nGeo=normal;\n#include <normal_fragment_maps>\n normal=normalize(mix(normal,nGeo,gSnow*.75)); ${o.normal || ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.emis || ''}`)
      .replace('#include <opaque_fragment>', `${o.post || ''}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', ``)
      .replace('#include <tonemapping_fragment>', `gl_FragColor.rgb=applyAir(gl_FragColor.rgb);\n#include <tonemapping_fragment>`);
  };
  mat.customProgramCacheKey = () => (o.key || '') + JSON.stringify([o.snow, o.vpars, o.nvert, o.vert, o.map, o.color, o.emis, o.rough, o.post, o.normal]);
  return mat;
}

// ---------- textures ----------
const manager = new THREE.LoadingManager(); manager.onLoad = () => { manager.done = true; }; // so a late listener knows it already finished
export const loading = manager;
const TL = new THREE.TextureLoader(manager);
const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
export function tex(name, { srgb = true, rep = true } = {}) {
  const t = TL.load('tex/' + name); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; return t;
}
const T = {};
for (const n of ['brick', 'stone', 'pave', 'wood', 'tin', 'mud', 'khatam', 'carve']) { T[n] = tex(n + '.jpg'); T[n + 'N'] = tex(n + '_n.jpg', { srgb: false }); }
export const TX = T;
T.win = tex('win.html', { rep: false }); T.winN = tex('win_n.html', { srgb: false, rep: false }); T.winE = tex('win_e.html', { srgb: false, rep: false });
T.jaali = tex('jaali.html'); T.craft = tex('craft.html', { rep: false });
T.leaf = tex('leaf.html', { rep: false }); T.leaf1 = tex('leaf1.html', { rep: false }); T.fir = tex('fir.html', { rep: false }); T.fir.premultiplyAlpha = false; T.saffron = tex('saffron.html', { rep: false }); T.saffron.premultiplyAlpha = false; T.tuft = tex('tuft.html', { rep: false }); T.puff = tex('puff.html', { rep: false });
T.grass = tex('grass.html'); T.earth = tex('earth.html'); T.rock = tex('rock.html');
T.noise = tex('noise.html', { srgb: false }); U.uNoise.value = T.noise;

// ---------- material palette ----------
const std = (o, w) => wx(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, ...o }), w);
const RAIN = `uniform float uRain; vec3 rainR(vec2 p){ vec2 q=p*3.1,i=floor(q),f=fract(q)-.5; float h=fract(sin(dot(i,vec2(41.3,289.1)))*43758.5); float t=fract(uTime*1.3+h); vec2 o=(vec2(fract(h*17.),fract(h*31.))-.5)*.5; vec2 d=f-o; float r=length(d); float w=sin((r-t*.48)*46.)*exp(-abs(r-t*.48)*26.)*(1.-t); return vec3(d/(r+.01)*w,0.); }`, PUD = 'if(uRain>.02&&gSnow<.5){ float dv=length(vViewPosition); vec3 rr=rainR(vWP.xz)+rainR(vWP.zx*1.37+4.)*.8; normal=normalize(mix(normal,nGeo,smoothstep(.42,.6,texture2D(uNoise,vWP.xz*.03).b)*uWet)); normal=normalize(normal+(viewMatrix*vec4(rr.x,0.,rr.y,0.)).xyz*.55*uRain*smoothstep(26.,6.,dv)); }';
const N = (t, s = 1) => ({ map: T[t], normalMap: T[t + 'N'], normalScale: new THREE.Vector2(s, s) });
export const M = {
  brick: std({ ...N('brick', 1.1), color: 0xe2e0dc }), stone: std({ ...N('stone', 1.1) }), wood: std({ ...N('wood', .9), roughness: .82 }),
  tin: std({ ...N('tin', .8), roughness: .66, metalness: .15 }, { key: 'tin', color: 'float tq=texture2D(uNoise,vWP.xz*.023+vWP.y*.01).r,tq2=texture2D(uNoise,vWP.zx*.11).g; diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*1.6*mix(vec3(.20,.125,.09),vec3(.36,.31,.28),smoothstep(.3,.72,tq))*(.75+.5*tq2),.62);' }), mud: std({ ...N('mud', .8) }),
  pave: std({ ...N('pave', 1) }, { key: 'pave', snow: .64, fpars: `${RAIN}`, normal: PUD, rough: 'float wn=texture2D(uNoise,vWP.xz*.03).b; roughnessFactor=mix(roughnessFactor,.22,uWet*smoothstep(.45,.7,wn)); diffuseColor.rgb*=1.-.25*uWet;' }),
  asph: std({ roughness: .96 }, { key: 'asph', snow: .47, fpars: `${RAIN}`, normal: PUD, color: 'float a1=texture2D(uNoise,vWP.xz*.21).r,a2=texture2D(uNoise,vWP.xz*.037).g,a3=texture2D(uNoise,vWP.xz*2.7).b,a5=texture2D(uNoise,vWP.zx*1.13).r; float ck=smoothstep(.010,.0,abs(texture2D(uNoise,vWP.xz*.021+.3).b-.5))*step(.5,a1)*step(.45,a2); float pt=smoothstep(.55,.75,a2); diffuseColor.rgb*=mix(vec3(.128,.127,.131),vec3(.088,.088,.092),pt)*(.88+.16*a1)*(.74+.34*a3+.2*a5)*(1.-.4*ck);', rough: 'float wn=texture2D(uNoise,vWP.xz*.03).b; roughnessFactor=mix(roughnessFactor,.16,uWet*smoothstep(.42,.66,wn)); diffuseColor.rgb*=1.-.3*uWet;' }),
  carve: std({ ...N('carve', 1), roughness: .7 }), khatam: std({ ...N('khatam', 1), roughness: .7 }, { snow: 0 }),
  jaali: std({ map: T.jaali, alphaTest: .5, side: THREE.DoubleSide, roughness: .8 }, { snow: 0 }),
  misc: std({ roughness: .85 }), cloth: std({ roughness: .95, side: THREE.DoubleSide }, { snow: .8 }),
  gloss: std({ roughness: .22 }, { snow: .8 }), metal: std({ roughness: .3, metalness: .92 }, { snow: .5 }),
  craft: std({ map: T.craft, roughness: .8, side: THREE.DoubleSide }, { snow: .2 }),
  inner: std({ ...N('wood', .8), roughness: .8 }, { snow: 0 }), innerMisc: std({ roughness: .85 }, { snow: 0 }),
  sign: std({ roughness: .7 }, { snow: .3 }),
  win: std({ map: T.win, normalMap: T.winN, roughness: .8 }, {
    key: 'win', snow: 0, vpars: 'attribute float aLit; varying float vLit; varying vec2 vUvW;', vert: 'vLit=aLit; vUvW=uv;',
    fpars: 'varying float vLit; varying vec2 vUvW; uniform sampler2D uWinE; uniform float uCandle; float gE;', uniforms: { uWinE: { value: T.winE } },
    map: 'gE=texture2D(uWinE,vUvW).r;', rough: 'roughnessFactor=mix(roughnessFactor,.12,step(.95,gE));',
    emis: `float on=step(vLit,uLamps*.62)*uPower; totalEmissiveRadiance+=gE*on*mix(vec3(1.,.50,.16),vec3(1.,.72,.38),fract(vLit*17.))*(1.1+fract(vLit*31.)*1.1)*mix(vec3(1.),diffuseColor.rgb*6.,.35); totalEmissiveRadiance+=gE*step(fract(vLit*53.),uCandle*.5)*step(vLit,.62)*vec3(.9,.36,.08)*(.5+.12*sin(uTime*7.+vLit*90.));`,
  }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true }),
};
M.glow.onBeforeCompile = sh => { sh.uniforms.uLamps = U.uLamps; sh.uniforms.uPower = U.uPower; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamps,uPower;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(.35,3.2,uLamps*uPower);'); };
M.ember = new THREE.MeshBasicMaterial({ vertexColors: true });

// ---------- geometry builder ----------
const TILE = { brick: 2.3, stone: 3.0, wood: 1.5, tin: 2.0, mud: 3.0, pave: 2.6, carve: 1.2, khatam: 1.0, jaali: .72, inner: 1.5 };
class Bin {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.l = null; }
}
export class GB {
  constructor(withLit = true) { this.b = {}; this.s = [{ x: 0, y: 0, z: 0, c: 1, s: 0 }]; this.lit = 0; this.k = 1; }
  get t() { return this.s[this.s.length - 1]; }
  push(x, y, z, yaw = 0) { const t = this.t, c = Math.cos(yaw), s = Math.sin(yaw); this.s.push({ x: t.x + x * t.c + z * t.s, y: t.y + y, z: t.z - x * t.s + z * t.c, c: t.c * c - t.s * s, s: t.s * c + t.c * s }); return this; }
  pop() { this.s.pop(); return this; }
  at(x, y, z, yaw, f) { this.push(x, y, z, yaw); f(this); this.pop(); return this; }
  world(x, y, z) { const t = this.t; return [t.x + x * t.c + z * t.s, t.y + y, t.z - x * t.s + z * t.c]; }
  yaw() { return Math.atan2(this.t.s, this.t.c); }
  bin(m) { return this.b[m] || (this.b[m] = new Bin()); }
  v(b, x, y, z, nx, ny, nz, u, v, r, g, bl) {
    const t = this.t; b.p.push(t.x + x * t.c + z * t.s, t.y + y, t.z - x * t.s + z * t.c); b.n.push(nx * t.c + nz * t.s, ny, -nx * t.s + nz * t.c); b.u.push(u, v); b.c.push(r, g, bl); if (b.l) b.l.push(this.lit); return b.p.length / 3 - 1;
  }
  // a,b,c,d counter-clockwise from outside: bottom-left, bottom-right, top-right, top-left
  quad(m, a, b, c, d, C = [1, 1, 1], uv = null, ao0 = 1, ao1 = 1) {
    const B = this.bin(m); if (m === 'win' && !B.l) B.l = [];
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    if (ux * ux + uy * uy + uz * uz < 1e-9) { ux = c[0] - d[0]; uy = c[1] - d[1]; uz = c[2] - d[2]; } if (vx * vx + vy * vy + vz * vz < 1e-9) { vx = c[0] - b[0]; vy = c[1] - b[1]; vz = c[2] - b[2]; }
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let q = uv; if (!q) { const s = TILE[m] || 1, w = Math.hypot(ux, uy, uz) / s, h = Math.hypot(vx, vy, vz) / s, o = m === 'wood' || m === 'inner' ? 0 : (a[0] + a[2]) / s, oy = a[1] / s; q = [o, oy, o + w, oy, o + w, oy + h, o, oy + h]; }
    else if (q.length === 4) q = [q[0], q[1], q[2], q[1], q[2], q[3], q[0], q[3]];
    const i0 = this.v(B, ...a, nx, ny, nz, q[0], q[1], C[0] * ao0, C[1] * ao0, C[2] * ao0);
    this.v(B, ...b, nx, ny, nz, q[2], q[3], C[0] * ao0, C[1] * ao0, C[2] * ao0); this.v(B, ...c, nx, ny, nz, q[4], q[5], C[0] * ao1, C[1] * ao1, C[2] * ao1); this.v(B, ...d, nx, ny, nz, q[6], q[7], C[0] * ao1, C[1] * ao1, C[2] * ao1);
    B.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); return this;
  }
  // box centred on x,z with its base at y. grain:'x' runs planks along x. f: faces string of FBLRTD to include
  box(m, x, y, z, w, h, d, C = [1, 1, 1], o = {}) {
    const f = o.f || 'FBLRT', X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2, Y0 = y, Y1 = y + h, s = TILE[m] || 1, a0 = o.ao ?? 1, off = o.off ?? ((x * 1.37 + z * 2.11 + y * .71) % 7);
    const g = o.grain, uv = (a, b) => g === 'x' ? [off, 0, off, a / s, off + b / s, a / s, off + b / s, 0] : [off, 0, off + a / s, 0, off + a / s, b / s, off, b / s];
    const U4 = o.uv;
    if (f.includes('F')) this.quad(m, [X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1], C, U4 || uv(w, h), a0);
    if (f.includes('B')) this.quad(m, [X1, Y0, Z0], [X0, Y0, Z0], [X0, Y1, Z0], [X1, Y1, Z0], C, U4 || uv(w, h), a0);
    if (f.includes('L')) this.quad(m, [X0, Y0, Z0], [X0, Y0, Z1], [X0, Y1, Z1], [X0, Y1, Z0], C, U4 || uv(d, h), a0);
    if (f.includes('R')) this.quad(m, [X1, Y0, Z1], [X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], C, U4 || uv(d, h), a0);
    if (f.includes('T')) this.quad(m, [X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0], C, U4 || uv(w, d));
    if (f.includes('D')) this.quad(m, [X0, Y0, Z0], [X1, Y0, Z0], [X1, Y0, Z1], [X0, Y0, Z1], shade(C, .6), U4 || uv(w, d));
    return this;
  }
  // surface of revolution. prof: [[r,y],...] bottom to top. sq: number of sides, flat: hard edges
  lathe(m, x, y, z, prof, seg = 16, C = [1, 1, 1], o = {}) {
    const B = this.bin(m), a0 = o.a0 || 0, a1 = o.a1 ?? TAU, ur = o.uv || [0, 0, 1, 1], uw = ur[2] - ur[0], vh = ur[3] - ur[1], sx = o.sx || 1, sz = o.sz || 1;
    let L = [0]; for (let i = 1; i < prof.length; i++) L.push(L[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1])); const T_ = L[L.length - 1] || 1;
    const s = TILE[m]; const cf = typeof C === 'function' ? C : null;
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (r0 === r1 && y0 === y1) continue;
      const nrm = k => { let a = prof[Math.max(0, k - 1)], b = prof[Math.min(prof.length - 1, k + 1)]; if (o.flatY) { a = prof[i]; b = prof[i + 1]; } let nr = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nr, ny) || 1; return [nr / l, ny / l]; };
      const n0 = nrm(i), n1 = nrm(i + 1), base = B.p.length / 3, c0 = cf ? cf(i / (prof.length - 1)) : C, c1 = cf ? cf((i + 1) / (prof.length - 1)) : C;
      if (o.flat) {
        for (let j = 0; j < seg; j++) { const A = a0 + (a1 - a0) * j / seg + (o.rot || 0), D = a0 + (a1 - a0) * (j + 1) / seg + (o.rot || 0), p = (r, a, yy) => [x + Math.sin(a) * r * sx, y + yy, z + Math.cos(a) * r * sz];
          let uv = null; if (o.uv) uv = [ur[0] + uw * j / seg, ur[1] + vh * L[i] / T_, ur[0] + uw * (j + 1) / seg, ur[1] + vh * L[i + 1] / T_];
          this.quad(m, p(r0, A, y0), p(r0, D, y0), p(r1, D, y1), p(r1, A, y1), c0, uv); }
        continue;
      }
      for (let j = 0; j <= seg; j++) {
        const a = a0 + (a1 - a0) * j / seg, sn = Math.sin(a), cs = Math.cos(a);
        const u = s ? a * Math.max(r0, r1) / s : ur[0] + uw * ((j / seg) * (o.ru || 1) % 1.0001), v0 = s ? (y + L[i]) / s : ur[1] + vh * L[i] / T_, v1 = s ? (y + L[i + 1]) / s : ur[1] + vh * L[i + 1] / T_;
        this.v(B, x + sn * r0 * sx, y + y0, z + cs * r0 * sz, sn * n0[0], n0[1], cs * n0[0], u, v0, ...c0); this.v(B, x + sn * r1 * sx, y + y1, z + cs * r1 * sz, sn * n1[0], n1[1], cs * n1[0], u, v1, ...c1);
        if (j < seg) { const k = base + j * 2; B.i.push(k, k + 2, k + 3, k, k + 3, k + 1); }
      }
    }
    return this;
  }
  cyl(m, x, y, z, r0, r1, h, seg = 10, C = [1, 1, 1], o = {}) { return this.lathe(m, x, y, z, o.cap === false ? [[r0, 0], [r1, h]] : [[r0, 0], [r1, h], [r1, h], [0, h]].filter((q, i) => i !== 2), seg, C, { flatY: true, ...o }); }
  ball(m, x, y, z, r, C = [1, 1, 1], o = {}) { const n = o.n || 6, p = []; for (let i = 0; i <= n; i++) { const a = -PI / 2 + PI * i / n * (o.cut || 1); p.push([Math.cos(a) * r, Math.sin(a) * r * (o.sy || 1)]); } return this.lathe(m, x, y, z, p, o.seg || 10, C, o); }
  // beam between two points
  beam(m, a, b, w, h, C = [1, 1, 1]) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-5) return this; d.divideScalar(L);
    const up = Math.abs(d.y) > .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), r = new THREE.Vector3().crossVectors(d, up).normalize().multiplyScalar(w / 2), u = new THREE.Vector3().crossVectors(r, d).normalize().multiplyScalar(h / 2);
    const p = (e, i, j) => [e[0] + r.x * i + u.x * j, e[1] + r.y * i + u.y * j, e[2] + r.z * i + u.z * j], s = TILE[m] || 1, uv = k => [0, 0, 0, L / s, k / s, L / s, k / s, 0];
    this.quad(m, p(a, 1, -1), p(b, 1, -1), p(b, 1, 1), p(a, 1, 1), C, uv(h)); this.quad(m, p(b, -1, -1), p(a, -1, -1), p(a, -1, 1), p(b, -1, 1), C, uv(h));
    this.quad(m, p(a, 1, 1), p(b, 1, 1), p(b, -1, 1), p(a, -1, 1), C, uv(w)); this.quad(m, p(a, -1, -1), p(b, -1, -1), p(b, 1, -1), p(a, 1, -1), shade(C, .7), uv(w));
    this.quad(m, p(b, 1, -1), p(b, -1, -1), p(b, -1, 1), p(b, 1, 1), C); this.quad(m, p(a, -1, -1), p(a, 1, -1), p(a, 1, 1), p(a, -1, 1), C); return this;
  }
  tube(m, pts, r, C = [1, 1, 1], seg = 6, r1 = r) {
    const B = this.bin(m), n = pts.length, P = pts.map(p => new THREE.Vector3(...p)); let ref = new THREE.Vector3(0, 0, 1); const base = B.p.length / 3;
    for (let i = 0; i < n; i++) {
      const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); let a = new THREE.Vector3().crossVectors(t, ref); if (a.lengthSq() < 1e-4) a.crossVectors(t, new THREE.Vector3(1, 0, 0)); a.normalize(); const b = new THREE.Vector3().crossVectors(a, t); ref = new THREE.Vector3().crossVectors(t, a).negate(); ref = b.clone(); ref.copy(new THREE.Vector3().crossVectors(a, t)); const rr = lerp(r, r1, i / (n - 1));
      for (let j = 0; j <= seg; j++) { const q = TAU * j / seg, c = Math.cos(q), s = Math.sin(q), nx = a.x * c + b.x * s, ny = a.y * c + b.y * s, nz = a.z * c + b.z * s; this.v(B, P[i].x + nx * rr, P[i].y + ny * rr, P[i].z + nz * rr, nx, ny, nz, j / seg, i / n, ...C); }
      if (i < n - 1) for (let j = 0; j < seg; j++) { const k = base + i * (seg + 1) + j; B.i.push(k, k + seg + 2, k + 1, k, k + seg + 1, k + seg + 2); }
    }
    return this;
  }
  build(o = {}) {
    const g = new THREE.Group();
    for (const m in this.b) { const b = this.b[m]; if (!b.i.length) continue; const mesh = new THREE.Mesh(geo(b), (o.mats && o.mats[m]) || M[m]); mesh.castShadow = o.cast ?? (m !== 'glow' && m !== 'sign'); mesh.receiveShadow = true; mesh.name = m; g.add(mesh); }
    return g;
  }
}
export function geo(b) {
  const g = new THREE.BufferGeometry(), n = b.p.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
  const nn = new Int8Array(n * 4), cc = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { nn[i * 4 + k] = Math.round(b.n[i * 3 + k] * 127); cc[i * 4 + k] = clamp(b.c[i * 3 + k] / 1.6) * 255; } cc[i * 4 + 3] = 255; }
  g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.BufferAttribute(cc, 4, true));
  if (b.l && b.l.length) g.setAttribute('aLit', new THREE.Float32BufferAttribute(b.l, 1));
  g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1)); g.computeBoundingSphere(); return g;
}
// vertex colours are stored divided by 1.6 so tints can brighten as well as darken
const COLOR_FIX = '#if defined( USE_COLOR_ALPHA )\n diffuseColor.rgb*=vColor.rgb*1.6;\n#elif defined( USE_COLOR )\n diffuseColor.rgb*=vColor;\n#endif';
THREE.ShaderChunk.color_fragment = COLOR_FIX;
export const craftUV = (i, p = .004) => { const x = (i % 4) / 4, y = 1 - (Math.floor(i / 4) + 1) / 4; return [x + p, y + p, x + .25 - p, y + .25 - p]; };
export const winUV = i => { const x = (i % 8) / 8, y = 1 - (Math.floor(i / 8) + 1) / 2; return [x, y, x + .125, y + .5]; };

// ---------- sky ----------
// how much of the moon is lit tonight, counted from a known new moon; very thin moons are shown a little fuller
function moonLight() { const p = ((Date.now() / 864e5 - 10962.76) / 29.530588 % 1 + 1) % 1; let a = PI * (1 - 2 * p); a = clamp(a, -2.05, 2.05); return new THREE.Vector3(Math.sin(a), .10, Math.cos(a)).normalize(); }
export const skyMat = new THREE.ShaderMaterial({
  uniforms: { ...U, ...cloudU, uMoon: { value: moonLight() } }, side: THREE.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: `varying vec3 vD; ${SKY_GLSL}
  uniform vec3 uMoon; uniform sampler2D uDome0,uDome1; uniform float uDomeK,uDomeOn,uFlash;
  float blob(vec2 p,vec2 c,vec2 r){ vec2 q=(p-c)/r; return exp(-dot(q,q)*1.6); }
  vec4 moon(vec3 d){ vec3 R=normalize(cross(vec3(0.,1.,0.),uSun)),Y=cross(uSun,R); vec2 p=vec2(-dot(d,R),dot(d,Y))/.036; float r=length(p); if(r>1.25||dot(d,uSun)<0.) return vec4(0.); float z=sqrt(max(0.,1.-r*r)); vec2 q=p+(texture2D(uNoise,p*.045).rg-.5)*.42; vec2 m=vec2(.94*q.x+.34*q.y,.94*q.y-.34*q.x);
    float a=blob(m,vec2(-.30,.42),vec2(.34,.30))+blob(m,vec2(.22,.42),vec2(.22,.20))+blob(m,vec2(.40,.12),vec2(.27,.22))+.8*blob(m,vec2(.70,.30),vec2(.11,.14))+.8*blob(m,vec2(.62,-.10),vec2(.18,.17))+blob(m,vec2(-.62,.12),vec2(.24,.46))+.9*blob(m,vec2(-.20,-.34),vec2(.27,.20))+.8*blob(m,vec2(-.55,-.40),vec2(.15,.14))+.5*blob(m,vec2(.05,.10),vec2(.22,.10));
    float n=texture2D(uNoise,p*.07+.3).r*.6+texture2D(uNoise,p*.21).g*.4, f=texture2D(uNoise,p*.62+.17).r; float sea=smoothstep(.20,.86,a*1.05+(n-.5)*.95); float al=mix(.88,.27,sea)*(.62+.62*n)*(.80+.40*f);
    vec2 ty=p-vec2(.10,-.70); float ta=atan(ty.y,ty.x),tr=length(ty); al+=smoothstep(.06,.02,tr)*.30+.17*smoothstep(.55,1.,sin(ta*9.+sin(ta*4.)*2.))*smoothstep(.95,.05,tr)*(1.-sea*.5); al+=.30*smoothstep(.055,.015,length(p-vec2(-.33,.13)))+.22*smoothstep(.04,.012,length(p-vec2(-.62,.40)));
    float cr=texture2D(uNoise,p*.34+.5).b,cr2=texture2D(uNoise,p*.34+.5+uMoon.xy*.006).b; vec3 N=normalize(vec3(p,z+.001)); float l=dot(N,uMoon)+(cr-cr2)*.9*(1.-.6*sea); float lit=smoothstep(-.03,.34,l); lit*=.72+.28*z; vec3 c=vec3(1.,.965,.88)*al*lit*.60+vec3(.020,.028,.045)*al; return vec4(c,smoothstep(1.,.965,r)); }
  float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
  void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float sd=dot(d,uSun);
    float day=1.-uNight;
    c+=uSunCol*smoothstep(.99955,.9998,sd)*mix(0.,9.,day)*step(0.,d.y+.02); vec4 mo=uNight>.02?moon(d)*step(0.,d.y+.02):vec4(0.);
    c+=uSunCol*pow(max(sd,0.),900.)*.5*day;
    if(uNight>.01&&d.y>0.){ vec3 q=d*190.; vec3 i=floor(q); float s=h31(i); vec3 f=fract(q)-.5; float st=smoothstep(.9965,1.,s)*smoothstep(.32,.0,length(f)); c+=vec3(.85,.9,1.)*st*2.2*uNight*(1.-mo.a)*smoothstep(.02,.25,d.y)*(.7+.3*sin(uTime*2.+s*900.)); } c=mix(c,mo.rgb+c*.25,mo.a*uNight); if(uNight>.02) c+=vec3(.55,.62,.75)*(pow(max(sd,0.),900.)*.10+pow(max(sd,0.),160.)*.05)*uNight;
    c+=vec3(.5,.55,.7)*uFlash*.35; if(uDomeOn>.5){ if(d.y>-.02){ vec3 q=normalize(vec3(d.x,max(d.y,.0),d.z)); vec2 e=q.xz/(1.+q.y)/1.04*.5+.5; vec4 k=mix(texture2D(uDome0,e),texture2D(uDome1,e),uDomeK); c=c*k.a+k.rgb; } }
    else if(d.y>.012){ vec2 p=d.xz/(d.y+.12)*.11; float t=uTime*.0011; float n=texture2D(uNoise,p+t).r*.55+texture2D(uNoise,p*2.7-t*1.7).r*.28+texture2D(uNoise,p*6.1+t).g*.17;
      float k=smoothstep(.62-uCloud*.32,.86-uCloud*.22,n)*smoothstep(.012,.14,d.y); float lit=texture2D(uNoise,p+t+uSun.xz*.012).r;
      vec3 cc=mix(uHor*1.02,uSunCol*.34+uTop*.35,.55)+uGlow*pow(max(sd,0.),5.)*.6; cc*=1.-.35*smoothstep(.45,.75,lit); c=mix(c,cc,k*.86); }
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

// environment light baked from the sky
const pm = new THREE.PMREMGenerator(renderer); const envScene = new THREE.Scene(); const envSky = new THREE.Mesh(sky.geometry, skyMat.clone()); envSky.material.uniforms = skyMat.uniforms; envSky.scale.setScalar(50); envSky.frustumCulled = false; envSky.material.toneMapped = false; envScene.add(envSky);
const envGround = new THREE.Mesh(new THREE.CircleGeometry(40, 24), new THREE.MeshBasicMaterial({ color: 0x333333, toneMapped: false })); envGround.rotation.x = -PI / 2; envGround.position.y = -3; envScene.add(envGround);
let envRT = null;
export function bakeEnv(ground) { envGround.material.color.copy(ground); const n = pm.fromScene(envScene, 0, .1, 100); if (envRT) envRT.dispose(); envRT = n; scene.environment = n.texture; }

// ---------- water ----------
const reflRT = new THREE.WebGLRenderTarget(4, 4, { samples: 0, type: THREE.HalfFloatType }); const reflCam = new THREE.PerspectiveCamera(); const texM = new THREE.Matrix4();
export const refrRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }); refrRT.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
export const CAUST = `float caust(vec2 p,float t){ p=mod(p*.55,6.2832)-250.; vec2 i=p; float c=1.; for(int n=0;n<4;n++){ float k=t*(1.-(3.5/float(n+1))); i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x)); c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005))); } c=1.17-pow(c/4.,1.4); return pow(abs(c),8.); }`;
export const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...U, tRef: { value: refrRT.texture }, tRefD: { value: refrRT.depthTexture }, uInvVP: { value: new THREE.Matrix4() }, uRefOn: { value: 0 }, uRefl: { value: reflRT.texture }, uTexM: { value: texM }, uPlanar: { value: 0 }, uIceMap: { value: T.noise } },
  vertexShader: `varying vec3 vWP; varying vec4 vR,vC; uniform mat4 uTexM; void main(){ vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; vR=uTexM*w; gl_Position=projectionMatrix*viewMatrix*w; vC=gl_Position; }`,
  fragmentShader: `${SKY_GLSL} ${FOG_PARS} varying vec4 vR; uniform sampler2D uRefl; uniform float uPlanar,uIce,uSnowB,uSnowA,uSweep; uniform vec2 uSweepO;
  uniform vec4 uRip[8]; uniform sampler2D tRef,tRefD; uniform mat4 uInvVP; uniform float uRefOn,uRain; varying vec4 vC; ${CAUST}
  vec3 below(vec2 uv,out float d){ d=texture2D(tRefD,uv).r; vec4 q=uInvVP*vec4(vec3(uv,d)*2.-1.,1.); return q.xyz/q.w; }
  vec2 wv(vec2 p){ vec2 a=texture2D(uNoise,p*.055+vec2(uTime*.006,uTime*.004)).rg-.5; vec2 b=texture2D(uNoise,p*.17+vec2(-uTime*.011,uTime*.008)).rg-.5; vec2 c=texture2D(uNoise,p*.6+vec2(uTime*.02,-uTime*.017)).gr-.5; return a*.7+b*.6+c*.45; }
  void main(){ vec3 V=cameraPosition-vWP; float D=length(V); V/=D; float lake=smoothstep(390.,430.,vWP.x)*smoothstep(240.,170.,vWP.z);
    vec2 w=wv(vWP.xz)*(.13+.05*lake)/(1.+D*.004);
    for(int i=0;i<8;i++){ vec4 r=uRip[i]; if(r.w>0.){ vec2 q=vWP.xz-r.xy; float d=length(q)+.001; float a=uTime-r.z; float e=sin((d-a*1.5)*7.)*exp(-abs(d-a*1.5)*1.6)*exp(-a*.8)*r.w; w+=q/d*e*.16; } }
    if(uRain>.02&&D<45.){ for(int k=0;k<2;k++){ vec2 q=(k==0?vWP.xz:vWP.zx*1.31+3.)*2.2,ic=floor(q),fc=fract(q)-.5; float h=fract(sin(dot(ic,vec2(41.3,289.1)))*43758.5),t=fract(uTime*1.15+h); vec2 dd=fc-(vec2(fract(h*17.),fract(h*31.))-.5)*.5; float r=length(dd); w+=dd/(r+.01)*sin((r-t*.5)*40.)*exp(-abs(r-t*.5)*20.)*(1.-t)*.35*uRain*smoothstep(45.,12.,D); } }
    vec3 N=normalize(vec3(w.x,1.,w.y)); vec3 R=reflect(-V,N); R.y=abs(R.y)+.01; R=normalize(R);
    vec3 refl=skyCol(R); 
    if(uPlanar>.5){ vec2 uv=vR.xy/vR.w+w*.55*vec2(1.,1.6)*(1.-exp(-D*.12)); refl=min(texture2D(uRefl,clamp(uv,.002,.998)).rgb,vec3(6.)); if(!(refl.r<50.&&refl.g<50.&&refl.b<50.)) refl=skyCol(R); }
    float F=.03+.97*pow(clamp(1.-dot(V,N),0.,1.),4.2); float day=1.-uNight*.93;
    vec3 deep=mix(vec3(.030,.052,.040),vec3(.018,.050,.055),lake)*day*1.6+uHor*.03;
    if(uRefOn>.5){ vec2 su=vC.xy/vC.w*.5+.5; float d0,d1; vec3 P0=below(su,d0); float th0=max(vWP.y-P0.y,0.); vec2 ru=clamp(su+w*.36*min(th0,1.4)/(1.+D*.12),.001,.999); vec3 P1=below(ru,d1); if(P1.y>vWP.y-.01){ P1=P0; ru=su; d1=d0; } if(d1<.99999){ float dep=max(vWP.y-P1.y,0.),len=distance(P1,vWP); vec3 bed=min(texture2D(tRef,ru).rgb,vec3(4.)); float ca=min(caust(P1.xz+P1.y*.6,uTime*.75),.9)*exp(-dep*.55)*smoothstep(0.,.25,dep); bed*=.72; bed+=bed*uSunCol*ca*2.6*max(uSun.y,0.)*(1.-uNight); vec3 ab=exp(-(len+dep)*mix(vec3(.80,.52,.66),vec3(.74,.40,.50),lake)); deep=mix(deep*1.15,bed,ab); } }
    vec3 c=mix(deep,refl,clamp(F*1.05+.03,0.,1.)); c+=uSunCol*pow(max(dot(R,uSun),0.),420.)*2.2;
    if(uIce>.01){ float n=texture2D(uNoise,vWP.xz*.006).b*.55+texture2D(uNoise,vWP.xz*.021).r*.45; float e=smoothstep(.0,.035,n-(1.-uIce*lake*.58)*.98+.06); float cr=smoothstep(.02,.0,abs(texture2D(uNoise,vWP.xz*.035).r-.5));
      vec3 ice=mix(vec3(.42,.52,.58),vec3(.80,.86,.92),smoothstep(.35,.7,texture2D(uNoise,vWP.xz*.09).g)); ice=ice*(uHor*.55+uSunCol*.3*max(uSun.y,0.))*(1.-.35*cr); ice=mix(ice,refl,.12+F*.4); c=mix(c,ice,e); }
    c=applyAir(c); gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
waterMat.uniforms.uRip = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) };
let ripI = 0; export function ripple(x, z, a = 1) { waterMat.uniforms.uRip.value[ripI++ % 8].set(x, z, U.uTime.value, a); }
export const water = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 1, 1).rotateX(-PI / 2), waterMat); water.position.y = WATER_Y; water.frustumCulled = false; scene.add(water);
const clip = new THREE.Vector4(), pl = new THREE.Plane(), qv = new THREE.Vector4(), nrmM = new THREE.Vector3(0, 1, 0), pp = new THREE.Vector3(0, WATER_Y, 0);
export function renderReflection(scale, hide) {
  const w = Math.max(64, Math.floor(renderer.domElement.width * scale)), h = Math.max(64, Math.floor(renderer.domElement.height * scale)); if (reflRT.width !== w || reflRT.height !== h) reflRT.setSize(w, h);
  camera.updateMatrixWorld(); const cp = camera.getWorldPosition(new THREE.Vector3()), dir = new THREE.Vector3(0, 0, -1).transformDirection(camera.matrixWorld), up = new THREE.Vector3(0, 1, 0).transformDirection(camera.matrixWorld);
  reflCam.position.set(cp.x, 2 * WATER_Y - cp.y, cp.z); dir.y *= -1; up.y *= -1; reflCam.up.copy(up).negate(); reflCam.up.set(up.x, up.y, up.z); reflCam.lookAt(reflCam.position.x + dir.x, reflCam.position.y + dir.y, reflCam.position.z + dir.z);
  reflCam.projectionMatrix.copy(camera.projectionMatrix); reflCam.updateMatrixWorld(); reflCam.matrixWorldInverse.copy(reflCam.matrixWorld).invert();
  texM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(nrmM, pp).applyMatrix4(reflCam.matrixWorldInverse); clip.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = reflCam.projectionMatrix, e = P.elements;
  qv.x = (Math.sign(clip.x) + e[8]) / e[0]; qv.y = (Math.sign(clip.y) + e[9]) / e[5]; qv.z = -1; qv.w = (1 + e[10]) / e[14]; clip.multiplyScalar(2 / clip.dot(qv)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1 - .003; e[14] = clip.w;
  water.visible = false; const was = hide.map(o => o._want ?? o.visible); hide.forEach(o => o.visible = false); const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; const su = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false;
  renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, reflCam); renderer.setRenderTarget(null); renderer.toneMapping = tm; renderer.shadowMap.needsUpdate = su; water.visible = true; hide.forEach((o, i) => o.visible = was[i]); waterMat.uniforms.uPlanar.value = 1;
}

// what lies under the water: the bed, posts and fish, drawn at half size and bent by the ripples
export function renderBelow(scale, keep) { const w = Math.max(64, Math.floor(renderer.domElement.width * scale)), h = Math.max(64, Math.floor(renderer.domElement.height * scale)); if (refrRT.width !== w || refrRT.height !== h) refrRT.setSize(w, h); const was = []; for (const o of scene.children) { was.push(o._want ?? o.visible); if (!keep.has(o) && !o.isLight && o !== sun.target) o.visible = false; } const tm = renderer.toneMapping, su = renderer.shadowMap.needsUpdate; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(refrRT); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.toneMapping = tm; renderer.shadowMap.needsUpdate = su; scene.children.forEach((o, i) => { if (was[i]) o.visible = true; }); waterMat.uniforms.uInvVP.value.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse).invert(); waterMat.uniforms.uRefOn.value = 1; }

// ---------- lights ----------
export const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 1; sun.shadow.camera.far = 420; sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
export const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, .5); scene.add(hemi);
export function fitShadow(p, r, gy = 0) {
  const c = sun.shadow.camera; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
  const d = U.uSun.value, step = 2 * r / sun.shadow.mapSize.x * 4, x = Math.round(p.x / step) * step, z = Math.round(p.z / step) * step; sun.target.position.set(x, gy, z); sun.position.set(x + d.x * 210, gy + Math.max(d.y, .08) * 210, z + d.z * 210); sun.target.updateMatrixWorld();
}