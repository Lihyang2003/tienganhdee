// Lõi đồ hoạ: mức đồ hoạ, biến dùng chung cho mọi shader (giờ, gió, nắng, trời) và các vật liệu đã nâng cấp.
import * as THREE from 'three';

// tier: 'low' | 'mid' | 'high'
export const G = { tier: 'mid', get hi() { return this.tier === 'high'; }, get lo() { return this.tier === 'low'; } };
export const pick = (lo, mid, hi) => (G.tier === 'high' ? hi : G.tier === 'low' ? lo : mid);

export const U = {
  uTime: { value: 0 }, uGlow: { value: 1 }, uNight: { value: 0 }, uWind: { value: 1 }, uCam: { value: new THREE.Vector3() },
  uSunDir: { value: new THREE.Vector3(.5, .62, -.6).normalize() }, uSunCol: { value: new THREE.Color(1, .93, .8) },
  uTop: { value: new THREE.Color(0x2f7fd8) }, uMid: { value: new THREE.Color(0x8cc8f2) }, uHor: { value: new THREE.Color(0xf6e3c6) },
  uCloud: { value: new THREE.Color(1, 1, 1) }, uCloudSh: { value: new THREE.Color(.62, .7, .82) }, uStars: { value: 0 }, uSunSize: { value: 1 },
};

export const NOISE = `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float h31(vec3 p){ p = fract(p*.3183099+vec3(.1,.17,.13)); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn2(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float vn3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 grassTone(vec2 p){ float a=vn2(p*.07), b=vn2(p*.35+9.); vec3 c=mix(vec3(.125,.30,.045),vec3(.27,.42,.07),a); return mix(c,vec3(.36,.44,.10),b*b*.45); }
`;

const inject = (m, key, fn) => { m.onBeforeCompile = s => { for (const k in U) s.uniforms[k] = U[k]; fn(s); }; m.customProgramCacheKey = () => key + G.tier; return m; };
const rep = (src, tag, add) => src.replace(`#include <${tag}>`, `#include <${tag}>\n${add}`);

// ---------- khối tĩnh đã gộp: màu, độ nhám, kim loại, phát sáng nằm trong từng đỉnh ----------
const BM = new Map();
export function batchMat(side, mover) {
  const key = 'bt' + side + mover + G.tier; if (BM.has(key)) return BM.get(key);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side, roughness: 1, metalness: 0 });
  inject(m, key, s => {
    s.vertexShader = 'attribute vec2 aRM; attribute vec4 aEm; varying vec2 vRM; varying vec4 vEm; varying vec3 vBP, vBN;\n' + rep(s.vertexShader, 'begin_vertex', `vRM = aRM; vEm = vec4(aEm.rgb*4., aEm.a); ${mover ? 'vBP = position; vBN = normal;' : 'vBP = (modelMatrix*vec4(position,1.)).xyz; vBN = normal;'}`);
    let f = 'uniform float uGlow, uNight; varying vec2 vRM; varying vec4 vEm; varying vec3 vBP, vBN;\n' + NOISE + s.fragmentShader;
    f = rep(f, 'color_fragment', G.lo ? 'float bn=.5;' : `float bn = vn3(vBP*1.3)${G.hi ? '*.6 + vn3(vBP*6.5)*.4' : ''}; diffuseColor.rgb *= 1. + (bn-.5)*${mover ? '.06' : '.17'};
      ${mover ? '' : 'diffuseColor.rgb *= mix(1., .72 + .28*smoothstep(-.1, .8, vBP.y), 1.-smoothstep(.3,.75,abs(vBN.y)));'}`);
    f = rep(f, 'roughnessmap_fragment', 'roughnessFactor = clamp(vRM.x*(.92+bn*.16), .04, 1.);');
    f = rep(f, 'metalnessmap_fragment', 'metalnessFactor = vRM.y;');
    f = rep(f, 'emissivemap_fragment', 'float el = max(vEm.r,max(vEm.g,vEm.b)); totalEmissiveRadiance += vEm.rgb*mix(mix(1.,.55,uNight), uGlow, smoothstep(.8,1.3,el)) + vec3(1.,.62,.26)*vEm.a*uNight*step(.3,h31(floor(vBP*.45+.37)))*.95;');
    s.fragmentShader = f;
  });
  m.userData.shared = true; BM.set(key, m); return m;
}

// ---------- lá cây: pháp tuyến tròn theo tán, đung đưa theo gió, xuyên sáng ----------
let LM = {};
export function leafMat(sway = 1) {
  const k = G.tier + sway; if (LM[k]) return LM[k];
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .82 });
  inject(m, 'leaf' + k, s => {
    s.vertexShader = 'uniform float uTime, uWind; varying vec3 vLW;\n' + rep(s.vertexShader, 'begin_vertex', `
      vec4 lw = vec4(0.,0.,0.,1.);
      #ifdef USE_INSTANCING
        lw = instanceMatrix*lw;
      #endif
      lw = modelMatrix*lw;
      float lk = clamp(position.y*.28,0.,1.)*${sway.toFixed(2)}*uWind;
      transformed.x += (sin(uTime*1.1 + lw.x*.35 + lw.z*.2)*.10 + sin(uTime*2.7 + position.y*2. + position.x*3. + lw.x)*.035)*lk;
      transformed.z += (cos(uTime*.9 + lw.z*.3)*.07 + sin(uTime*3.1 + position.z*3. + lw.z)*.03)*lk;
      vec4 lwp = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        lwp = instanceMatrix*lwp;
      #endif
      vLW = (modelMatrix*lwp).xyz;`);
    s.fragmentShader = 'uniform vec3 uSunDir, uSunCol, uCam; varying vec3 vLW;\n' + rep(s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'),
      'emissivemap_fragment', 'float lb = pow(max(dot(normalize(vLW-uCam), uSunDir),0.),4.); totalEmissiveRadiance += diffuseColor.rgb*uSunCol*(.13+.85*lb);');
  });
  m.userData.shared = true; return (LM[k] = m);
}

// ---------- mặt đất: cỏ, cát, đất tự nhận theo màu đỉnh ----------
export function groundMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96 });
  return inject(m, 'ground', s => {
    s.vertexShader = 'varying vec3 vGW;\n' + rep(s.vertexShader, 'begin_vertex', 'vGW = (modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vGW;\n' + NOISE + rep(s.fragmentShader, 'color_fragment', `
      vec3 gc = diffuseColor.rgb; float gg = smoothstep(.0,.05, gc.g-max(gc.r*.98,gc.b)); float gl = dot(gc,vec3(.3,.6,.1));
      float d1 = vn2(vGW.xz*2.3), d2 = vn2(vGW.xz*11.);
      vec3 gr = grassTone(vGW.xz)*(.78+.3*d1)*(.86+.28*d2)*clamp(gl*3.6,.55,1.35);
      vec3 sd = gc*(.9+.12*d1+.1*d2)*(1.-.07*smoothstep(.35,.65,sin(vGW.x*1.4+vGW.z*4.2+d1*5.)*.5+.5));
      diffuseColor.rgb = mix(sd, gr, gg);`);
  });
}

// ---------- vật liệu có ảnh (biển hiệu, mặt tiền, gạch lát): chỉ sáng lên ban đêm khi đã có emissive ----------
export function skyFns() {
  return `uniform vec3 uTop, uMid, uHor, uSunDir, uSunCol, uCloud, uCloudSh; uniform float uTime, uStars, uSunSize;\n` + NOISE + `
  float fbm2(vec2 p){ float a=.5, s=0.; for(int i=0;i<${pick(3, 4, 5)};i++){ s+=a*vn2(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
  vec3 skyBase(vec3 d){ float h=d.y; vec3 c=mix(uHor,uMid,smoothstep(-.03,.22,h)); c=mix(c,uTop,smoothstep(.16,.8,h)); float s=max(dot(d,uSunDir),0.); return c + uSunCol*(pow(s,6.)*.10+pow(s,40.)*.22); }`;
}

// mặt tiền vẽ bằng ảnh: ô kính xanh sáng đèn ban đêm
export function litFacade(m) {
  if (m.userData.lit) return; m.userData.lit = true; m.onBeforeCompile = s => {
    s.uniforms.uNight = U.uNight; s.fragmentShader = 'uniform float uNight;\n' + NOISE + rep(s.fragmentShader, 'emissivemap_fragment', 'float lf = smoothstep(.06,.16,diffuseColor.b-diffuseColor.r)*smoothstep(.3,.5,diffuseColor.b); totalEmissiveRadiance += vec3(1.,.6,.24)*lf*uNight*(.25+.55*vn2(vMapUv*vec2(9.,6.)));');
  }; m.customProgramCacheKey = () => 'facade'; m.needsUpdate = true;
}
