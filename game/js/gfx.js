// Đồ hoạ cấp cảnh: gộp vật tĩnh, trồng cỏ, giờ trong ngày, ánh sáng môi trường, đèn đêm, chim bướm, hậu kỳ.
import * as THREE from 'three';
import { G, U, pick, NOISE, batchMat, groundMat, litFacade } from './gfx_core.js';
import { sky as makeSky } from './build.js';

const HID = 5; // lớp chứa bản gốc đã gộp: không vẽ, nhưng vẫn bấm trúng được
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), M4 = new THREE.Matrix4(), N3 = new THREE.Matrix3(), C1 = new THREE.Color();

// ================= hình hộp vát cạnh: 24 đỉnh, pháp tuyến theo mặt nên cạnh trông bo tròn =================
function chamfer(w, h, d) {
  const b = Math.min(.045, Math.min(w, h, d) * .2), H = [w / 2, h / 2, d / 2], P = [], N = [], I = [], id = {};
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (const a of [-1, 1]) for (const c of [-1, 1]) {
    const p = [0, 0, 0], n = [0, 0, 0], u = (ax + 1) % 3, v = (ax + 2) % 3; p[ax] = s * H[ax]; p[u] = a * (H[u] - b); p[v] = c * (H[v] - b); n[ax] = s;
    const sg = [0, 0, 0]; sg[ax] = s; sg[u] = a; sg[v] = c; id[ax + ':' + sg.join()] = P.length / 3; P.push(...p); N.push(...n);
  }
  const at = (ax, x, y, z) => id[ax + ':' + [x, y, z].join()];
  const tri = (a, b2, c) => { // tự chọn chiều quay để mặt hướng ra ngoài
    const g = i => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), A = g(a), n = g(b2).sub(A).cross(g(c).sub(A)), m = g(a).add(g(b2)).add(g(c)); n.dot(m) >= 0 ? I.push(a, b2, c) : I.push(a, c, b2);
  };
  const S = [-1, 1];
  for (let ax = 0; ax < 3; ax++) for (const s of S) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => { const t = [0, 0, 0]; t[ax] = s; t[(ax + 1) % 3] = a; t[(ax + 2) % 3] = c; return at(ax, ...t); }); tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }
  for (let e = 0; e < 3; e++) { const u = (e + 1) % 3, v = (e + 2) % 3; for (const a of S) for (const c of S) { const k = z => { const t = [0, 0, 0]; t[e] = z; t[u] = a; t[v] = c; return t; }; const q = [at(u, ...k(-1)), at(u, ...k(1)), at(v, ...k(1)), at(v, ...k(-1))]; tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } }
  for (const x of S) for (const y of S) for (const z of S) tri(at(0, x, y, z), at(1, x, y, z), at(2, x, y, z));
  return { p: P, n: N, i: I };
}
const near = (a, b) => Math.abs(a - b) < 1e-4;
// lấy đỉnh/pháp tuyến/chỉ số từ hình gốc, nâng cấp hộp và trụ
function source(geo, flat, scl) {
  const q = geo.parameters, pa = geo.attributes.position, T = geo.type;
  if (T === 'BoxGeometry' && !G.lo && q && near(pa.getX(0), q.width / 2) && near(pa.getY(0), q.height / 2) && near(pa.getZ(0), q.depth / 2) && Math.min(q.width * scl.x, q.height * scl.y, q.depth * scl.z) > .035 && Math.max(q.width, q.height, q.depth) < 40) return chamfer(q.width, q.height, q.depth);
  if ((T === 'CylinderGeometry' || T === 'ConeGeometry') && q && q.radialSegments >= 6 && q.radialSegments < 20 && !q.openEnded && near(q.thetaLength, Math.PI * 2) && pa.count > 8) {
    const rt = T === 'ConeGeometry' ? 0 : q.radiusTop, rb = T === 'ConeGeometry' ? q.radius : q.radiusBottom, R = Math.max(rt, rb) * Math.max(scl.x, scl.z);
    if (near(pa.getX(0), 0) && near(pa.getY(0), q.height / 2) && near(pa.getZ(0), rt)) { const seg = G.lo || R < .05 ? q.radialSegments : pick(8, 14, 20); geo = new THREE.CylinderGeometry(rt, rb, q.height, seg, 1); return raw(geo); }
  }
  if (!flat || /Cylinder|Cone|Sphere|Capsule|Torus|Lathe/.test(T)) return raw(geo);
  // khối đa diện: pháp tuyến theo từng mặt
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.computeVertexNormals(); return raw(g);
}
const raw = g => ({ p: g.attributes.position.array, n: g.attributes.normal.array, i: g.index ? g.index.array : null });

// ================= gộp =================
let watch = null, lods = [];
const snap = o => [o.position.x, o.position.y, o.position.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.scale.z, +o.visible];
const same = (o, s) => o.position.x === s[0] && o.position.y === s[1] && o.position.z === s[2] && o.quaternion.x === s[3] && o.quaternion.y === s[4] && o.quaternion.z === s[5] && o.quaternion.w === s[6] && o.scale.x === s[7] && o.scale.y === s[8] && o.scale.z === s[9] && +o.visible === s[10];
const msnap = m => m.color ? m.color.getHex() + '|' + (m.emissive?.getHex() ?? 0) + '|' + (m.emissiveIntensity ?? 0) + '|' + m.opacity : '';

function batch(scene, W, P, t) {
  lods = []; const nodes = [], mats = new Map(), snaps = [], skip = o => o.isSprite || o.isLight || o.isInstancedMesh || o.userData.sky || o.userData.water || o.userData.far;
  const walk = o => { if (skip(o)) return; nodes.push(o); for (const c of o.children) walk(c); };
  for (const c of scene.children) walk(c);
  nodes.forEach(o => { snaps.push(snap(o)); if (o.isMesh && !Array.isArray(o.material)) { o.userData._m = o.material; if (!mats.has(o.material)) mats.set(o.material, msnap(o.material)); } });
  // chạy thử vài mốc thời gian để biết vật nào tự chuyển động
  const mover = new Set(nodes.filter(o => o.userData.mover)), hot = new Set(), pl = { x: P.x, z: P.z, yaw: P.yaw };
  for (const d of [.4, 1.7, 4.1, 7.3, 0]) { W.update(.016, t + d, pl); nodes.forEach((o, i) => { if (!same(o, snaps[i])) mover.add(o); if (o.userData._m && o.material !== o.userData._m) hot.add(o); }); for (const [m, s] of mats) if (msnap(m) !== s) hot.add(m); }
  for (const e of W.ias) if (e.kind === 'quest' || e.hidden) mover.add(e.obj);
  scene.updateMatrixWorld(true);

  const groups = new Map(), inst = new Map(), ranges = new Map(), statics = [];
  const inv = new Map(), CELL = 22;
  const visit = (o, anchor) => {
    if (skip(o)) return; if (mover.has(o)) anchor = o; else if (o.isMesh || o.children.length) statics.push(o);
    if (!o.visible && !mover.has(o)) return;
    if (o.isMesh && o.layers.mask === 1 && !hot.has(o) && !hot.has(o.material)) {
      const m = o.material, g = o.geometry, wp = V.setFromMatrixPosition(o.matrixWorld);
      if (g.userData.shared && !anchor) {
        const c = 44, k = g.uuid + (m.userData.shared ? m.type + m.side : m.uuid) + Math.floor(wp.x / c) + ',' + Math.floor(wp.z / c); let e = inst.get(k); if (!e) inst.set(k, (e = { g, m, L: [] })); e.L.push(o);
      } else if (m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && !m.map && !m.transparent && !m.emissiveMap && !m.vertexColors && !m.alphaTest && !m.normalMap && g.attributes.position && g.attributes.normal && !g.morphAttributes?.position) {
        if (!g.boundingSphere) g.computeBoundingSphere();
        const big = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > CELL;
        const cell = anchor ? anchor.uuid : big ? 'big' + o.uuid : Math.floor(wp.x / CELL) + ',' + Math.floor(wp.z / CELL), k = cell + '|' + m.side + '|' + +o.castShadow;
        let e = groups.get(k); if (!e) groups.set(k, (e = { anchor, side: m.side, cast: o.castShadow, L: [] })); e.L.push(o);
      }
    }
    for (const c of o.children) visit(c, anchor);
  };
  for (const c of [...scene.children]) visit(c, null);

  const S = new THREE.Vector3();
  for (const e of groups.values()) {
    if (e.L.length < 2 && e.anchor === e.L[0]) continue;
    const srcs = e.L.map(o => source(o.geometry, o.material.flatShading, S.setFromMatrixScale(o.matrixWorld)));
    let nv = 0, ni = 0; srcs.forEach(s => { nv += s.p.length / 3; ni += s.i ? s.i.length : s.p.length / 3; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), rm = new Uint8Array(nv * 4), em = new Uint8Array(nv * 4), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v = 0, q = 0; const im = e.anchor ? (inv.get(e.anchor) || (inv.set(e.anchor, e.anchor.matrixWorld.clone().invert()), inv.get(e.anchor))) : null;
    const geo = new THREE.BufferGeometry();
    e.L.forEach((o, k) => {
      const s = srcs[k], n = s.p.length / 3, m = o.material; M4.copy(o.matrixWorld); if (im) M4.premultiply(im); N3.getNormalMatrix(M4); const flip = M4.determinant() < 0, q0 = q;
      const r = Math.round(m.roughness * 255), mt = Math.round(m.metalness * 255), er = m.emissive.r * m.emissiveIntensity * 63.75, eg = m.emissive.g * m.emissiveIntensity * 63.75, eb = m.emissive.b * m.emissiveIntensity * 63.75, win = !e.anchor && m.metalness >= .2 && m.roughness <= .16 && m.color.b > .5 && m.color.b > m.color.r * 1.2 ? 255 : 0;
      for (let i = 0; i < n; i++) {
        V.set(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]).applyMatrix4(M4); V2.set(s.n[i * 3], s.n[i * 3 + 1], s.n[i * 3 + 2]).applyMatrix3(N3).normalize(); const a = (v + i) * 3, b = (v + i) * 4;
        pos[a] = V.x; pos[a + 1] = V.y; pos[a + 2] = V.z; nor[a] = V2.x; nor[a + 1] = V2.y; nor[a + 2] = V2.z; col[a] = m.color.r; col[a + 1] = m.color.g; col[a + 2] = m.color.b;
        rm[b] = r; rm[b + 1] = mt; em[b] = Math.min(255, er); em[b + 1] = Math.min(255, eg); em[b + 2] = Math.min(255, eb); em[b + 3] = win;
      }
      if (s.i) for (let i = 0; i < s.i.length; i += 3) { idx[q++] = v + s.i[i]; idx[q++] = v + s.i[i + (flip ? 2 : 1)]; idx[q++] = v + s.i[i + (flip ? 1 : 2)]; }
      else for (let i = 0; i < n; i += 3) { idx[q++] = v + i; idx[q++] = v + i + (flip ? 2 : 1); idx[q++] = v + i + (flip ? 1 : 2); }
      v += n; ranges.set(o, { geo, s: q0, n: q - q0 }); o.layers.set(HID);
    });
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aRM', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(rm, 4), 2, 0, true)); geo.setAttribute('aEm', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(em, 4), 4, 0, true));
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, batchMat(e.side, e.anchor ? 1 : 0)); mesh.castShadow = e.cast; mesh.receiveShadow = true; mesh.raycast = () => { }; mesh.userData.batch = true;
    (e.anchor || scene).add(mesh);
  }
  // cây, bụi: vẽ hàng loạt
  for (const e of inst.values()) {
    const im = new THREE.InstancedMesh(e.g, e.m.userData.shared && e.L[0].userData.tint !== undefined ? leafBase(e.m) : e.m, e.L.length); im.castShadow = im.receiveShadow = true; im.raycast = () => { }; im.userData.batch = true; im.userData.foliage = true;
    e.L.forEach((o, i) => { im.setMatrixAt(i, o.matrixWorld); const h = Math.sin(o.matrixWorld.elements[12] * 12.9 + o.matrixWorld.elements[14] * 78.2) * 43758.5; const f = .9 + (h - Math.floor(h)) * .22; C1.setRGB(f, f, f); if (o.userData.tint !== undefined) C1.multiply(new THREE.Color(o.userData.tint)); im.setColorAt(i, C1); ranges.set(o, { im, i }); o.layers.set(HID); });
    im.computeBoundingSphere(); scene.add(im); if (e.g.userData.far) { im.userData.lod = [e.g, e.g.userData.far]; lods.push(im); }
  }
  statics.forEach(o => (o.matrixAutoUpdate = false));
  watch = { L: statics, S: statics.map(snap), ranges, i: 0 };
}
const LB = new Map(); // bụi có màu riêng: màu nằm ở instanceColor, vật liệu để trắng
function leafBase(m) { const k = m.customProgramCacheKey(); if (!LB.has(k)) { const b = m.clone(); b.onBeforeCompile = m.onBeforeCompile; b.customProgramCacheKey = m.customProgramCacheKey; b.color.set(0xffffff); b.userData.shared = true; LB.set(k, b); } return LB.get(k); }
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
// vật đã gộp mà bỗng di chuyển, ẩn hoặc đổi vật liệu: trả về bản gốc
function evict(o) {
  o.traverse(m => {
    m.matrixAutoUpdate = true; const r = watch.ranges.get(m); if (!r) return; watch.ranges.delete(m); m.layers.set(0);
    if (r.im) { r.im.setMatrixAt(r.i, ZERO); r.im.instanceMatrix.needsUpdate = true; } else { r.geo.index.array.fill(0, r.s, r.s + r.n); r.geo.index.needsUpdate = true; }
  });
}
function patrol(n) {
  if (!watch) return; const { L, S } = watch;
  for (let k = 0; k < n && L.length; k++) { const i = (watch.i = (watch.i + 1) % L.length), o = L[i]; if (!o) continue; if (!same(o, S[i]) || (o.userData._m && o.material !== o.userData._m)) { evict(o); L[i] = null; } }
}

// ================= trồng cỏ và hoa trên mọi mặt đất xanh lộ thiên =================
let grass = null;
function plant(renderer, scene, W, ground) {
  grass = null; const dens = pick(0, 4.5, 11); if (!ground || !dens) return;
  const [bx0, bz0, bx1, bz1] = W.bounds, x0 = bx0 - 22, z0 = bz0 - 22, x1 = bx1 + 22, z1 = bz1 + 22, w = x1 - x0, d = z1 - z0, RW = 1024, RH = Math.round(RW * d / w);
  // ảnh chụp từ trên xuống: chỗ nào mặt đất lộ ra thì giữ màu, chỗ khác đen
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 1, 80); cam.position.set((x0 + x1) / 2, 45, (z0 + z1) / 2); cam.up.set(0, 0, -1); cam.lookAt(cam.position.x, 0, cam.position.z);
  const rt = new THREE.WebGLRenderTarget(RW, RH), bg = scene.background, sm = renderer.shadowMap.autoUpdate, hid = [];
  scene.traverse(o => { if (o.visible && (o.isSprite || o.userData.foliage || o.userData.far || o.userData.sky)) { hid.push(o); o.visible = false; } });
  const gv = ground.visible; ground.visible = false; scene.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide }); renderer.shadowMap.autoUpdate = false;
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); renderer.setRenderTarget(rt); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, cam);
  const gs = new THREE.Scene(), gm = new THREE.Mesh(ground.geometry, new THREE.MeshBasicMaterial({ vertexColors: true })); gm.matrixAutoUpdate = false; gm.matrix.copy(ground.matrixWorld); gs.add(gm);
  const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(gs, cam); renderer.autoClear = ac;
  const px = new Uint8Array(RW * RH * 4); renderer.readRenderTargetPixels(rt, 0, 0, RW, RH, px); renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); rt.dispose();
  scene.overrideMaterial = null; ground.visible = gv; renderer.shadowMap.autoUpdate = sm; hid.forEach(o => (o.visible = true)); scene.background = bg;
  const green = (x, z) => { const i = Math.floor((x - x0) / w * RW), j = Math.floor((z1 - z) / d * RH); if (i < 0 || j < 0 || i >= RW || j >= RH) return false; const k = (j * RW + i) * 4; return px[k + 1] > 12 && px[k + 1] > px[k] * 1.02 && px[k + 1] > px[k + 2] * 1.25; };
  // cao độ mặt đất: nội suy trên lưới PlaneGeometry
  const gp = ground.geometry.parameters, pa = ground.geometry.attributes.position, sx = gp.widthSegments, sz = gp.heightSegments, ox = ground.position.x, oz = ground.position.z, oy = ground.position.y;
  const hAt = (x, z) => { const u = ((x - ox) / gp.width + .5) * sx, v = ((z - oz) / gp.height + .5) * sz, i = Math.max(0, Math.min(sx - 1, Math.floor(u))), j = Math.max(0, Math.min(sz - 1, Math.floor(v))), fu = u - i, fv = v - j, Y = (a, b) => pa.getY(b * (sx + 1) + a), a = Y(i, j), b = Y(i + 1, j), c = Y(i, j + 1), e = Y(i + 1, j + 1); return oy + (fu + fv < 1 ? a + (b - a) * fu + (c - a) * fv : e + (c - e) * (1 - fu) + (b - e) * (1 - fv)); };
  // khóm cỏ: nhiều lá cong, thon về ngọn
  const B = pick(3, 4, 5), P = [], I = [], K = [];
  for (let b = 0; b < B; b++) { const a = b * 2.4, r = .03 + .055 * (b / B), bx = Math.cos(a) * r, bz = Math.sin(a) * r, t = a + 1.2, cx = Math.cos(t), cz = Math.sin(t), h = .2 + .13 * ((b * 7) % 5) / 5, ln = .05 + .05 * ((b * 3) % 4) / 4, wd = .017, i = P.length / 3; for (const [k, ww] of G.hi ? [[0, 1], [.5, .8], [1, 0]] : [[0, 1.3], [1, 0]]) { const y = h * k, l = ln * k * k, X = bx + Math.cos(a) * l, Z = bz + Math.sin(a) * l; if (ww) { P.push(X - cx * wd * ww, y, Z - cz * wd * ww, X + cx * wd * ww, y, Z + cz * wd * ww); K.push(k, k); } else { P.push(X, y, Z); K.push(k); } } G.hi ? I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4) : I.push(i, i + 1, i + 2); }
  const base = { p: new THREE.Float32BufferAttribute(P, 3), k: new THREE.Float32BufferAttribute(K, 1), n: new THREE.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => +(i % 3 === 1)), 3), i: I };
  const gmtl = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .9 });
  gmtl.onBeforeCompile = s => {
    for (const k in U) s.uniforms[k] = U[k];
    s.vertexShader = `attribute vec4 aO; attribute float aK; uniform float uTime, uWind; uniform vec3 uCam; varying float vK; varying vec3 vC;\n` + NOISE + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(sin(aO.w*40.)*.22,1.,cos(aO.w*40.)*.22));').replace('#include <begin_vertex>', `
      float an = fract(aO.w)*6.283, sc = .75+fract(aO.w*7.7)*.75, ca = cos(an), sa = sin(an); vec3 q = position*sc; vec3 transformed = vec3(q.x*ca-q.z*sa, q.y*(.6+vn2(aO.xz*.3)*.75), q.x*sa+q.z*ca);
      float dc = distance(aO.xz,uCam.xz); transformed.xz *= 1.+smoothstep(8.,30.,dc)*1.3; transformed *= 1.-smoothstep(${pick('20.,26.', '26.,34.', '40.,52.')},dc);
      float wn = vn2(aO.xz*.22+vec2(uTime*.75,uTime*.3)); transformed.xz += vec2(.9,.45)*(wn-.25)*aK*aK*.24*uWind + vec2(sin(uTime*3.+aO.x*4.),cos(uTime*2.6+aO.z*4.))*.012*aK;
      vec2 pd = aO.xz-uCam.xz; transformed.xz += normalize(pd+.001)*aK*.2*smoothstep(1.1,.2,length(pd)); transformed.y *= 1.-.45*smoothstep(.9,.15,length(pd));
      transformed += aO.xyz; vK = aK; vC = grassTone(aO.xz)*(.85+fract(aO.w*3.3)*.35);`);
    s.fragmentShader = 'varying float vK; varying vec3 vC;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vC*mix(.62,1.75,vK) + vec3(.05,.045,0.)*vK*vK;').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  gmtl.customProgramCacheKey = () => 'grass' + G.tier;
  const CS = 9, cells = [], g = new THREE.Group(), flowers = [];
  for (let cz = z0; cz < z1; cz += CS) for (let cx = x0; cx < x1; cx += CS) {
    const A = []; let ym = 0; const n = Math.round(CS * CS * dens);
    for (let i = 0; i < n; i++) { const x = cx + Math.random() * CS, z = cz + Math.random() * CS; if (!green(x, z) || !green(x + .14, z) || !green(x - .14, z) || !green(x, z + .14) || !green(x, z - .14)) continue; const y = hAt(x, z); ym += y; A.push(x, y, z, Math.random()); if (Math.random() < .022 && Math.sin(x * .5) + Math.sin(z * .43 + 1) > .5) flowers.push([x, y, z]); }
    if (A.length < 8) continue; const c = A.length / 4, geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', base.p); geo.setAttribute('aK', base.k); geo.setAttribute('normal', base.n); geo.setIndex(base.i); geo.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); geo.instanceCount = c;
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx + CS / 2, ym / c + .2, cz + CS / 2), CS * .75); const m = new THREE.Mesh(geo, gmtl); m.receiveShadow = true; m.raycast = () => { }; m.userData.far = true; g.add(m); cells.push({ m, x: cx + CS / 2, z: cz + CS / 2, n: c });
  }
  if (flowers.length) { // hoa dại
    const fg = new THREE.BufferGeometry(), FP = [], FC = [], FI = [], y = .36; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, b = a + .62, c = a - .62, k = FP.length / 3; FP.push(0, y, 0, Math.cos(c) * .06, y + .02, Math.sin(c) * .035, Math.cos(a) * .105, y + .03, Math.sin(a) * .062, Math.cos(b) * .06, y + .02, Math.sin(b) * .035); FC.push(.95, .75, .15, 1, 1, 1, 1, 1, 1, 1, 1, 1); FI.push(k, k + 2, k + 1, k, k + 3, k + 2); } { const k = FP.length / 3; FP.push(-.006, 0, 0, .006, 0, 0, 0, y, 0); for (let i = 0; i < 3; i++) FC.push(.15, .35, .08); FI.push(k, k + 1, k + 2); }
    fg.setAttribute('position', new THREE.Float32BufferAttribute(FP, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(FC, 3)); fg.setIndex(FI); fg.computeVertexNormals();
    const L = flowers.slice(0, pick(0, 260, 900)), im = new THREE.InstancedMesh(fg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), L.length), cl = [0xffffff, 0xffe26a, 0xff9ec4, 0xb9a2ff, 0xff7a5c].map(c => new THREE.Color(c)), qn = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    L.forEach(([x, yy, z], i) => { qn.setFromAxisAngle(Y, i); const s = 1 + (i % 5) * .16; im.setMatrixAt(i, M4.compose(V.set(x, yy, z), qn, V2.set(s, s, s))); im.setColorAt(i, cl[Math.floor((Math.sin(x * .21) + Math.sin(z * .17) + 2) * 1.24) % 5]); }); im.raycast = () => { }; g.add(im);
  }
  g.userData.far = true; scene.add(g); grass = { cells };
}
function thinGrass(P) {
  for (const im of lods) { const s = im.boundingSphere, d = Math.hypot(s.center.x - P.x, s.center.z - P.z) - s.radius, g = im.userData.lod[d > pick(0, 6, 12) ? 1 : 0]; if (im.geometry !== g) im.geometry = g; }
  if (!grass) return; const [a, b] = pick([8, 22], [8, 28], [9, 44]); for (const c of grass.cells) { const d = Math.hypot(c.x - P.x, c.z - P.z); c.m.visible = d < b + 7; c.m.geometry.instanceCount = Math.ceil(c.n * Math.max(.1, (1 - Math.min(1, Math.max(0, d - a) / (b - a))) ** 1.7)); } }

// ================= giờ trong ngày =================
const K = o => { for (const k of ['top', 'mid', 'hor', 'sun', 'sky', 'gnd', 'fog', 'cl', 'cs']) o[k] = new THREE.Color(o[k]); o.dir = new THREE.Vector3(...o.dir).normalize(); return o; };
const TOD = {
  dawn: K({ top: 0x4a82c8, mid: 0xa9c6e6, hor: 0xffd2b0, sun: 0xffd2a0, si: 2.5, sky: 0xcfdcf5, gnd: 0x8f8a5c, hi: .5, env: .72, fog: 0xe6d8d2, cl: 0xffeadb, cs: 0xb09fb8, dir: [.62, .34, -.6], night: .15, stars: 0, exp: 1.04, size: 1.6 }),
  day: K({ top: 0x2474d2, mid: 0x7cc0f2, hor: 0xdcefff, sun: 0xfff1d2, si: 3.3, sky: 0xd6ebff, gnd: 0x8a9a55, hi: .55, env: .78, fog: 0xbfd9ee, cl: 0xffffff, cs: 0xa3b8d4, dir: [.5, .66, -.6], night: 0, stars: 0, exp: 1.0, size: 1 }),
  sunset: K({ top: 0x3a4f9c, mid: 0xe08a78, hor: 0xffb45e, sun: 0xffa050, si: 3.3, sky: 0xe6b8c0, gnd: 0x8a6a48, hi: .5, env: .66, fog: 0xf0b48c, cl: 0xffc9a0, cs: 0x8a5a8c, dir: [.66, .24, -.55], night: .45, stars: .12, exp: 1.04, size: 2.6 }),
  night: K({ top: 0x060d2c, mid: 0x12265a, hor: 0x2c4a84, sun: 0x9db8ff, si: .95, sky: 0x5a78c8, gnd: 0x2a3650, hi: .75, env: .9, fog: 0x1d3160, cl: 0x33487e, cs: 0x141f48, dir: [.42, .7, -.5], night: 1, stars: 1, exp: 1.3, size: 1.2 }),
};
const CYC = [['day', 0], ['day', .52], ['sunset', .62], ['sunset', .69], ['night', .77], ['night', .9], ['dawn', .96], ['day', 1]];
const cur = K({ top: 0, mid: 0, hor: 0, sun: 0, sky: 0, gnd: 0, fog: 0, cl: 0, cs: 0, dir: [0, 1, 0] });
function todMix(mode, ph) {
  let a = TOD[mode] || TOD.day, b = a, k = 0;
  if (mode === 'auto') { let i = 0; while (i < CYC.length - 2 && ph > CYC[i + 1][1]) i++; a = TOD[CYC[i][0]]; b = TOD[CYC[i + 1][0]]; k = (ph - CYC[i][1]) / (CYC[i + 1][1] - CYC[i][1]); k = k * k * (3 - 2 * k); }
  for (const c of ['top', 'mid', 'hor', 'sun', 'sky', 'gnd', 'fog', 'cl', 'cs']) cur[c].copy(a[c]).lerp(b[c], k); for (const n of ['si', 'hi', 'env', 'night', 'stars', 'exp', 'size']) cur[n] = a[n] + (b[n] - a[n]) * k; cur.dir.copy(a.dir).lerp(b.dir, k).normalize(); return cur;
}

// ================= hậu kỳ (mức Cao): bóng tiếp xúc, quầng sáng, tia nắng, chỉnh màu =================
const FSV = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy,0.,1.); }';
function makePost(renderer, scene, camera) {
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; const qs = new THREE.Scene(); qs.add(q); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const RT = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o }), main = RT({ depthBuffer: true, samples: 4 }); main.depthTexture = new THREE.DepthTexture(4, 4); main.depthTexture.type = THREE.UnsignedIntType;
  const ao = RT({ type: THREE.UnsignedByteType }), ao2 = RT({ type: THREE.UnsignedByteType }), ray = RT(), dn = [RT(), RT(), RT(), RT(), RT()], up = [RT(), RT(), RT(), RT()];
  const SM = (u, f) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), vertexShader: FSV, fragmentShader: 'varying vec2 vU;\n' + f, depthTest: false, depthWrite: false, toneMapped: false });
  const px = () => new THREE.Vector2();
  const mAO = SM({ tD: null, pI: new THREE.Matrix4(), res: px(), pj: px() }, `uniform sampler2D tD; uniform mat4 pI; uniform vec2 res, pj;
    vec3 vp(vec2 u){ float d = textureLod(tD,u,0.).x; vec4 p = pI*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w; }
    void main(){ vec3 p = vp(vU); if(p.z<-90.){ gl_FragColor=vec4(1.); return; } vec2 e = 1./res;
      vec3 l=vp(vU-vec2(e.x,0.)), r=vp(vU+vec2(e.x,0.)), b=vp(vU-vec2(0.,e.y)), t=vp(vU+vec2(0.,e.y));
      vec3 dx = abs(l.z-p.z)<abs(r.z-p.z)? p-l : r-p, dy = abs(b.z-p.z)<abs(t.z-p.z)? p-b : t-p; vec3 n = normalize(cross(dx,dy));
      float rn = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283, o=0.; float R = .55;
      for(int i=0;i<12;i++){ float k=(float(i)+.5)/12., a=rn+float(i)*2.39996; vec2 uv = vU+vec2(cos(a),sin(a))*sqrt(k)*R*pj/max(-p.z,2.6)*.5; vec3 v = vp(uv)-p; float d2=dot(v,v); o += max(dot(v,n)-.012-.0015*(-p.z),0.)/(d2+.02)*smoothstep(R*R*2.2,0.,d2); }
      o = clamp(1.-o*R*2.1/12.*2.4*smoothstep(.3,2.2,-p.z),0.,1.); gl_FragColor = vec4(mix(o,1.,smoothstep(35.,90.,-p.z)), clamp(-p.z/90.,0.,1.),0.,1.); }`);
  const mBl = SM({ t: null, d: px() }, `uniform sampler2D t; uniform vec2 d; void main(){ vec2 c = texture2D(t,vU).xy; float s=c.x, w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 q = textureLod(t,vU+d*float(i),0.).xy; float k = exp(-abs(q.y-c.y)*c.y*600./(c.y*c.y*90.+.05))*(1.-abs(float(i))*.18); s+=q.x*k; w+=k; } gl_FragColor=vec4(s/w,c.y,0.,1.); }`);
  const mDn = SM({ t: null, e: px(), th: 0 }, `uniform sampler2D t; uniform vec2 e; uniform float th; void main(){ vec3 c = texture2D(t,vU).rgb*4.; c+=texture2D(t,vU+e*vec2(-1,-1)).rgb+texture2D(t,vU+e*vec2(1,-1)).rgb+texture2D(t,vU+e*vec2(-1,1)).rgb+texture2D(t,vU+e*vec2(1,1)).rgb; c/=8.; if(th>0.){ c=min(c,vec3(12.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(th*.75,th*1.6,l); } gl_FragColor=vec4(c,1.); }`);
  const mUp = SM({ t: null, b: null, e: px() }, `uniform sampler2D t, b; uniform vec2 e; void main(){ vec3 c=vec3(0.); c+=texture2D(t,vU+e*vec2(-1,0)).rgb*2.+texture2D(t,vU+e*vec2(1,0)).rgb*2.+texture2D(t,vU+e*vec2(0,1)).rgb*2.+texture2D(t,vU+e*vec2(0,-1)).rgb*2.; c+=texture2D(t,vU+e*vec2(-1,-1)).rgb+texture2D(t,vU+e*vec2(1,-1)).rgb+texture2D(t,vU+e*vec2(-1,1)).rgb+texture2D(t,vU+e*vec2(1,1)).rgb; gl_FragColor=vec4(c/12.*.8+texture2D(b,vU).rgb,1.); }`);
  const mRay = SM({ t: null, tD: null, sp: new THREE.Vector3(), col: new THREE.Color(), asp: 1 }, `uniform sampler2D t, tD; uniform vec3 sp, col; uniform float asp; void main(){ vec2 d=(sp.xy-vU)/22.*.85; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583)))); vec2 u=vU+d*j; float s=0., w=1.; for(int i=0;i<22;i++){ float sky=step(.99999,textureLod(tD,u,0.).x); float r=length((u-sp.xy)*vec2(asp,1.)); s+=sky*w*smoothstep(.55,.0,r); w*=.955; u+=d; } gl_FragColor=vec4(col*s/22.*sp.z,1.); }`);
  const eye = RT(), mEye = SM({ t: null, k: 1 }, `uniform sampler2D t; uniform float k; void main(){ float s=0., w=0.; for(int y=0;y<6;y++) for(int x=0;x<10;x++){ vec2 u=(vec2(float(x),float(y))+.5)/vec2(10.,6.); float g=1.-.5*length(u-.5); s+=log2(max(dot(textureLod(t,u,0.).rgb,vec3(.3,.6,.1)),.004))*g; w+=g; } gl_FragColor=vec4(vec3(exp2(s/w)),k); }`); mEye.transparent = true; let eyeT = 0;
  const mOut = SM({ tE: null, t: null, tA: null, tB: null, tR: null, ex: 1, tm: 0, ng: 0 }, `uniform sampler2D t, tA, tB, tR, tE; uniform float ex, tm, ng;
    vec3 neutral(vec3 c){ float sc=.76, ds=.15; float x=min(c.r,min(c.g,c.b)), o=x<.08? x-6.25*x*x : .04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<sc) return c; float d=1.-sc, np=1.-d*d/(p+d-sc); c*=np/p; float g=1.-1./(ds*(p-np)+1.); return mix(c,vec3(np),g); }
    void main(){ vec3 c = texture2D(t,vU).rgb; float a = texture2D(tA,vU).x; float l0 = dot(c,vec3(.3,.6,.1)); c *= mix(vec3(1.), mix(vec3(.30,.26,.36),vec3(1.),a), 1.-smoothstep(1.,3.,l0)); c += texture2D(tB,vU).rgb*.105 + texture2D(tR,vU).rgb; float av = texture2D(tE,vec2(.5)).x; c = neutral(c*ex*clamp(pow(mix(.27,.1,ng)/max(av,.01),.6), .94, mix(1.55,1.3,ng)));
      float l = dot(c,vec3(.2126,.7152,.0722)); c = mix(vec3(l),c,1.12); c = mix(c, c*c*(3.-2.*c), .22); c += (vec3(.012,.006,-.008)*l + vec3(-.004,.0,.012)*(1.-l))*(1.-ng);
      vec2 v=(vU-.5)*vec2(1.05,.9); c *= 1.-dot(v,v)*.42; c = mix(c*12.92, 1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055, step(.0031308,c)); c += (fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5)/255.; gl_FragColor=vec4(c,1.); }`);
  const pass = (m, to) => { q.material = m; renderer.setRenderTarget(to); renderer.render(qs, qc); };
  let W = 0, H = 0; const sp = new THREE.Vector3();
  return {
    size(w, h) { W = w; H = h; eye.setSize(1, 1); eyeT = 0; main.setSize(w, h); const a = w >> 1, b = h >> 1; ao.setSize(a, b); ao2.setSize(a, b); ray.setSize(w >> 2, h >> 2); dn.forEach((r, i) => r.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); up.forEach((r, i) => r.setSize(dn[i].width, dn[i].height)); },
    render() {
      const sm = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(main); renderer.render(scene, camera); renderer.shadowMap.autoUpdate = false;
      mAO.uniforms.tD.value = main.depthTexture; mAO.uniforms.pI.value.copy(camera.projectionMatrixInverse); mAO.uniforms.res.value.set(W, H); mAO.uniforms.pj.value.set(camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]); pass(mAO, ao);
      mBl.uniforms.t.value = ao.texture; mBl.uniforms.d.value.set(1 / ao.width, 0); pass(mBl, ao2); mBl.uniforms.t.value = ao2.texture; mBl.uniforms.d.value.set(0, 1 / ao.height); pass(mBl, ao);
      let src = main; dn.forEach((r, i) => { mDn.uniforms.t.value = src.texture; mDn.uniforms.e.value.set(1 / src.width, 1 / src.height); mDn.uniforms.th.value = i ? 0 : 1.15; pass(mDn, r); src = r; });
      for (let i = 3; i >= 0; i--) { mUp.uniforms.t.value = (i === 3 ? dn[4] : up[i + 1]).texture; mUp.uniforms.b.value = dn[i].texture; const o = i === 3 ? dn[4] : up[i + 1]; mUp.uniforms.e.value.set(1 / o.width, 1 / o.height); pass(mUp, up[i]); }
      sp.copy(U.uSunDir.value).multiplyScalar(300).add(camera.position).project(camera); const vis = sp.z < 1 ? Math.max(0, 1 - Math.max(Math.abs(sp.x), Math.abs(sp.y)) * .55) : 0;
      if (vis > 0) { const u = mRay.uniforms; u.tD.value = main.depthTexture; u.sp.value.set(sp.x * .5 + .5, sp.y * .5 + .5, vis); u.col.value.copy(U.uSunCol.value).multiplyScalar(.5 * (1 - U.uNight.value * .75)); u.asp.value = W / H; pass(mRay, ray); } else { renderer.setRenderTarget(ray); renderer.clear(); }
      const nw = performance.now(), ac = renderer.autoClear; mEye.uniforms.t.value = dn[1].texture; mEye.uniforms.k.value = eyeT ? Math.min(1, (nw - eyeT) / 700) : 1; eyeT = nw; renderer.autoClear = false; pass(mEye, eye); renderer.autoClear = ac;
      const o = mOut.uniforms; o.tE.value = eye.texture; o.t.value = main.texture; o.tA.value = ao.texture; o.tB.value = up[0].texture; o.tR.value = ray.texture; o.ex.value = renderer.toneMappingExposure; o.ng.value = U.uNight.value; pass(mOut, null);
      renderer.shadowMap.autoUpdate = sm; renderer.toneMapping = tm;
    },
    dispose() { [main, ao, ao2, ray, eye, ...dn, ...up].forEach(r => r.dispose()); main.depthTexture.dispose(); },
  };
}

// ================= sinh vật và hạt trong không khí =================
function makeLife(scene, W, P) {
  const g = new THREE.Group(); g.userData.far = true; scene.add(g);
  const flap = (n, color, geoF, vs, extra = {}) => { const geo = geoF(), im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, ...extra }), n); im.material.onBeforeCompile = s => { s.uniforms.uTime = U.uTime; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float fi = instanceMatrix[3].x*.7+float(gl_InstanceID)*2.1;' + vs); }; im.material.customProgramCacheKey = () => 'flap' + vs.length; im.frustumCulled = false; im.raycast = () => { }; g.add(im); return im; };
  const wing = (s, l) => () => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, l, 0, 0, -l, s, 0, -l * .4, 0, 0, l, -s, 0, -l * .4, 0, 0, -l, s, 0, -l * .4, 0, 0, -l, s * 2, 0, -l * 1.2, -s, 0, -l * .4, -s * 2, 0, -l * 1.2, 0, 0, -l], 3)); b.computeVertexNormals(); return b; };
  const nb = pick(8, 14, 24), birds = flap(nb, 0x3d4654, wing(.28, .24), 'transformed.y += abs(position.x)*sin(uTime*9.+fi)*.75;'), BD = Array.from({ length: nb }, (_, i) => ({ f: i % 3, a: (i / 3 | 0), r: Math.random(), h: Math.random() }));
  const nf = pick(0, 8, 16), sp = (W.spots || []).slice(0, 12).map(s => [s.x, s.z]), but = nf ? flap(nf, 0xffffff, () => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .03, .07, 0, .06, .06, 0, -.02, 0, 0, .03, .06, 0, -.02, 0, 0, -.03, .06, 0, -.02, .045, 0, -.065, 0, 0, -.03, 0, 0, .03, -.06, 0, -.02, -.07, 0, .06, 0, 0, .03, 0, 0, -.03, -.06, 0, -.02, -.06, 0, -.02, 0, 0, -.03, -.045, 0, -.065], 3)); b.computeVertexNormals(); return b; }, 'float bf = sin(uTime*16.+fi*3.)*1.1; transformed.y += abs(position.x)*sin(bf)*1.; transformed.x *= abs(cos(bf))*.9+.1;', { emissive: 0x222222 }) : null;
  if (but) for (let i = 0; i < nf; i++) but.setColorAt(i, C1.set([0xffd84a, 0xff8a4a, 0x8ac6ff, 0xffffff, 0xff9ecf][i % 5]));
  // phấn hoa ban ngày, đom đóm ban đêm: luôn bao quanh người chơi
  const np = pick(0, 70, 170); let pts = null;
  if (np) {
    const pg = new THREE.BufferGeometry(), A = new Float32Array(np * 3).map(Math.random); pg.setAttribute('position', new THREE.BufferAttribute(A, 3));
    pts = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, px: { value: innerHeight } },
      vertexShader: `uniform float uTime, px; uniform vec3 uCam; uniform float uNight; varying float vA; void main(){ vec3 b = vec3(22.,mix(7.,3.2,uNight),22.); vec3 q = position*b + vec3(sin(uTime*.23+position.y*20.)*1.4+uTime*.25, sin(uTime*.4+position.x*30.)*.5, cos(uTime*.19+position.x*17.)*1.3); q.xz = mod(q.xz-uCam.xz, b.xz)-b.xz*.5+uCam.xz; q.y = mod(q.y,b.y)+.25;
        vec4 mv = viewMatrix*vec4(q,1.); float d=-mv.z; vA = smoothstep(11.,6.,d)*smoothstep(.4,1.4,d)*mix(.22, pow(max(0.,sin(uTime*(1.1+position.z)+position.x*50.)),2.)*1.3, uNight); gl_Position = projectionMatrix*mv; gl_PointSize = px*mix(.012,.05,uNight)/d*(.7+position.z*.6); }`,
      fragmentShader: `uniform float uNight; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=mix(smoothstep(1.,.2,r), smoothstep(1.,0.,r)*.35+smoothstep(.35,.1,r), uNight); gl_FragColor=vec4(mix(vec3(1.,.95,.75),vec3(1.4,1.7,.4),uNight)*a*vA,1.);\n#include <colorspace_fragment>\n}` }));
    pts.frustumCulled = false; pts.raycast = () => { }; g.add(pts);
  }
  const qn = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), sc = new THREE.Vector3();
  return (t, pl) => {
    const nt = U.uNight.value; birds.visible = nt < .7;
    if (birds.visible) for (let i = 0; i < nb; i++) { const b = BD[i], w = t * .055 + b.f * 2.1 + b.a * .028 * (b.a % 2 ? 1 : -1), R = 42 + b.f * 16 + b.a * 1.1, x = Math.cos(w) * R, z = Math.sin(w) * R * .8; e.set(0, -w, -.25); birds.setMatrixAt(i, M4.compose(V.set(x, 24 + b.f * 7 + Math.sin(t * .4 + b.r * 6) * 1.2 + b.h * 2, z), qn.setFromEuler(e), sc.set(1.5, 1.5, 1.5))); } birds.instanceMatrix.needsUpdate = true;
    if (but) { but.visible = nt < .5; if (but.visible) for (let i = 0; i < nf; i++) { const c = sp[i % sp.length] || [0, 0], a = t * (.35 + (i % 4) * .07) + i * 1.9, x = c[0] + Math.cos(a) * 1.6 + Math.sin(a * 2.3) * .7, z = c[1] + Math.sin(a * 1.2) * 1.6 + 1; e.set(.3, -a * 1.1 - 1.5, 0); but.setMatrixAt(i, M4.compose(V.set(x, .8 + Math.sin(a * 3.1) * .3 + Math.sin(t * 7 + i) * .05, z), qn.setFromEuler(e), one)); } but.instanceMatrix.needsUpdate = true; }
  };
}

// ================= bộ điều khiển =================
export function makeGfx(renderer, scene, camera, { hemi, sun }, opts) {
  const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(); envScene.add(makeSky(true)); let envRT = null, envT = -1e9, envKey = '';
  const lights = Array.from({ length: 4 }, () => { const l = new THREE.PointLight(0xffc27a, 0, 13, 1.5); l.position.y = -50; return l; });
  let post = null, life = null, lamps = [], tick = 0, W = null, P = null, auto = false, fps = { t: 0, n: 0, bad: 0 }, scale = 1, phase = 0, mode = 'day', noPost = false;
  const g = {
    tod: 'day', lights, get mode() { return mode; },
    config(o) { mode = o.tod || 'auto'; auto = (o.gfx || 'auto') === 'auto'; G.tier = auto ? (opts.touch ? 'mid' : 'high') : o.gfx; noPost = false; scale = 1; fps = { t: 0, n: 0, bad: 0, warm: 1 };
      if (auto) try { const m = JSON.parse(localStorage.getItem('mb_gfx') || 'null'); if (m) { noPost = !!m.noPost; scale = Math.min(1, Math.max(.6, +m.scale || 1)); } } catch { } else try { localStorage.removeItem('mb_gfx'); } catch { }
      g.applyTier(); },
    applyTier() {
      const hi = G.hi, sz = pick(1024, 2048, 3072), rg = pick(30, 34, 40); renderer.toneMapping = THREE.NeutralToneMapping; if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); sun.shadow.map?.dispose(); sun.shadow.map = null; }
      Object.assign(sun.shadow.camera, { left: -rg, right: rg, top: rg, bottom: -rg, near: 1, far: 190 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = hi ? 2.2 : 1.6;
      if (post) { post.dispose(); post = null; } if (hi && !noPost) post = makePost(renderer, scene, camera); g.resize();
    },
    resize() { const dpr = Math.min(devicePixelRatio, pick(1.25, opts.touch ? 1.5 : 1.75, opts.touch ? 1.6 : 1.75)) * scale; renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight); post?.size(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr)); },
    // gọi sau khi dựng xong cảnh của một vùng
    region(w, p) {
      W = w; P = p; const t = performance.now() / 1000; let ground = null; lamps = [];
      for (const o of scene.children) if (o.isMesh && o.material.isMeshLambertMaterial && o.material.vertexColors && o.geometry.type === 'PlaneGeometry') ground = o;
      if (ground) { ground.material.dispose(); ground.material = groundMat(); ground.geometry.computeVertexNormals(); ground.userData.far = true; }
      scene.traverse(o => { const q = o.geometry?.parameters; if (o.isMesh && o.material.map && o.material.isMeshStandardMaterial && !o.material.transparent && !o.material.emissiveMap && q && ((o.geometry.type === 'PlaneGeometry' && q.width * q.height > 14 && q.height > 2.2 && Math.abs(o.rotation.x) < .1) || (o.geometry.type === 'BoxGeometry' && q.height > 3))) litFacade(o.material); });
      batch(scene, W, P, t); scene.updateMatrixWorld(true);
      scene.traverse(o => { if (o.userData.lamp) lamps.push(new THREE.Vector3(...o.userData.lamp).applyMatrix4(o.matrixWorld)); });
      plant(renderer, scene, W, ground); scene.add(makeSky()); life = makeLife(scene, W, P); envT = -1e9; envKey = ''; g.sky(0, true); thinGrass(P); fps.t = fps.n = fps.bad = 0; fps.warm = 1;
    },
    sky(dt, force) {
      phase = (phase + dt / 900) % 1; const c = todMix(mode, phase), n = c.night;
      U.uTop.value.copy(c.top); U.uMid.value.copy(c.mid); U.uHor.value.copy(c.hor); U.uCloud.value.copy(c.cl); U.uCloudSh.value.copy(c.cs); U.uSunDir.value.copy(c.dir); U.uSunCol.value.copy(c.sun).multiplyScalar(1 - n * .72); U.uNight.value = n; U.uGlow.value = 1 + n * 1.6; U.uStars.value = c.stars; U.uSunSize.value = c.size;
      hemi.color.copy(c.sky); hemi.groundColor.copy(c.gnd); hemi.intensity = c.hi * (G.lo ? 2.7 : 1); sun.color.copy(c.sun); sun.intensity = c.si; scene.fog.color.copy(c.fog); renderer.toneMappingExposure = c.exp; scene.environmentIntensity = c.env;
      const now = performance.now(), key = mode + (mode === 'auto' ? Math.floor(phase * 240) : '');
      if (G.lo) scene.environment = null; else if (force || (key !== envKey && now - envT > 3000)) { envT = now; envKey = key; const o = envRT; envRT = pm.fromScene(envScene, 0, .1, 1000); scene.environment = envRT.texture; o?.dispose(); }
    },
    update(dt, t, pl) {
      U.uTime.value = t; U.uCam.value.copy(camera.position); U.uWind.value = .8 + Math.sin(t * .13) * .35; g.sky(dt); patrol(260); life?.(t, pl);
      if ((tick += dt) > .3) {
        tick = 0; thinGrass(pl); const n = U.uNight.value; const L = n > .05 ? lamps.map(p => [p, (p.x - pl.x) ** 2 + (p.z - pl.z) ** 2]).sort((a, b) => a[1] - b[1]) : [];
        lights.forEach((l, i) => { if (!i) return; if (L[i - 1] && i < pick(2, 3, 4)) { l.position.copy(L[i - 1][0]); l.intensity = 26 * n; } else l.intensity = 0; });
      }
      lights[0].position.copy(camera.position).y += .35; lights[0].intensity = 2.6 * U.uNight.value; lights[0].distance = 9; // ánh sáng dịu quanh người chơi để ban đêm vẫn thấy mặt người
      // mặt trời đi theo người chơi, bám lưới điểm bóng để bóng không rung
      const s = sun.shadow.camera, tx = (s.right - s.left) / sun.shadow.mapSize.x, fx = -Math.sin(pl.yaw) * 14, fz = -Math.cos(pl.yaw) * 14;
      const D = U.uSunDir.value, r = V.set(D.z, 0, -D.x).normalize(), u = V2.crossVectors(D, r).normalize(); let a = r.x * (pl.x + fx) + r.z * (pl.z + fz), b = u.x * (pl.x + fx) + u.z * (pl.z + fz), c = D.x * (pl.x + fx) + D.z * (pl.z + fz); a = Math.round(a / tx) * tx; b = Math.round(b / tx) * tx;
      sun.target.position.set(r.x * a + u.x * b + D.x * c, u.y * b + D.y * c, r.z * a + u.z * b + D.z * c); sun.position.copy(sun.target.position).addScaledVector(D, 90);
      // tự hạ độ nét khi máy yếu
      const nw = performance.now();
      if (auto && dt > 0 && document.visibilityState === 'visible' && nw - (fps.last || 0) < 400) {
        fps.t += nw - fps.last; fps.n++;
        if (fps.t > 2500) {
          const f = fps.n / fps.t * 1000; fps.bad = f < 38 ? fps.bad + 1 : 0; fps.t = fps.n = 0;
          if (fps.warm > 0) fps.warm--; else if (f < 27 || fps.bad >= 2) {
            fps.bad = 0; if (post && (f < 27 || scale < .9)) { noPost = true; scale = 1; g.applyTier(); } else if (scale > .62) { scale *= .84; g.resize(); }
            try { localStorage.setItem('mb_gfx', JSON.stringify({ noPost, scale })); } catch { }
          }
        }
      }
      fps.last = nw;
    },
    render() { post ? post.render() : renderer.render(scene, camera); },
    setTod(m) { mode = m; g.sky(0, true); },
    info: () => ({ tier: G.tier, post: !!post, scale, batches: scene.children.filter(o => o.userData.batch).length, evicted: watch?.L.filter(x => !x).length, lamps: lamps.length, grass: grass?.cells.reduce((s, c) => s + c.n, 0) }),
  };
  return g;
}
