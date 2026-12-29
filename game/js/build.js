// Bộ dựng hình low-poly bằng code: nhà, cây, người, thú, biển hiệu, đồ vật, trời, nước, cỏ.
import * as THREE from 'three';
import { G, U, pick, NOISE, leafMat, skyFns } from './gfx_core.js';

const MATS = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!MATS.has(k)) MATS.set(k, new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.85, metalness: o.m ?? 0, flatShading: o.flat ?? true, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide }));
  return MATS.get(k);
}
export function sh(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }
export function box(w, h, d, color, x = 0, y = 0, z = 0, o) {
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : mat(color, o)));
  m.position.set(x, y, z); return m;
}
export function cyl(rt, rb, h, color, seg = 8, o) {
  return sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'object' ? color : mat(color, o)));
}
export function ball(r, color, seg = 1, o) {
  return sh(new THREE.Mesh(new THREE.IcosahedronGeometry(r, seg), typeof color === 'object' ? color : mat(color, o)));
}
export function sphere(r, color, ws = 12, hs = 10, o) {
  return sh(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), typeof color === 'object' ? color : mat(color, { flat: false, ...o })));
}
export function capsule(r, len, color, o) {
  return sh(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), typeof color === 'object' ? color : mat(color, { flat: false, ...o })));
}
const at = (m, x, y, z) => (m.position.set(x, y, z), m);

// mái nhà hình lăng trụ tam giác (đỉnh chạy theo trục x)
function prism(w, h, d, color) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.lineTo(-d / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
  return sh(new THREE.Mesh(g, mat(color)));
}

// ---------- chữ trên canvas ----------
export function textTex(lines, o = {}) {
  const W = o.w || 512, H = o.h || 256, c = document.createElement('canvas');
  c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = o.bg || '#2f6b3a'; g.fillRect(0, 0, W, H);
  if (o.border !== false) { g.strokeStyle = o.bd || 'rgba(255,255,255,.9)'; g.lineWidth = W * 0.02; g.strokeRect(W * .03, H * .05, W * .94, H * .9); }
  g.fillStyle = o.fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = Array.isArray(lines) ? lines : [lines];
  const fs = o.fs || Math.min(H / (L.length + 0.6), W / Math.max(...L.map(l => l.length)) * 1.7);
  L.forEach((l, i) => { g.font = `${i === 0 && o.first ? o.first : 800} ${i === 0 ? fs : fs * 0.62}px "Baloo 2", "Be Vietnam Pro", sans-serif`; g.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * fs * (i === 0 ? 1 : .95)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function panel(w, h, tex) {
  return sh(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 })), false, true);
}

// biển hiệu trên cột
export function signPost(text, o = {}) {
  const g = new THREE.Group(), w = o.w || 1.6, h = o.h || .8, y = o.y || 1.9;
  g.add(at(cyl(.05, .05, y + h / 2, o.pole || 0x6b4a2e, 6), 0, (y + h / 2) / 2, 0));
  if (o.two) g.add(at(cyl(.05, .05, y + h / 2, o.pole || 0x6b4a2e, 6), w * .4, (y + h / 2) / 2, 0)), g.children[0].position.x = -w * .4;
  const board = box(w + .08, h + .08, .06, o.frame || 0x5a3b22, 0, y, 0); g.add(board);
  const tex = textTex(text, { bg: o.bg, fg: o.fg, w: 512, h: Math.round(512 * h / w), fs: o.fs, bd: o.bd });
  const f = panel(w, h, tex); f.position.set(0, y, .035); g.add(f);
  if (o.back !== false) { const b = panel(w, h, tex); b.position.set(0, y, -.035); b.rotation.y = Math.PI; g.add(b); }
  return g;
}

// ---------- nhà ----------
// Nhà quay mặt (cửa) về phía +z. Trả về group; collider tính ở world.js.
export function house(o) {
  const g = new THREE.Group(), { w, d } = o, h = o.h || 3.2;
  const wall = o.wall, trim = o.trim || 0xfdf6ea;
  g.add(box(w + .3, .4, d + .3, 0x9b9188, 0, .2, 0));                  // móng
  g.add(box(w, h, d, wall, 0, .4 + h / 2, 0));                          // thân
  // ván ngang trang trí
  for (let i = 1; i < 6; i++) g.add(box(w + .04, .04, d + .04, o.siding || shade(wall, -.08), 0, .4 + h * i / 6, 0));
  const roof = prism(w + .8, o.rh || 1.9, d + 1.0, o.roof); roof.position.y = .4 + h; g.add(roof);
  g.add(box(w + .9, .14, .2, trim, 0, .4 + h, d / 2 + .5));            // máng xối trước
  if (o.chimney !== false) g.add(box(.7, 1.8, .7, o.chim || 0x9a4b3a, w * .28, .4 + h + 1.1, -d * .15));
  // cửa
  const dx = o.doorX ?? 0;
  g.add(box(1.25, 2.25, .12, trim, dx, .4 + 1.12, d / 2 + .02));
  const door = box(1.0, 2.05, .14, o.door || 0xb8432f, dx, .4 + 1.03, d / 2 + .04); g.add(door);
  g.add(at(sphere(.05, 0xe8c15a, 8, 6, { m: .8, r: .3 }), dx + .35, .4 + 1.05, d / 2 + .14));
  // cửa sổ
  const winY = .4 + h * .55;
  for (const wx of (o.wins || [-w * .3, w * .3])) window1(g, wx, winY, d / 2 + .03, 0, trim, o.glow);
  for (const s of [-1, 1]) window1(g, s * (w / 2 + .03), winY, 0, s * Math.PI / 2, trim, o.glow);
  // sống mái, viền đầu hồi, bồn hoa dưới cửa sổ
  g.add(box(w + .95, .16, .26, shade(o.roof, -.1), 0, .4 + h + (o.rh || 1.9) + .02, 0));
  { const rh = o.rh || 1.9, hd = (d + 1.0) / 2, L = Math.hypot(rh, hd), an = Math.atan2(rh, hd); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const b = box(.14, .2, L + .1, trim, sx * (w / 2 + .42), .4 + h + rh / 2 + .02, sz * hd / 2); b.rotation.x = sz * an; g.add(b); }
    for (let i = 1; i < 6; i++) for (const sz of [-1, 1]) { const f = i / 6, b = box(w + .82, .05, .09, shade(o.roof, -.07), 0, .4 + h + rh * (1 - f) + .03, sz * hd * f); b.rotation.x = sz * an; g.add(b); } }
  for (const wx of (o.wins || [-w * .3, w * .3])) { g.add(box(1.2, .2, .28, 0x8a5a36, wx, winY - .82, d / 2 + .2)); for (let i = 0; i < 7; i++) { g.add(at(sphere(.075, [0xf28bb3, 0xf2c230, 0xe8513b, 0xfdf6ea][(i + Math.round(w)) % 4], 7, 5), wx - .48 + i * .16, winY - .66 + (i % 2) * .05, d / 2 + .22)); g.add(at(sphere(.08, 0x4f8c36, 7, 5), wx - .42 + i * .15, winY - .72, d / 2 + .2)); } for (const s of [-1, 1]) g.add(box(.3, 1.2, .06, o.door || 0x4a7a8a, wx + s * .76, winY, d / 2 + .05)); }
  // hiên
  if (o.porch) {
    g.add(box(w * .55, .25, 1.8, 0xc9b49a, dx, .52, d / 2 + .9));
    for (const s of [-1, 1]) g.add(at(cyl(.08, .08, 2.6, trim, 6), dx + s * w * .26, 1.9, d / 2 + 1.7));
    g.add(box(w * .6, .12, 2.0, o.roof, dx, 3.2, d / 2 + .95));
  }
  g.add(box(1.4, .2, .7, 0xb7aca0, dx, .1, d / 2 + .55));               // bậc
  return g;
}
function window1(g, x, y, z, ry, trim, glow) {
  const w = new THREE.Group();
  w.add(box(1.15, 1.25, .1, trim));
  w.add(box(.95, 1.05, .12, glow ? mat(0xffe7a8, { e: 0xffc86a, ei: .7 }) : mat(0x8fc6e8, { r: .15, m: .2 })));
  w.add(box(.06, 1.05, .14, trim)); w.add(box(.95, .06, .14, trim));
  w.add(box(1.3, .1, .25, trim, 0, -.65, .08));
  w.position.set(x, y, z); w.rotation.y = ry; g.add(w);
}
export function shade(hex, k) { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + k))); return c.getHex(); }

// ---------- cây ----------
// Tán lá là hàng trăm chiếc lá nhỏ quanh các khối tròn, pháp tuyến theo khối nên bóng mềm. Hình dùng chung (cache) để vẽ hàng loạt.
const LEAF = { red: [0xc4321c, 0xe2512a, 0xf0783a], orange: [0xd96a1c, 0xf08a28, 0xf9b04a], yellow: [0xdc9a1c, 0xf2bb34, 0xfbdc6a], green: [0x3f7d2c, 0x5a9e38, 0x8cc04e], pine: [0x1f5438, 0x2c6e47, 0x4c935c], bush: [0x9aa89a, 0xc8d2c4, 0xffffff] };
const rng = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const GEO = new Map();
const cached = (k, f, far) => { k += G.tier; if (!GEO.has(k)) { const g = f(); g.userData.shared = true; if (far && !G.lo) { g.userData.far = far(); g.userData.far.userData.shared = true; } GEO.set(k, g); } return GEO.get(k); };
function builder() {
  const P = [], N = [], C = [], I = [], a = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    // lá hình thoi, tâm c, pháp tuyến n, trục dài u
    leaf(c, n, u, len, wid, col, k0 = .8, k1 = 1.08) {
      const i = P.length / 3; b.crossVectors(n, u).normalize();
      for (const [x, y, z, k] of [[-.5, 0, 0, k0], [0, .5, .12, 1], [.5, 0, -.1, k1], [0, -.5, .12, 1]]) {
        a.copy(c).addScaledVector(u, x * len).addScaledVector(b, y * wid).addScaledVector(n, z * len); P.push(a.x, a.y, a.z); N.push(n.x, n.y, n.z); C.push(col.r * k, col.g * k, col.b * k);
      }
      I.push(i, i + 1, i + 2, i, i + 2, i + 3);
    },
    mesh(geo, col, m) { const g = geo.clone(); if (m) g.applyMatrix4(m); const i = P.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let k = 0; k < p.count; k++) { P.push(p.getX(k), p.getY(k), p.getZ(k)); N.push(n.getX(k), n.getY(k), n.getZ(k)); const c = typeof col === 'function' ? col(p.getX(k), p.getY(k), p.getZ(k)) : col; C.push(c.r, c.g, c.b); } if (g.index) for (const v of g.index.array) I.push(i + v); else for (let k = 0; k < p.count; k++) I.push(i + k); },
    done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g; },
  };
}
const barkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); barkMat.userData.shared = true;
function crown(blobs, cols, n, size, seed) {
  const R = rng(seed), B = builder(), L = cols.map(c => new THREE.Color(c)), c = new THREE.Color(), n3 = new THREE.Vector3(), u = new THREE.Vector3(), q = new THREE.Vector3(), o = new THREE.Vector3();
  const lo = Math.min(...blobs.map(b => b[1] - b[3])), hi = Math.max(...blobs.map(b => b[1] + b[3])), A = blobs.reduce((s, b) => s + b[3] * b[3], 0);
  for (const [x, y, z, r] of blobs) {
    const dark = L[0].clone().lerp(L[1], .25).multiplyScalar(.72);
    B.mesh(new THREE.IcosahedronGeometry(r * .84, 2), dark, new THREE.Matrix4().makeTranslation(x, y, z));
    const k = Math.round(n * r * r / A);
    for (let i = 0; i < k; i++) {
      const v = 1 - 2 * (i + .5) / k, a = i * 2.39996 + R() * .6, w = Math.sqrt(1 - v * v); n3.set(Math.cos(a) * w, v, Math.sin(a) * w);
      const rr = r * (.86 + R() * .24); o.set(x, y, z).addScaledVector(n3, rr);
      if (blobs.some(b => b[0] !== x && Math.hypot(o.x - b[0], o.y - b[1], o.z - b[2]) < b[3] * .74)) continue;
      const h = (o.y - lo) / (hi - lo), sh = .46 + .56 * h + (R() - .5) * .2;
      c.copy(L[0]).lerp(L[1], Math.min(1, sh * 1.25)); if (sh > .68) c.lerp(L[2], (sh - .68) * 2.1); c.multiplyScalar(.82 + .26 * h);
      u.set(R() - .5, -.35 - R() * .6, R() - .5).normalize(); u.addScaledVector(n3, -u.dot(n3) * .72).normalize();
      q.copy(n3).multiplyScalar(.75); q.y += .35; q.x += (R() - .5) * .5; q.z += (R() - .5) * .5; q.normalize();
      const s = size * (.75 + R() * .6); B.leaf(o, q, u, s * 1.35, s, c);
    }
  }
  return B.done();
}
function trunkGeo(h, r0, r1, bend, branches) {
  const B = builder(), a = new THREE.Color(0x4f3421), b = new THREE.Color(0x7d583a), c = new THREE.Color();
  const col = (x, y) => c.copy(a).lerp(b, Math.min(1, .25 + y / h * .5 + Math.abs(Math.sin(x * 40 + y * 9)) * .35));
  const g = new THREE.CylinderGeometry(r1, r0, h, pick(6, 8, 10), 6, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + h / 2, k = y / h, f = 1 + Math.max(0, .22 - k) * 3.2, ang = Math.atan2(p.getZ(i), p.getX(i)), fl = 1 + Math.sin(ang * 3) * Math.max(0, .2 - k) * 1.2; p.setXYZ(i, p.getX(i) * f * fl + Math.sin(k * 2.6) * bend, y, p.getZ(i) * f * fl + Math.sin(k * 1.8) * bend * .4); }
  g.computeVertexNormals(); B.mesh(g, col);
  for (const [y, len, yaw, tilt, r] of branches) { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, yaw, tilt, 'YXZ')).setPosition(Math.sin(y / h * 2.6) * bend, y, 0); B.mesh(new THREE.CylinderGeometry(r * .5, r, len, 6, 1, true).translate(0, len / 2, 0), col, m); }
  return B.done();
}
function pineGeo(seed, q) {
  const R = rng(seed), B = builder(), L = LEAF.pine.map(c => new THREE.Color(c)), c = new THREE.Color(), n = new THREE.Vector3(), u = new THREE.Vector3(), o = new THREE.Vector3(), T = 6;
  for (let i = 0; i < T; i++) {
    const y = 1.05 + i * .56, r = 1.55 - i * .235, k = i / (T - 1);
    B.mesh(new THREE.ConeGeometry(r * .72, .95, 9, 1, true), L[0].clone().multiplyScalar(.5 + k * .2), new THREE.Matrix4().makeTranslation(0, y + .38, 0));
    for (const [rad, dy, cnt] of [[.98, 0, pick(9, 16, 26)], [.66, .26, pick(6, 11, 18)], [.34, .5, pick(4, 7, 10)]]) for (let j = 0, m = Math.round(cnt * q); j < m; j++) {
      const a = (j + R() * .6 + i * .4) / m * Math.PI * 2, rr = r * rad * (.88 + R() * .22), ca = Math.cos(a), sa = Math.sin(a);
      o.set(ca * rr * .8, y + dy + (R() - .5) * .1, sa * rr * .8); u.set(ca, -.62 - R() * .25, sa).normalize(); n.set(ca * .62, .8, sa * .62).normalize();
      c.copy(L[0]).lerp(L[1], R()); c.lerp(L[2], k * .35 + R() * .3); const s = pick(.62, .5, .4) / Math.sqrt(q) * (1.1 - k * .35); B.leaf(o, n, u, s * 1.6, s * .8, c, .62, 1.3);
    }
  }
  return B.done();
}
const BLOBS = [
  [[0, 3.25, 0, 1.4], [.95, 2.85, .35, 1.02], [-.9, 2.95, -.2, 1.08], [.2, 2.75, -.95, .98], [-.2, 4.05, .15, .98], [.1, 2.75, .95, .92]],
  [[0, 3.4, 0, 1.3], [1.05, 3.1, -.2, .95], [-.75, 2.7, .6, 1.0], [-.6, 3.5, -.7, .95], [.35, 4.2, .2, .9], [.5, 2.6, .85, .85]],
  [[.1, 3.1, 0, 1.45], [-1.0, 2.9, .3, .95], [.8, 3.4, .5, .98], [.5, 2.8, -.9, .9], [-.35, 3.95, -.2, 1.05]],
];
export function tree(kind = 'red', s = 1) {
  const g = new THREE.Group(), v = Math.floor(Math.random() * pick(1, 2, 3)), pine = kind === 'pine';
  const tk = pine ? cached('tp', () => trunkGeo(3.4, .2, .05, .04, [])) : cached('tt' + v, () => trunkGeo(3.1, .23, .1, [.18, -.14, .1][v], [[1.7, 1.3, .3, -.85, .09], [2.0, 1.2, 2.6, -.8, .08], [2.2, 1.1, 4.4, -.7, .07]]));
  const lf = pine ? cached('lp' + v, () => pineGeo(7 + v * 31, 1), () => pineGeo(7 + v * 31, .5)) : cached('l' + kind + v, () => crown(BLOBS[v], LEAF[kind], pick(150, 520, 1300), pick(.6, .36, .235), 11 + v * 17), () => crown(BLOBS[v], LEAF[kind], pick(150, 150, 300), pick(.6, .62, .46), 11 + v * 17));
  const t = sh(new THREE.Mesh(tk, barkMat)), l = sh(new THREE.Mesh(lf, leafMat())); t.scale.setScalar(s); l.scale.setScalar(s); g.add(t, l); g.userData.tree = true;
  return g;
}
export function bush(color = 0x4f8c36, s = 1) {
  const g = new THREE.Group(), v = Math.floor(Math.random() * 2);
  const geo = cached('b' + v, () => crown(v ? [[0, .42, 0, .58], [.48, .34, .12, .44], [-.44, .36, -.1, .46], [.05, .3, .42, .38]] : [[0, .46, 0, .6], [.42, .32, -.2, .42], [-.4, .33, .22, .44]], LEAF.bush, pick(60, 170, 380), pick(.36, .22, .15), 5 + v * 9));
  const m = sh(new THREE.Mesh(geo, tintLeaf(color))); m.scale.setScalar(s); m.userData.tint = color; g.add(m); return g;
}
const TL = new Map();
function tintLeaf(c) { const k = c + G.tier; if (!TL.has(k)) { const b = leafMat(), m = b.clone(); m.onBeforeCompile = b.onBeforeCompile; m.customProgramCacheKey = b.customProgramCacheKey; m.color.set(c); m.userData.shared = true; TL.set(k, m); } return TL.get(k); }
export function flowerBed(w, d, colors) {
  const g = new THREE.Group();
  g.add(box(w, .25, d, 0x6b4a33, 0, .12, 0));
  const n = Math.round(w * d * 5), stem = new THREE.CylinderGeometry(.015, .015, .35, 4), head = new THREE.IcosahedronGeometry(.09, 0);
  const sm = new THREE.InstancedMesh(stem, mat(0x3f7f35), n), hm = new THREE.InstancedMesh(head, mat(0xffffff, { r: .6 }), n);
  const M = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = (Math.random() - .5) * (w - .2), z = (Math.random() - .5) * (d - .2), y = .25 + Math.random() * .12;
    M.makeTranslation(x, y + .17, z); sm.setMatrixAt(i, M);
    M.makeTranslation(x, y + .36, z); hm.setMatrixAt(i, M); hm.setColorAt(i, c.set(colors[i % colors.length]));
  }
  hm.castShadow = true; g.add(sm, hm); return g;
}

// ---------- người ----------
// o: skin, hair, style ('short'|'bun'|'curly'|'braids'|'bald'|'long'), shirt, pants, shoes, h (chiều cao), glasses, beard, mustache, apron, skirt
// Khung xương: thân, đầu, mắt, miệng, 2 tay (vai + khuỷu), 2 chân (hông + gối).
const lathe = (pts, mt, seg = 16) => sh(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), mt));
export function person(o) {
  const g = new THREE.Group(), H = o.h || 1.7, k = H / 1.7, mv = x => (x.userData.mover = true, x);
  const skin = mat(o.skin || 0xf1c7a5, { flat: false, r: .62 }), shirt = mat(o.shirt, { flat: false, r: .88 }), pants = mat(o.pants || 0x34495e, { flat: false, r: .9 }), shoe = mat(o.shoes || 0x3b2a22, { flat: false, r: .5 });
  const S1 = new THREE.Color(o.shirt), dkShirt = mat(shade(o.shirt, S1.getHSL({}).l > .5 ? -.1 : .07), { flat: false, r: .88 });
  const body = mv(new THREE.Group()); g.add(body);
  const legs = [], shins = [], arms = [], fores = [];
  for (const s of [-1, 1]) {
    const leg = mv(new THREE.Group()); leg.position.set(s * .1 * k, .84 * k, 0);
    const lm = o.skirt ? skin : pants, th = capsule(.092 * k, .26 * k, lm); th.position.y = -.19 * k; th.scale.set(1, 1, 1.05); leg.add(th);
    const shin = mv(new THREE.Group()); shin.position.y = -.41 * k; leg.add(shin);
    const sm = capsule(.076 * k, .25 * k, lm); sm.position.y = -.18 * k; shin.add(sm);
    if (!o.skirt) shin.add(at(cyl(.085 * k, .088 * k, .05 * k, lm, 12), 0, -.31 * k, 0));
    const ft = sphere(.085 * k, shoe, 12, 8); ft.scale.set(.86, .62, 1.55); ft.position.set(0, -.375 * k, .045 * k); shin.add(ft);
    shin.add(at(box(.13 * k, .025 * k, .25 * k, 0xf2ece2), 0, -.415 * k, .045 * k));
    body.add(leg); legs.push(leg); shins.push(shin);
  }
  const torso = mv(new THREE.Group()); torso.position.y = .84 * k; body.add(torso);
  const chest = lathe([[.001, -.06], [.15, -.055], [.178, 0], [.17, .12], [.18, .26], [.196, .4], [.19, .47], [.158, .535], [.105, .578], [.06, .6], [.001, .605]].map(p => [p[0] * k, p[1] * k]), shirt, 18); chest.scale.z = .74; torso.add(chest);
  if (!o.skirt) { const hip = lathe([[.001, -.12], [.13, -.1], [.178, -.02], [.18, .035], [.001, .035]].map(p => [p[0] * k, p[1] * k]), pants, 16); hip.scale.z = .78; torso.add(hip); const belt = cyl(.181 * k, .181 * k, .035 * k, shade(o.pants || 0x34495e, -.1), 18, { flat: false }); belt.scale.z = .78; belt.position.y = .04 * k; torso.add(belt); }
  { const col = sh(new THREE.Mesh(new THREE.TorusGeometry(.078 * k, .022 * k, 6, 16), dkShirt)); col.rotation.x = Math.PI / 2; col.position.set(0, .585 * k, .005 * k); torso.add(col); }
  if (!o.apron && !o.overalls && o.sleeve !== 'short') for (let i = 0; i < 3; i++) torso.add(at(sphere(.011 * k, 0xfdf6ea, 6, 4), 0, (.2 + i * .12) * k, (.137 + i * .006) * k));
  if (o.skirt) { const sk = sh(new THREE.Mesh(new THREE.LatheGeometry([[.175, .06], [.2, -.05], [.26, -.2], [.31, -.34]].map(p => new THREE.Vector2(p[0] * k, p[1] * k)), 20), mat(o.skirt, { flat: false, ds: true }))); sk.scale.z = .86; torso.add(sk); }
  if (o.apron) { torso.add(at(box(.29 * k, .46 * k, .02, o.apron), 0, .16 * k, .148 * k)); torso.add(at(box(.16 * k, .09 * k, .012, shade(o.apron, -.08)), 0, .1 * k, .163 * k)); }
  if (o.overalls) { torso.add(at(box(.27 * k, .28 * k, .02, o.overalls), 0, .24 * k, .148 * k)); for (const s of [-1, 1]) torso.add(at(box(.035 * k, .26 * k, .02, o.overalls), s * .1 * k, .47 * k, .128 * k)); }
  for (const s of [-1, 1]) {
    const arm = mv(new THREE.Group()); arm.position.set(s * .2 * k, .485 * k, 0);
    const short = o.sleeve === 'short', up = cyl(.06 * k, .05 * k, .25 * k, short ? skin : shirt, 14); up.position.y = -.13 * k; arm.add(up); arm.add(at(sphere(.051 * k, short ? skin : shirt, 10, 8), 0, -.255 * k, 0));
    arm.add(at(sphere(.0625 * k, shirt, 14, 10), 0, 0, 0)); if (short) arm.add(at(cyl(.064 * k, .074 * k, .14 * k, shirt, 14), 0, -.07 * k, 0));
    const fore = mv(new THREE.Group()); fore.position.y = -.26 * k; arm.add(fore);
    const fm = cyl(.05 * k, .043 * k, .21 * k, short ? skin : shirt, 12); fm.position.y = -.1 * k; fore.add(fm);
    if (!short) fore.add(at(cyl(.05 * k, .05 * k, .035 * k, dkShirt, 12), 0, -.19 * k, 0));
    const hand = sphere(.058 * k, skin, 10, 8); hand.scale.set(.72, 1.12, 1); hand.position.y = -.262 * k; fore.add(hand);
    const th = capsule(.017 * k, .035 * k, skin); th.position.set(-s * .012 * k, -.235 * k, .05 * k); th.rotation.x = -.5; fore.add(th);
    arm.rotation.z = s * .13; torso.add(arm); arms.push(arm); fores.push(fore);
  }
  const head = mv(new THREE.Group()); head.position.y = .84 * k + .78 * k; body.add(head);
  head.add(at(capsule(.056 * k, .08 * k, skin), 0, -.12 * k, 0));
  const hd = sphere(.178 * k, skin, 22, 16); hd.scale.set(.98, 1.06, .97); head.add(hd);
  const jaw = sphere(.13 * k, skin, 16, 12); jaw.scale.set(1.02, .82, .98); jaw.position.set(0, -.085 * k, .028 * k); head.add(jaw);
  for (const s of [-1, 1]) { const ear = sphere(.036 * k, skin, 8, 6); ear.scale.set(.55, 1.1, .85); ear.position.set(s * .174 * k, -.005 * k, -.005 * k); head.add(ear); }
  const ink = mat(0x24170f, { flat: false, r: .15 }), eyes = mv(new THREE.Group()); eyes.position.set(0, .012 * k, 0); head.add(eyes);
  for (const s of [-1, 1]) {
    const e = sphere(.026 * k, ink, 12, 8); e.scale.set(.86, 1.28, .5); e.position.set(s * .064 * k, 0, .163 * k); eyes.add(e);
    eyes.add(at(sphere(.0085 * k, mat(0xffffff, { flat: false, e: 0xffffff, ei: .6 }), 6, 4), s * .064 * k + .008 * k, .012 * k, .1765 * k));
    const br = capsule(.0085 * k, .04 * k, mat(shade(o.hair || 0x3b2618, -.04), { flat: false })); br.rotation.z = Math.PI / 2 - s * .14; br.position.set(s * .066 * k, .066 * k, .158 * k); head.add(br);
    const ck = sphere(.03 * k, mat(0xf0806e, { op: .38, flat: false }), 10, 6); ck.scale.z = .35; ck.castShadow = false; ck.position.set(s * .1 * k, -.048 * k, .134 * k); head.add(ck);
  }
  { const n = sphere(.024 * k, skin, 10, 8); n.scale.set(.9, .85, 1); n.position.set(0, -.028 * k, .174 * k); head.add(n); }
  const mouth = mv(new THREE.Group()); mouth.position.set(0, -.078 * k, .152 * k); head.add(mouth);
  const smile = sh(new THREE.Mesh(new THREE.TorusGeometry(.036 * k, .0068 * k, 6, 12, Math.PI * .8), mat(0x8a3a30, { flat: false }))); smile.rotation.z = Math.PI * 1.1; smile.position.y = .022 * k; mouth.add(smile);
  const open = sphere(.024 * k, mat(0x7a2a26, { flat: false, r: .4 }), 10, 8); open.scale.set(1.1, .9, .35); open.position.set(0, -.004 * k, .002 * k); mouth.add(open); open.visible = false; open.userData.mover = true;
  const hair = mat(o.hair || 0x3b2618, { flat: false, r: .55 }), hair2 = mat(shade(o.hair || 0x3b2618, .05), { flat: false, r: .55 }), st = o.style || 'short';
  if (st !== 'bald') {
    const cap = sh(new THREE.Mesh(new THREE.SphereGeometry(.193 * k, 22, 12, 0, Math.PI * 2, 0, Math.PI * (st === 'long' || st === 'bun' || st === 'braids' ? .6 : .54)), hair));
    cap.position.set(0, .018 * k, -.012 * k); cap.rotation.x = st === 'short' || st === 'curly' ? -.52 : -.72; cap.scale.set(1, 1.05, 1); head.add(cap);
    // tóc mái: vài lọn dẹt ôm trán
    if (st !== 'curly' && !o.hat) for (let i = 0; i < 5; i++) { const a = (i - 2) * .36 + .1, l = sphere(.06 * k, i % 2 ? hair2 : hair, 10, 6); l.scale.set(.95, .62, .5); l.position.set(Math.sin(a) * .165 * k, (.125 - Math.abs(i - 2) * .012) * k, Math.cos(a) * .148 * k); l.rotation.set(-.5, a, (st === 'short' ? .35 : -.25)); head.add(l); }
    if (st === 'short') for (const s of [-1, 1]) head.add(at(box(.02 * k, .07 * k, .05 * k, hair), s * .172 * k, .015 * k, .03 * k));
  }
  if (st === 'bun') { head.add(at(sphere(.088 * k, hair, 14, 10), 0, .17 * k, -.13 * k)); const tie = sh(new THREE.Mesh(new THREE.TorusGeometry(.05 * k, .012 * k, 5, 12), mat(0xe8743b, { flat: false }))); tie.position.set(0, .125 * k, -.105 * k); tie.rotation.x = .9; head.add(tie); }
  if (st === 'curly') for (let i = 0; i < 22; i++) { const a = i * 2.4, v = .1 + (i / 22) * .85, w = Math.sqrt(1 - v * v); if (Math.sin(a) * w > .55 && v < .5) continue; head.add(at(sphere((.055 + (i % 3) * .008) * k, i % 3 ? hair : hair2, 8, 6), Math.cos(a) * w * .175 * k, (.02 + v * .175) * k, Math.sin(a) * w * .165 * k - .015 * k)); }
  if (st === 'long') { const b = capsule(.15 * k, .2 * k, hair); b.scale.set(1.12, 1, .5); b.position.set(0, -.13 * k, -.105 * k); head.add(b); for (const s of [-1, 1]) { const l = capsule(.04 * k, .22 * k, hair2); l.position.set(s * .165 * k, -.1 * k, .02 * k); l.rotation.z = s * .06; head.add(l); } }
  if (st === 'braids') for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) head.add(at(sphere((.046 - i * .004) * k, i % 2 ? hair2 : hair, 10, 8), s * (.165 + i * .006) * k, (-.07 - i * .066) * k, -.02 * k)); head.add(at(sphere(.022 * k, 0xe8743b, 8, 6), s * .188 * k, -.325 * k, -.02 * k)); }
  if (o.glasses) { for (const s of [-1, 1]) { const r = sh(new THREE.Mesh(new THREE.TorusGeometry(.043 * k, .0065 * k, 6, 18), mat(o.glasses, { flat: false, r: .3 }))); r.position.set(s * .064 * k, .012 * k, .181 * k); head.add(r); head.add(at(box(.006 * k, .008 * k, .16 * k, o.glasses), s * .15 * k, .02 * k, .09 * k)); } head.add(at(box(.03 * k, .007 * k, .007 * k, o.glasses), 0, .018 * k, .186 * k)); }
  if (o.mustache) for (const s of [-1, 1]) { const m = capsule(.015 * k, .035 * k, hair); m.rotation.z = Math.PI / 2 + s * .3; m.position.set(s * .026 * k, -.055 * k, .168 * k); head.add(m); }
  if (o.beard) { const bd = at(sphere(.135 * k, hair, 16, 10), 0, -.115 * k, .04 * k); bd.scale.set(1.04, .82, .92); head.add(bd); smile.visible = false; mouth.position.z = .166 * k; const lip = sphere(.028 * k, 0xb8604e, 10, 6); lip.scale.set(1.2, .45, .5); lip.position.set(0, .004 * k, .002 * k); mouth.add(lip); }
  if (o.hat) {
    const hm = mat(o.hat, { flat: false, r: .8 });
    if (o.hatType === 'cap') { const c = sh(new THREE.Mesh(new THREE.SphereGeometry(.2 * k, 20, 10, 0, Math.PI * 2, 0, Math.PI * .46), hm)); c.position.y = .045 * k; c.rotation.x = -.05; head.add(c); const v = sphere(.12 * k, hm, 16, 8); v.scale.set(1.05, .12, 1); v.position.set(0, .075 * k, .19 * k); v.rotation.x = .12; head.add(v); head.add(at(sphere(.018 * k, hm, 8, 6), 0, .245 * k, 0)); }
    else { const b = lathe([[.001, .012], [.2, .012], [.3, -.004], [.315, .006], [.3, .02], [.17, .03], [.165, .15], [.14, .19], [.001, .2]].map(p => [p[0] * k, p[1] * k]), hm, 24); b.position.y = .105 * k; head.add(b); head.add(at(cyl(.172 * k, .174 * k, .04 * k, mat(o.band || 0xffffff, { flat: false }), 20), 0, .155 * k, 0)); }
  }
  for (const f of [eyes, mouth]) f.traverse(m => (m.castShadow = false));
  g.userData.rig = { body, head, arms, legs, torso, k, fores, shins, eyes, mouth, open, smile, beard: !!o.beard, own: null, look: 0, bl: Math.random() * 5 };
  g.userData.rig.own = new Set([...arms, ...legs].flatMap(a => a.children));
  return g;
}
// đồ cầm tay hoặc quấn chân được gắn thẳng vào vai/hông: chuyển xuống cẳng tay/ống chân cho gập theo khớp
function adopt(r) {
  [[r.arms, r.fores], [r.legs, r.shins]].forEach(([A, F]) => A.forEach((a, i) => [...a.children].forEach(c => { if (!r.own.has(c) && c.position.y < -.3 * r.k) { c.position.y -= F[i].position.y; F[i].add(c); } })));
  r.own = null;
}
const LK = new THREE.Vector3(), ease = (a, b, k) => a + (b - a) * k;
// cử động: idle thở, vẫy tay khi nói, đi bộ, ngồi; tự chớp mắt và nhìn theo người chơi khi lại gần
export function animPerson(p, t, mode = 'idle', ph = 0) {
  const r = p.userData.rig; if (!r) return; if (r.own) adopt(r);
  const b = Math.sin(t * 2.2 + ph);
  r.torso.scale.y = 1 + b * .012; r.head.position.y = r.k * 1.62 + b * .006;
  const bt = (t + r.bl + ph) % 3.7; r.eyes.scale.y = bt < .13 ? Math.max(.08, Math.abs(bt / .065 - 1)) : 1;
  const talk = mode === 'talk', op = talk ? Math.max(0, Math.sin(t * 11) * .6 + Math.sin(t * 7.3) * .5) : 0;
  r.open.visible = op > .12; if (r.open.visible) r.open.scale.y = .25 + op * .95; if (!r.beard) r.smile.visible = !r.open.visible;
  // nhìn theo người chơi
  LK.copy(U.uCam.value).sub(p.position); const d = Math.hypot(LK.x, LK.z); let want = 0, up = 0;
  if (mode !== 'walk' && d < 8 && p.parent?.isScene) { const a = Math.atan2(LK.x, LK.z) - p.rotation.y, w = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(w) < 1.35) { want = Math.max(-1, Math.min(1, w)); up = -Math.atan2(LK.y - 1.55 * r.k + (mode === 'sit' ? .42 * r.k : 0), Math.max(.8, d)) * .8; } }
  else if (mode !== 'walk') want = Math.sin(t * .35 + ph * 3) * .35;
  r.look = ease(r.look, want, .07); r.head.rotation.y = r.look; r.head.rotation.x = ease(r.head.rotation.x, up, .08);
  if (mode === 'walk') {
    const w = t * 8 + ph, s = Math.sin(w);
    r.legs[0].rotation.x = s * .55; r.legs[1].rotation.x = -s * .55;
    r.shins[0].rotation.x = Math.max(0, Math.cos(w)) * .95 + .08; r.shins[1].rotation.x = Math.max(0, -Math.cos(w)) * .95 + .08;
    r.arms[0].rotation.x = -s * .5; r.arms[1].rotation.x = s * .5; r.fores[0].rotation.x = -.35 - Math.max(0, s) * .3; r.fores[1].rotation.x = -.35 - Math.max(0, -s) * .3;
    r.body.position.y = Math.abs(Math.cos(w)) * .035 - .01; r.torso.rotation.y = s * .07; r.body.rotation.z = Math.cos(w) * .012;
  } else if (talk) {
    const q = Math.sin(t * 3.2), f = Math.sin(t * 5 + 1);
    r.arms[1].rotation.x = ease(r.arms[1].rotation.x, -.62 + q * .16, .15); r.arms[1].rotation.z = .22 + q * .08; r.fores[1].rotation.x = ease(r.fores[1].rotation.x, -1.25 + f * .3, .15);
    r.arms[0].rotation.x = ease(r.arms[0].rotation.x, -.25 - q * .1, .1); r.fores[0].rotation.x = ease(r.fores[0].rotation.x, -.7 - f * .15, .1);
    r.head.rotation.z = Math.sin(t * 3) * .05; r.head.rotation.x += Math.sin(t * 4.1) * .03; r.torso.rotation.y = q * .04;
  } else if (mode === 'sit') {
    r.legs.forEach(l => (l.rotation.x = -1.5)); r.shins.forEach(l => (l.rotation.x = 1.42)); r.body.position.y = -.42 * r.k;
    r.arms.forEach(a => (a.rotation.x = -.62)); r.fores.forEach((a, i) => (a.rotation.x = -.75 + Math.sin(t * .9 + ph + i) * .03));
  } else {
    r.arms[0].rotation.x = Math.sin(t * 1.3 + ph) * .04; r.arms[1].rotation.x = -Math.sin(t * 1.3 + ph) * .04; r.arms[1].rotation.z = .13;
    r.fores.forEach(f => (f.rotation.x = ease(f.rotation.x, -.16, .1)));
    r.head.rotation.z = Math.sin(t * .6 + ph) * .025; r.torso.rotation.y = Math.sin(t * .5 + ph) * .03; r.torso.rotation.z = Math.sin(t * .45 + ph) * .012;
    r.legs.forEach(l => (l.rotation.x *= .8)); r.shins.forEach(l => (l.rotation.x *= .8)); r.body.position.y *= .8;
  }
}

// ---------- thú ----------
export function cat(color = 0x3a3a40) {
  const g = new THREE.Group(), m = mat(color, { flat: false });
  const b = capsule(.11, .22, m); b.rotation.z = Math.PI / 2; b.position.y = .2; g.add(b);
  g.add(at(sphere(.11, m), .22, .3, 0));
  for (const s of [-1, 1]) { const e = sh(new THREE.Mesh(new THREE.ConeGeometry(.04, .08, 4), m)); e.position.set(.24, .41, s * .06); g.add(e); g.add(at(sphere(.018, mat(0x9be05a, { e: 0x335511, flat: false }), 6, 4), .32, .32, s * .045)); }
  for (const [x, z] of [[.12, .06], [.12, -.06], [-.12, .06], [-.12, -.06]]) g.add(at(capsule(.03, .12, m), x, .09, z));
  const tail = capsule(.025, .28, m); tail.position.set(-.26, .32, 0); tail.rotation.z = -.6; g.add(tail);
  g.userData.tail = tail; return g;
}
export function dog(color = 0xa8743f) {
  const g = new THREE.Group(), m = mat(color, { flat: false }), dk = mat(shade(color, -.18), { flat: false });
  const b = capsule(.16, .32, m); b.rotation.z = Math.PI / 2; b.position.y = .33; g.add(b);
  const head = new THREE.Group(); head.position.set(.34, .52, 0); g.add(head);
  head.add(sphere(.15, m)); head.add(at(capsule(.07, .08, m), .14, -.04, 0).rotateZ(Math.PI / 2));
  head.add(at(sphere(.035, 0x222222), .25, -.02, 0));
  for (const s of [-1, 1]) { head.add(at(capsule(.045, .1, dk), -.02, .0, s * .14)); head.add(at(sphere(.02, 0x1d1410), .1, .05, s * .06)); }
  for (const [x, z] of [[.18, .09], [.18, -.09], [-.18, .09], [-.18, -.09]]) g.add(at(capsule(.045, .18, m), x, .14, z));
  const tail = capsule(.03, .2, dk); tail.position.set(-.36, .48, 0); tail.rotation.z = -.9; g.add(tail);
  g.userData.tail = tail; g.userData.head = head; return g;
}
export function duck() {
  const g = new THREE.Group();
  const b = sphere(.16, 0xfafafa); b.scale.set(1.3, .8, 1); b.position.y = .08; g.add(b);
  g.add(at(sphere(.09, 0x2f7a4a), .16, .2, 0));
  const bk = sh(new THREE.Mesh(new THREE.ConeGeometry(.035, .1, 6), mat(0xf2a33a))); bk.rotation.z = -Math.PI / 2; bk.position.set(.27, .19, 0); g.add(bk);
  return g;
}

// ---------- đồ vật ----------
export function fence(len, color = 0xfdf6ea, h = .9) {
  const g = new THREE.Group(), n = Math.max(2, Math.round(len / .35));
  const pick = new THREE.BoxGeometry(.09, h, .05), M = new THREE.Matrix4();
  const im = sh(new THREE.InstancedMesh(pick, mat(color), n));
  for (let i = 0; i < n; i++) { M.makeTranslation(-len / 2 + (i + .5) * len / n, h / 2, 0); im.setMatrixAt(i, M); }
  g.add(im, box(len, .07, .04, color, 0, h * .7, -.04), box(len, .07, .04, color, 0, h * .3, -.04));
  return g;
}
export function lampPost() {
  const g = new THREE.Group(), ir = mat(0x27343a, { r: .45, m: .55 });
  g.add(at(cyl(.17, .2, .16, ir, 12), 0, .08, 0)); g.add(at(cyl(.1, .15, .5, ir, 12), 0, .4, 0)); g.add(at(cyl(.045, .07, 3.4, ir, 10), 0, 2.3, 0)); g.add(at(cyl(.08, .08, .07, ir, 12), 0, 3.1, 0));
  const arc = sh(new THREE.Mesh(new THREE.TorusGeometry(.24, .028, 6, 14, Math.PI), ir)); arc.position.set(.24, 3.95, 0); g.add(arc);
  g.add(at(cyl(.02, .02, .12, ir, 6), .48, 3.9, 0)); g.add(at(cyl(.05, .2, .14, ir, 12), .48, 3.8, 0));
  const gl = sphere(.115, mat(0xfff1c4, { e: 0xffc66a, ei: 1.1, flat: false }), 14, 10); gl.castShadow = false; gl.position.set(.48, 3.68, 0); g.add(gl);
  g.userData.lamp = [.48, 3.6, 0]; return g;
}
export function mailbox() {
  const g = new THREE.Group();
  g.add(at(cyl(.05, .05, 1, 0x5a3b22, 6), 0, .5, 0));
  const b = box(.36, .3, .55, 0x2f5fa8, 0, 1.12, 0, { r: .4, m: .3 }); g.add(b);
  g.add(at(cyl(.18, .18, .55, mat(0x2f5fa8, { r: .4, m: .3 }), 12), 0, 1.27, 0).rotateX(Math.PI / 2));
  g.add(at(box(.04, .22, .05, 0xd9442b), .2, 1.35, .1));
  return g;
}
export function bench() {
  const g = new THREE.Group(), wd = 0xa8693a, ir = 0x30302f;
  for (let i = 0; i < 3; i++) g.add(box(1.8, .06, .14, wd, 0, .48, -.18 + i * .17));
  for (let i = 0; i < 2; i++) g.add(box(1.8, .12, .05, wd, 0, .72 + i * .18, -.3));
  for (const s of [-1, 1]) { g.add(box(.06, .48, .5, ir, s * .8, .24, -.05)); g.add(box(.06, .5, .06, ir, s * .8, .72, -.3)); }
  return g;
}
// thân xe đùn từ mặt nghiêng, cạnh vát tròn
function sideBody(pts, wid, bev, mt) {
  const s = new THREE.Shape(); pts.forEach(([x, y, cx, cy], i) => (i === 0 ? s.moveTo(x, y) : cx !== undefined ? s.quadraticCurveTo(cx, cy, x, y) : s.lineTo(x, y))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: wid - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(wid - bev * 2) / 2); return sh(new THREE.Mesh(g, mt));
}
function wheel(r, w) {
  const g = new THREE.Group(), t = sh(new THREE.Mesh(new THREE.TorusGeometry(r * .74, r * .28, 10, 22), mat(0x1b1b1e, { flat: false, r: .9 }))); t.scale.z = w / (r * .56); g.add(t);
  g.add(at(cyl(r * .6, r * .6, w * .7, mat(0xd4d9dd, { flat: false, r: .3, m: .25 }), 18).rotateX(Math.PI / 2), 0, 0, 0)); g.add(cyl(r * .18, r * .18, w * .85, mat(0x7a8288, { flat: false, r: .3, m: .3 }), 10).rotateX(Math.PI / 2)); return g;
}
export function car(color) {
  const g = new THREE.Group(), body = mat(color, { r: .22, m: .25, flat: false }), dark = mat(0x16222c, { r: .06, m: .6, flat: false }), chrome = mat(0xd6dce0, { r: .18, m: .9, flat: false }), trim = mat(0x24282d, { r: .7, flat: false });
  g.add(sideBody([[-1.9, .34], [-1.94, .72], [-1.78, .92, -1.94, .9], [-1.2, .96], [1.0, .95], [1.78, .8, 1.6, .93], [1.93, .58, 1.93, .74], [1.9, .34], [-1.9, .34]], 1.72, .1, body));
  g.add(sideBody([[-1.42, .92], [-1.02, 1.46, -1.25, 1.42], [.3, 1.5, -.3, 1.56], [1.02, .93, .62, 1.45], [-1.42, .92]], 1.5, .1, dark));
  g.add(sideBody([[-1.0, 1.42], [-.6, 1.53, -.9, 1.52], [.2, 1.53], [.42, 1.42, .36, 1.5], [-1.0, 1.42]], 1.44, .05, body));
  for (const s of [-1, 1]) { g.add(at(box(.07, .52, .03, body), -.3, 1.2, s * .745)); g.add(at(box(3.2, .07, .03, trim), 0, .4, s * .862)); g.add(at(box(.16, .035, .03, chrome), -.55, .8, s * .868)); g.add(at(box(.16, .035, .03, chrome), .45, .8, s * .868)); const m = sphere(.09, body, 10, 8); m.scale.set(.6, .8, 1); m.position.set(.82, 1.02, s * .9); g.add(m); }
  for (const s of [-1, 1]) { const h = sphere(.13, mat(0xfff6dc, { e: 0xfff0c0, ei: .9, flat: false, r: .2 }), 12, 8); h.scale.set(.5, .8, 1.1); h.position.set(1.86, .7, s * .58); g.add(h); g.add(at(box(.05, .14, .34, 0xc8281e, 0, 0, 0, { e: 0xd02014, ei: .5, r: .3 }), -1.92, .74, s * .6)); }
  g.add(at(box(.06, .16, .7, trim), 1.91, .56, 0)); g.add(at(box(.1, .12, 1.5, chrome), 1.9, .38, 0)); g.add(at(box(.1, .12, 1.5, chrome), -1.92, .38, 0)); g.add(at(box(.02, .12, .4, 0xfdf6ea), 1.96, .4, 0));
  for (const [x, z] of [[1.2, .76], [1.2, -.76], [-1.2, .76], [-1.2, -.76]]) { const a = cyl(.42, .42, .12, trim, 20); a.rotation.x = Math.PI / 2; a.position.set(x, .4, z * 1.02); a.scale.y = 1; g.add(a); const w = wheel(.34, .22); w.position.set(x, .34, z * 1.08); g.add(w); }
  return g;
}
export function bicycle(color = 0x2a9d8f) {
  const g = new THREE.Group(), fr = mat(color, { m: .4, r: .4 });
  for (const x of [-.5, .5]) { const w = sh(new THREE.Mesh(new THREE.TorusGeometry(.32, .03, 6, 18), mat(0x222222))); w.position.set(x, .34, 0); g.add(w); }
  const bar = (x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1); const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, l, 5), fr)); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); m.rotation.z = Math.atan2(x1 - x2, y2 - y1); g.add(m); };
  bar(-.5, .34, 0, .34); bar(0, .34, .35, .75); bar(-.5, .34, -.15, .75); bar(-.15, .75, .35, .75); bar(0, .34, -.15, .75); bar(.5, .34, .35, .75); bar(.35, .75, .4, .95);
  g.add(box(.24, .05, .1, 0x222222, -.17, .8, 0)); g.add(box(.05, .04, .45, 0x222222, .4, .97, 0));
  return g;
}
export function hydrant() {
  const g = new THREE.Group(), m = mat(0xd9442b, { r: .5, m: .2 });
  g.add(at(cyl(.15, .17, .6, m, 10), 0, .3, 0)); g.add(at(sphere(.15, m), 0, .62, 0));
  g.add(at(cyl(.06, .06, .42, m, 8).rotateZ(Math.PI / 2), 0, .42, 0));
  return g;
}
export function hoop() {
  const g = new THREE.Group();
  g.add(at(cyl(.08, .1, 3.4, 0x4a5560, 8), 0, 1.7, 0));
  g.add(at(box(.08, .08, .7, 0x4a5560), 0, 3.3, .32));
  g.add(at(box(1.6, 1.0, .06, 0xfafafa), 0, 3.4, .7));
  g.add(at(box(.6, .45, .07, 0xd9442b), 0, 3.25, .71));
  g.add(at(box(.5, .35, .08, 0xfafafa), 0, 3.25, .72));
  const rim = sh(new THREE.Mesh(new THREE.TorusGeometry(.24, .02, 6, 16), mat(0xe8642f, { m: .5 }))); rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.0, 1.0); g.add(rim);
  const net = sh(new THREE.Mesh(new THREE.CylinderGeometry(.24, .16, .35, 12, 1, true), mat(0xffffff, { op: .55, ds: true }))); net.position.set(0, 2.82, 1.0); g.add(net);
  return g;
}
export function basketball() { const b = sphere(.12, mat(0xe8742f, { flat: false, r: .6 })); b.position.y = .12; const g = new THREE.Group(); g.add(b); const l = sh(new THREE.Mesh(new THREE.TorusGeometry(.122, .006, 4, 20), mat(0x2a1a10))); l.position.y = .12; g.add(l); const l2 = l.clone(); l2.rotation.y = Math.PI / 2; g.add(l2); return g; }
export function stroller() {
  const g = new THREE.Group();
  const b = sh(new THREE.Mesh(new THREE.SphereGeometry(.38, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x5b8def, { flat: false, ds: true }))); b.rotation.x = Math.PI; b.position.y = .75; g.add(b);
  const hood = sh(new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 8, 0, Math.PI, 0, Math.PI / 2), mat(0x3a6bd0, { flat: false, ds: true }))); hood.position.set(-.05, .75, 0); hood.rotation.z = Math.PI / 2.4; g.add(hood);
  for (const [x, z] of [[.25, .25], [.25, -.25], [-.25, .25], [-.25, -.25]]) { const w = sh(new THREE.Mesh(new THREE.TorusGeometry(.1, .03, 5, 12), mat(0x222222))); w.position.set(x, .12, z); g.add(w); }
  g.add(at(cyl(.02, .02, .9, 0x333333, 5).rotateZ(.6), .45, .95, 0));
  return g;
}
export function flagPole(color = 0x3fa34d) {
  const g = new THREE.Group();
  g.add(at(cyl(.06, .08, 7, 0xd8d8d8, 8, { m: .6, r: .3 }), 0, 3.5, 0));
  const f = sh(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1, 8, 4), mat(color, { ds: true, flat: false })), true, false); f.position.set(.82, 6.4, 0); g.add(f);
  g.userData.flag = f; return g;
}
export function busStop() {
  const g = new THREE.Group();
  g.add(box(3.2, .12, 1.4, 0x56616b, 0, 2.5, 0));
  for (const x of [-1.5, 1.5]) g.add(box(.08, 2.5, .08, 0x56616b, x, 1.25, -.6));
  g.add(box(3, 2.1, .05, mat(0xbfe3f2, { op: .35, r: .1 }), 0, 1.35, -.62));
  const b = bench(); b.position.set(0, 0, -.25); g.add(b);
  return g;
}
export function bus() {
  const g = new THREE.Group(), y = mat(0xf5b52e, { r: .28, m: .15, flat: false }), dark = mat(0x16222c, { r: .06, m: .6 }), wh = mat(0xfdf6ea, { r: .4, flat: false }), trim = mat(0x24282d, { r: .7 });
  g.add(sideBody([[-3.95, .5], [-4.0, 2.7], [-3.7, 3.08, -4.0, 3.08], [3.6, 3.08], [4.0, 2.6, 3.98, 3.08], [4.0, .5], [-3.95, .5]], 2.5, .12, y));
  g.add(sideBody([[-3.7, 3.0], [-3.5, 3.2, -3.7, 3.2], [3.3, 3.2], [3.5, 3.0, 3.5, 3.2], [-3.7, 3.0]], 2.2, .06, wh));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) g.add(at(box(1.28, .92, .05, dark), -3.05 + i * 1.42, 2.25, s * 1.235)); g.add(at(box(.98, 2.05, .05, dark), 3.1, 1.75, s * 1.235)); g.add(at(box(.04, 2.05, .07, y), 3.1, 1.75, s * 1.24));
    g.add(at(box(6.3, .2, .04, 0x2f5fa8), -.72, 1.3, s * 1.245)); g.add(at(box(6.3, .07, .04, wh), -.72, 1.12, s * 1.245)); g.add(at(box(7.6, .1, .05, trim), 0, .56, s * 1.235));
    const h = sphere(.15, mat(0xfff6dc, { e: 0xfff0c0, ei: .9, flat: false, r: .2 }), 12, 8); h.scale.set(.4, 1, 1); h.position.set(4.0, .95, s * .88); g.add(h); g.add(at(box(.04, .3, .18, 0xc8281e, 0, 0, 0, { e: 0xd02014, ei: .5 }), -4.0, 1.0, s * .98));
    g.add(at(box(.08, .42, .2, trim), 4.15, 2.3, s * 1.32));
  }
  g.add(at(box(.05, 1.35, 2.14, dark), 3.99, 2.05, 0)); g.add(at(box(.05, .9, 1.9, dark), -4.0, 2.3, 0)); g.add(at(box(.14, .2, 2.4, trim), 4.0, .56, 0)); g.add(at(box(.14, .2, 2.4, trim), -3.98, .56, 0));
  for (const [x, z] of [[2.0, 1.12], [2.0, -1.12], [-2.6, 1.12], [-2.6, -1.12]]) { const a = cyl(.58, .58, .1, trim, 22); a.rotation.x = Math.PI / 2; a.position.set(x, .56, Math.sign(z) * 1.205); g.add(a); const w = wheel(.5, .28); w.position.set(x, .5, z * 1.04); g.add(w); }
  return g;
}

// ---------- đồ trong nhà ----------
export function sofa(color = 0x3f7fbf) {
  const g = new THREE.Group(), m = mat(color, { flat: false, r: .95 });
  g.add(box(2.2, .45, .9, m, 0, .3, 0)); g.add(box(2.2, .7, .25, m, 0, .7, -.33));
  for (const s of [-1, 1]) g.add(box(.25, .6, .9, m, s * 1.0, .45, 0));
  for (const s of [-1, 1]) g.add(box(.95, .14, .7, mat(shade(color, .08), { flat: false }), s * .48, .58, .05));
  return g;
}
export function table(w = 1.4, d = .9, color = 0xb07a48) {
  const g = new THREE.Group(); g.add(box(w, .08, d, color, 0, .78, 0));
  for (const [x, z] of [[w / 2 - .08, d / 2 - .08], [-w / 2 + .08, d / 2 - .08], [w / 2 - .08, -d / 2 + .08], [-w / 2 + .08, -d / 2 + .08]]) g.add(box(.07, .76, .07, color, x, .38, z));
  return g;
}
export function chair(color = 0xb07a48) {
  const g = new THREE.Group(); g.add(box(.45, .06, .45, color, 0, .46, 0)); g.add(box(.45, .5, .05, color, 0, .72, -.2));
  for (const [x, z] of [[.19, .19], [-.19, .19], [.19, -.19], [-.19, -.19]]) g.add(box(.05, .46, .05, color, x, .23, z));
  return g;
}
export function bed(color = 0x5b8def) {
  const g = new THREE.Group();
  g.add(box(1.6, .35, 2.1, 0x8a5a36, 0, .2, 0)); g.add(box(1.5, .2, 2.0, 0xfafafa, 0, .47, 0));
  g.add(box(1.52, .12, 1.4, color, 0, .58, .3)); g.add(box(1.6, 1.0, .1, 0x8a5a36, 0, .55, -1.05));
  for (const s of [-1, 1]) g.add(box(.55, .14, .35, 0xffffff, s * .38, .64, -.75));
  return g;
}
export function floorLamp() {
  const g = new THREE.Group();
  g.add(at(cyl(.2, .22, .05, 0x333333, 12), 0, .03, 0)); g.add(at(cyl(.025, .025, 1.5, 0x333333, 6), 0, .78, 0));
  const shadeM = mat(0xf6e7c8, { flat: false, ds: true, e: 0x000000 });
  const s = sh(new THREE.Mesh(new THREE.CylinderGeometry(.18, .3, .35, 14, 1, true), shadeM), false, false); s.position.y = 1.6; g.add(s);
  g.userData.shadeMat = s.material = shadeM.clone(); return g;
}
export function stove() { const g = new THREE.Group(); g.add(box(.8, .9, .65, 0xf2f2f2, 0, .45, 0, { r: .4 })); g.add(box(.8, .02, .65, 0x222222, 0, .91, 0)); for (const [x, z] of [[.2, .15], [-.2, .15], [.2, -.15], [-.2, -.15]]) g.add(at(cyl(.1, .1, .02, 0x555555, 12), x, .93, z)); g.add(box(.6, .4, .02, 0x333333, 0, .45, .33)); g.add(at(cyl(.12, .12, .14, 0xb8432f, 12, { m: .4 }), .2, 1.0, .15)); return g; }
export function fridge() { const g = new THREE.Group(); g.add(box(.75, 1.8, .7, 0xeaf2f5, 0, .9, 0, { r: .3 })); g.add(box(.76, .02, .71, 0xb0bcc2, 0, 1.15, 0)); g.add(box(.04, .4, .04, 0x9aa5ab, .3, 1.45, .37)); g.add(box(.04, .3, .04, 0x9aa5ab, .3, .85, .37)); return g; }
export function counter(w = 2) { const g = new THREE.Group(); g.add(box(w, .88, .6, 0xc98e5a, 0, .44, 0)); g.add(box(w + .04, .05, .64, 0xe9e4da, 0, .9, 0)); return g; }
export function tv() { const g = new THREE.Group(); g.add(box(1.4, .5, .45, 0x7a5232, 0, .25, 0)); g.add(box(1.2, .7, .05, 0x111418, 0, .9, 0)); g.add(box(1.12, .62, .02, mat(0x23435f, { e: 0x1a3550, ei: .5, r: .2 }), 0, .9, .03)); return g; }
export function bathtub() { const g = new THREE.Group(); g.add(box(1.7, .55, .8, 0xffffff, 0, .28, 0, { r: .3 })); g.add(box(1.5, .1, .6, mat(0x8fd3ea, { r: .1 }), 0, .5, 0)); return g; }
export function sink() { const g = new THREE.Group(); g.add(box(.6, .8, .45, 0xffffff, 0, .4, 0, { r: .3 })); g.add(at(cyl(.02, .02, .25, 0xbfc4c8, 6, { m: .8 }), 0, .92, -.15)); g.add(box(.5, .7, .03, mat(0xcfe8f2, { r: .05, m: .6 }), 0, 1.5, -.21)); return g; }
export function rug(w, d, color) { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, .02, d), mat(color, { r: 1 })), false, true); m.position.y = .06; return m; }
export function wardrobe() { const g = new THREE.Group(); g.add(box(1.2, 2, .55, 0x9a6a40, 0, 1, 0)); g.add(box(.02, 1.9, .56, 0x6e4b30, 0, 1, 0)); for (const s of [-1, 1]) g.add(box(.04, .2, .04, 0xe8c15a, s * .08, 1.05, .3)); return g; }
export function plant() { const g = new THREE.Group(); g.add(at(cyl(.18, .14, .35, 0xc0563a, 10), 0, .18, 0)); g.add(at(cyl(.155, .155, .02, 0x4a3324, 10), 0, .35, 0)); const b = bush(0x5a9e3c, .62); b.position.y = .32; g.add(b); return g; }

// ---------- trời, nước, cỏ ----------
export function sky(env = false) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: skyFns() + `varying vec3 vP;
      void main(){ vec3 d = normalize(vP); vec3 c = skyBase(vec3(d.x,max(d.y,0.),d.z)); float s = max(dot(d,uSunDir),0.);
      ${env ? 'c = mix(vec3(dot(c,vec3(.34))), c, .5)*1.05; c = mix(c, uHor*vec3(.52,.47,.34), smoothstep(.03,-.15,d.y)); c += uSunCol*pow(s,24.)*1.6;' : `
        vec2 p = d.xz/(d.y+.12)*1.05 + uTime*.006; float up = smoothstep(.015,.2,d.y);
        float n = fbm2(p + fbm2(p*.6)*.35), cl = smoothstep(.50,.74,n)*up, sd = fbm2(p + uSunDir.xz*.16);
        vec3 cc = mix(uCloud, uCloudSh, smoothstep(.45,.85,sd)*.85); cc += uSunCol*pow(s,8.)*.55*(1.-cl*.6);
        if(uStars>.01){ vec3 q = floor(d*190.); float st = step(.9975,h31(q)); c += st*uStars*up*(.5+.5*sin(uTime*2.+h31(q+3.)*40.)); }
        c = mix(c, cc, cl*.93);
        c += uSunCol*(smoothstep(.9994-.0006*uSunSize,.9998-.0004*uSunSize,s)*14. + pow(s,350.)*1.2)*(1.-cl*.8);`}
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), m); s.renderOrder = -1; s.frustumCulled = false; s.userData.sky = true; return s;
}
// mây giờ nằm trong shader trời; giữ hàm này để các vùng vẫn gọi được
export function cloud() { return new THREE.Group(); }
export function water(w, d, strip = false) {
  const m = new THREE.ShaderMaterial({
    transparent: true, fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U, t: { value: 0 }, sz: { value: new THREE.Vector2(w, d) }, deep: { value: new THREE.Color(0x0d6a92) }, light: { value: new THREE.Color(0x4fc4cf) } },
    vertexShader: `uniform float t; varying vec2 vU; varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vU = uv; vec4 wp = modelMatrix*vec4(position,1.); wp.y += (sin(wp.x*.7+t*1.3)+cos(wp.z*.9+t))*.018; vW = wp.xyz; vec4 mvPosition = viewMatrix*wp; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: skyFns() + `uniform float t; uniform vec3 deep, light, uCam; uniform vec2 sz; varying vec2 vU; varying vec3 vW;
      #include <fog_pars_fragment>
      float wv(vec2 p){ return vn2(p*.55+vec2(t*.32,t*.2))*1.1 + vn2(p*1.35-vec2(t*.42,t*.3))*.55 + vn2(p*3.6+vec2(-t*.7,t*.55))*.2; }
      void main(){
        vec2 c = vU-.5; float e = ${strip ? '(.5-abs(c.y))*sz.y' : '(.5-length(c))*min(sz.x,sz.y)'};
        vec3 V = uCam-vW; float dist = length(V); V /= dist; float amp = 1./(1.+dist*dist*.0011), nr = exp(-dist*.028);
        vec2 p = vW.xz; float h0 = wv(p), hx = wv(p+vec2(.12,0.)), hz = wv(p+vec2(0.,.12));
        vec3 N = normalize(vec3((h0-hx)*1.9*amp,1.,(h0-hz)*1.9*amp));
        float fr = .03+.97*pow(1.-max(dot(N,V),0.),5.); vec3 Rf = reflect(-V,N); Rf.y = abs(Rf.y);
        float dp = smoothstep(0., min(sz.y*.35,6.), e); float day = clamp(dot(uHor,vec3(.33)),.05,1.);
        vec3 col = mix(light, deep, dp)*day*mix(1.02,.82+.35*h0,nr); col = mix(col, skyBase(Rf), min(fr,.85)*.9);
        float sp = max(dot(Rf,uSunDir),0.); col += uSunCol*(pow(sp,700.)*9.+pow(sp,60.)*.5);
        float glt = vn2(p*7.+t*.9)*vn2(p*9.-t*1.1); col += uSunCol*smoothstep(.55,.8,glt)*.7*nr*(.4+sp); col *= 1.+(vn2(p*vec2(.03,.12)+t*.03)-.5)*.25*(1.-nr);
        float fo = smoothstep(.34,.0,e-.16*sin(t*1.1+p.x*1.7+p.y)-.22*vn2(p*2.6+t*.25)); col = mix(col, vec3(.93,.98,1.)*(.25+.75*day), fo*.8);
        gl_FragColor = vec4(col, mix(.82,.96,max(dp,fr)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const p = new THREE.Mesh(strip ? new THREE.PlaneGeometry(1, 1, 80, 4) : new THREE.CircleGeometry(.5, 40), m); p.scale.set(w, d, 1); p.rotation.x = -Math.PI / 2; p.userData.water = true;
  return p;
}
// cỏ do gfx.js tự trồng trên mọi mặt đất xanh; hàm này chỉ còn để các vùng cũ gọi
export function grassField() { const g = new THREE.Group(); g.userData.U = { t: { value: 0 } }; return g; }
// lá phong rơi
export function leaves(n, center, R) {
  const geo = new THREE.CircleGeometry(.085, 4), m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); geo.scale(1.25, .8, 1);
  const im = new THREE.InstancedMesh(geo, m, n), c = new THREE.Color(), D = [];
  for (let i = 0; i < n; i++) { im.setColorAt(i, c.set([0xd9442b, 0xec8a2e, 0xf2c23a][i % 3])); D.push({ x: center.x + (Math.random() - .5) * R * 2, y: Math.random() * 9, z: center.z + (Math.random() - .5) * R * 2, s: .4 + Math.random() * .6, p: Math.random() * 6 }); }
  const M = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  im.userData.update = (dt, t, cx, cz) => {
    D.forEach((d, i) => {
      d.y -= dt * d.s * .8; d.x += Math.sin(t * .8 + d.p) * dt * .5 + dt * .3; d.z += Math.cos(t * .6 + d.p) * dt * .3;
      if (d.y < 0.02) { d.y = 7 + Math.random() * 3; d.x = cx + (Math.random() - .5) * R * 2; d.z = cz + (Math.random() - .5) * R * 2; }
      e.set(t * d.s * 2 + d.p, t * d.s + d.p, 0); q.setFromEuler(e); M.compose(V.set(d.x, d.y, d.z), q, S); im.setMatrixAt(i, M);
    });
    im.instanceMatrix.needsUpdate = true;
  };
  im.frustumCulled = false; return im;
}
export function mountains() {
  // 3 lớp núi có sườn gồ ghề, lớp xa nhạt dần theo sương
  const g = new THREE.Group(), c = new THREE.Color(), lay = [[150, 30, 0x4f8a45, 1.7], [190, 58, 0x58826a, 4.1], [240, 88, 0x7391a8, 8.3]];
  const n1 = (a, F, s) => { const x = a * F, i = Math.floor(x), f = x - i, h = q => { const k = ((q % F) + F) % F, v = Math.sin((k + s) * 127.1) * 43758.5453; return v - Math.floor(v); }, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };
  lay.forEach(([R, H, col, sd], li) => {
    const A = pick(72, 120, 180), Y = 9, P = [], C = [], I = [];
    for (let i = 0; i <= A; i++) {
      const u = (i % A) / A, a = u * Math.PI * 2, top = H * (.3 + .5 * n1(u, 14, sd) + .32 * n1(u, 37, sd + 5));
      for (let j = 0; j <= Y; j++) {
        const v = j / Y, rg = (n1(u, 60, sd + Math.floor(j / 3)) - .5) * 26 * Math.sin(v * Math.PI), y = -5 + (top + 5) * Math.pow(v, .9), r = R - 38 * (1 - v) + rg; P.push(Math.cos(a) * r, y, Math.sin(a) * r);
        c.set(col).offsetHSL(0, 0, (v - .5) * .07 + (n1(u, 60, sd + j) - .5) * .05); const sn = Math.max(0, Math.min(1, (y - H * .66 - n1(u, 80, sd) * 12) / 4)); if (li) c.lerp(new THREE.Color(0xf6fafc), sn); C.push(c.r, c.g, c.b);
        if (i < A && j < Y) { const k = i * (Y + 1) + j; I.push(k, k + 1, k + Y + 1, k + 1, k + Y + 2, k + Y + 1); }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.userData.far = true; g.add(m);
  });
  g.userData.far = true; return g;
}
// một ngọn núi đứng riêng: sống núi gồ ghề, vách đá, tuyết trên đỉnh, rừng ở chân
export function peak(r, h, col) {
  const A = pick(40, 72, 120), Y = pick(10, 16, 26), sd = r * 1.37 + h * .71, P = [], C = [], I = [], c = new THREE.Color(), rock = new THREE.Color(0x7d8088), wood = new THREE.Color(0x3f7048), snow = new THREE.Color(0xf6fafc);
  const hh = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + sd) * 43758.5453; return v - Math.floor(v); }, n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hh(i, j) * (1 - u) + hh(i + 1, j) * u) * (1 - v) + (hh(i, j + 1) * (1 - u) + hh(i + 1, j + 1) * u) * v; };
  for (let i = 0; i <= A; i++) for (let j = 0; j <= Y; j++) {
    const a = (i % A) / A * Math.PI * 2, v = j / Y, x0 = Math.cos(a), z0 = Math.sin(a), rd = 1 - Math.abs(n2(x0 * 2.6 + 9, z0 * 2.6 + v * .8) * 2 - 1), k = n2(x0 * 7 + 20, z0 * 7 + v * 6);
    const w = Math.pow(1 - v, 1.18) * (1 + (rd - .5) * .75 * (1 - v * .5) + (k - .5) * .28), y = v * h + (k - .5) * h * .05 * (1 - v); P.push(x0 * r * w + v * v * r * .06, y - h / 2, z0 * r * w);
    const sn = Math.min(1, Math.max(0, (v - .6 + (rd - .5) * .3 + (k - .5) * .16) * 9)), wd = Math.min(1, Math.max(0, (.4 - v + (k - .5) * .3) * 6)); c.set(col).lerp(rock, .45).offsetHSL(0, 0, (k - .5) * .14).lerp(wood, wd * .8).lerp(snow, sn); C.push(c.r, c.g, c.b);
    if (i < A && j < Y) { const q = i * (Y + 1) + j; I.push(q, q + 1, q + Y + 1, q + 1, q + Y + 2, q + Y + 1); }
  }
  let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo = geo.toNonIndexed(); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.userData.far = true; return m;
}
// dấu hiệu trên đầu người dân
export function marker() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(.55, .55, 1); s.renderOrder = 10;
  s.userData.set = (kind) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 128, 128); s.visible = !!kind; if (!kind) return;
    const col = { new: '#ffb400', quest: '#2f9bff', done: '#3fbf5f', test: '#e8463a' }[kind];
    g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.font = '900 72px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText({ new: '!', quest: '?', done: '✓', test: '★' }[kind], 64, 70); t.needsUpdate = true;
  };
  return s;
}

// ---------- chợ ----------
// quầy hàng: mặt quầy hướng +z, mái bạt sọc
export function stall(o = {}) {
  const g = new THREE.Group(), w = o.w || 5, d = o.d || 2.6, c1 = o.c1 || 0xe8743b, c2 = o.c2 || 0xfdf6ea, wood = o.wood || 0x9a6a40;
  g.add(box(w, .95, .7, wood, 0, .48, d / 2 - .35));
  g.add(box(w + .1, .07, .8, shade(wood, .08), 0, .98, d / 2 - .35));
  g.add(box(w, 1.6, .1, shade(wood, -.06), 0, .8, -d / 2 + .05));
  g.add(box(w, .06, .5, wood, 0, 1.25, -d / 2 + .3)); g.add(box(w, .06, .5, wood, 0, 1.75, -d / 2 + .3));
  for (const [x, z] of [[-w / 2 + .08, d / 2 - .08], [w / 2 - .08, d / 2 - .08], [-w / 2 + .08, -d / 2 + .08], [w / 2 - .08, -d / 2 + .08]]) g.add(at(cyl(.06, .06, 2.9, wood, 6), x, 1.45, z));
  const n = Math.round(w / .5), sw = w / n;
  for (let i = 0; i < n; i++) {
    const s = box(sw, .06, d + .5, i % 2 ? c2 : c1, -w / 2 + sw * (i + .5), 2.95, .1); s.rotation.x = -.18; g.add(s);
    const v = box(sw, .38, .03, i % 2 ? c2 : c1, -w / 2 + sw * (i + .5), 2.72, d / 2 + .4); g.add(v);
  }
  return g;
}
export function crate(fill, n = 9, r = .09, w = .6, d = .42) {
  const g = new THREE.Group();
  g.add(box(w, .26, d, 0xb98a55, 0, .13, 0));
  for (const s of [-1, 1]) g.add(box(w + .02, .05, .03, 0x8a6236, 0, .2, s * d / 2));
  const m = typeof fill === 'object' ? fill : mat(fill, { flat: false, r: .5 });
  for (let i = 0; i < n; i++) { const b = sphere(r, m, 10, 8); b.position.set((i % 3 - 1) * (w / 3.4), .27 + (i > 5 ? r * .9 : 0), ((i / 3 | 0) % 2 - .5) * (d / 2.6)); g.add(b); }
  return g;
}
export function produce(kind) {
  const g = new THREE.Group();
  if (kind === 'banana') { g.add(box(.6, .26, .42, 0xb98a55, 0, .13, 0)); for (let i = 0; i < 4; i++) { const b = capsule(.04, .22, 0xf2d03a); b.rotation.z = 1.2; b.rotation.y = i * .4; b.position.set(-.15 + i * .1, .32, (i % 2 - .5) * .12); g.add(b); } return g; }
  if (kind === 'carrot') { g.add(box(.6, .26, .42, 0xb98a55, 0, .13, 0)); for (let i = 0; i < 7; i++) { const c = sh(new THREE.Mesh(new THREE.ConeGeometry(.04, .3, 6), mat(0xec7a1e))); c.rotation.z = Math.PI / 2; c.position.set(-.12 + (i % 3) * .1, .3 + (i / 3 | 0) * .05, -.12 + (i % 4) * .08); g.add(c); g.add(at(ball(.04, 0x3f8a2e), c.position.x - .17, c.position.y, c.position.z)); } return g; }
  if (kind === 'cabbage') return crate(0x7fbf4a, 6, .13);
  if (kind === 'grapes') return crate(0x7a3f8f, 9, .08);
  return crate({ apple: 0xd9302b, orange: 0xf08a1e, tomato: 0xe3402e, potato: 0xb08a55, lemon: 0xf5d82e, onion: 0xc79a6a, strawberry: 0xe0283c }[kind] || 0xd9302b);
}
export function watermelon() { const g = new THREE.Group(); const m = sphere(.32, mat(0x3f8a3a, { flat: false, r: .4 }), 16, 12); m.scale.set(1.25, .9, 1); m.position.y = .29; g.add(m); for (let i = 0; i < 5; i++) { const s = box(.02, .5, .62, 0x2a5e2a, 0, .29, 0); s.rotation.y = i / 5 * Math.PI; s.scale.set(1, 1, 1); } return g; }
export function basket(color = 0xf2c230, fill) {
  const g = new THREE.Group(); g.add(at(cyl(.36, .28, .34, color, 14), 0, .17, 0));
  const hd = sh(new THREE.Mesh(new THREE.TorusGeometry(.3, .025, 6, 18, Math.PI), mat(shade(color, -.1)))); hd.position.y = .34; g.add(hd);
  if (fill) for (let i = 0; i < 9; i++) g.add(at(sphere(.08, fill, 10, 8), Math.cos(i * 2.4) * .18, .36 + (i % 3) * .03, Math.sin(i * 2.4) * .18));
  return g;
}
export function umbrella(c1 = 0xd9302b, c2 = 0xfdf6ea, r = 2.2) {
  const g = new THREE.Group(); g.add(at(cyl(.05, .07, 2.6, 0xeeeeee, 8, { m: .4 }), 0, 1.3, 0));
  const n = 10;
  for (let i = 0; i < n; i++) { const seg = sh(new THREE.Mesh(new THREE.ConeGeometry(r, .7, n, 1, true, i / n * Math.PI * 2, Math.PI * 2 / n), mat(i % 2 ? c2 : c1, { ds: true }))); seg.position.y = 2.75; g.add(seg); }
  g.add(at(cyl(.08, .08, .2, c1, 8), 0, 3.15, 0));
  g.add(at(cyl(1.1, 1.1, .3, 0x9a9590, 16), 0, .15, 0));
  return g;
}
export function fountain() {
  const g = new THREE.Group(), stone = 0xd8cfc0;
  g.add(at(cyl(2.6, 2.7, .6, stone, 24), 0, .3, 0));
  const wm = new THREE.MeshStandardMaterial({ color: 0x5fb8d8, roughness: .15, metalness: .1, transparent: true, opacity: .85, emissive: 0x1a5a70, emissiveIntensity: .25 });
  g.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, .05, 24), wm), false, true), 0, .55, 0));
  g.add(at(cyl(.35, .5, 1.6, stone, 10), 0, 1.2, 0));
  g.add(at(cyl(1.1, .5, .3, stone, 16), 0, 2.0, 0));
  g.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, .04, 16), wm), false, false), 0, 2.15, 0));
  g.add(at(cyl(.12, .18, .7, stone, 8), 0, 2.45, 0));
  // tia nước
  const N = 48, dm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.06, 0), new THREE.MeshBasicMaterial({ color: 0xcdefff, transparent: true, opacity: .8 }), N);
  g.add(dm); const M = new THREE.Matrix4();
  g.userData.update = t => {
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2 * 6 % (Math.PI * 2), p = (t * .9 + i / N) % 1, ring = i % 2;
      const R = ring ? .95 * p : 1.9 * p, y = ring ? 2.8 + p * 1.2 - p * p * 2.2 : 2.3 + p * 1.0 - p * p * 2.6;
      M.makeTranslation(Math.cos(a) * R, Math.max(.6, y), Math.sin(a) * R); dm.setMatrixAt(i, M);
    }
    dm.instanceMatrix.needsUpdate = true;
  };
  return g;
}
export function truck(color = 0x2f6fd0) {
  const g = new THREE.Group();
  g.add(box(4.4, .5, 1.9, 0x333333, 0, .55, 0));
  g.add(box(1.6, 1.3, 1.9, color, 1.4, 1.35, 0, { r: .4 }));
  g.add(box(.05, .6, 1.6, mat(0x9fd3ea, { r: .1, m: .3 }), 2.21, 1.6, 0));
  for (const s of [-1, 1]) g.add(box(.8, .5, .04, mat(0x9fd3ea, { r: .1, m: .3 }), 1.45, 1.6, s * .96));
  g.add(box(2.7, .12, 1.9, color, -.75, .86, 0));
  for (const s of [-1, 1]) g.add(box(2.7, .5, .08, color, -.75, 1.15, s * .91));
  g.add(box(.08, .5, 1.9, color, -2.06, 1.15, 0));
  for (const [x, z] of [[1.4, .95], [1.4, -.95], [-1.4, .95], [-1.4, -.95]]) { const w = cyl(.38, .38, .26, 0x1d1d1d, 14); w.rotation.x = Math.PI / 2; w.position.set(x, .38, z); g.add(w); }
  g.add(box(.1, .2, .4, 0xfff2b0, 2.22, .9, .6)); g.add(box(.1, .2, .4, 0xfff2b0, 2.22, .9, -.6));
  return g;
}
export function bunting(len, colors = [0xe8743b, 0xf2c230, 0x3fa34d, 0x2f6fd0, 0xd24d6b]) {
  const g = new THREE.Group(), n = Math.round(len / .45);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, len, 4), mat(0x555555)); line.rotation.z = Math.PI / 2; g.add(line);
  const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.17, 0, 0), new THREE.Vector3(.17, 0, 0), new THREE.Vector3(0, -.36, 0)]); tri.computeVertexNormals();
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + .5) * len / n, sag = -Math.sin((i + .5) / n * Math.PI) * .5; const f = new THREE.Mesh(tri, mat(colors[i % colors.length], { ds: true })); f.position.set(x, sag, 0); g.add(f); if (i === 0) line.position.y = 0; }
  // dây võng: dựng lại bằng các đoạn
  g.remove(line);
  for (let i = 0; i < n; i++) { const xa = -len / 2 + i * len / n, xb = xa + len / n, ya = -Math.sin(i / n * Math.PI) * .5, yb = -Math.sin((i + 1) / n * Math.PI) * .5; const sg = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, Math.hypot(xb - xa, yb - ya), 3), mat(0x555555)); sg.position.set((xa + xb) / 2, (ya + yb) / 2, 0); sg.rotation.z = Math.PI / 2 + Math.atan2(yb - ya, xb - xa); g.add(sg); }
  return g;
}
export function kite(color = 0xd9302b, c2 = 0xf2c230) {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(0, .45); s.lineTo(.28, 0); s.lineTo(0, -.6); s.lineTo(-.28, 0); s.lineTo(0, .45);
  g.add(new THREE.Mesh(new THREE.ShapeGeometry(s), mat(color, { ds: true })));
  const s2 = new THREE.Shape(); s2.moveTo(0, .45); s2.lineTo(.28, 0); s2.lineTo(0, 0); s2.lineTo(0, .45);
  const m2 = new THREE.Mesh(new THREE.ShapeGeometry(s2), mat(c2, { ds: true })); m2.position.z = .005; g.add(m2);
  for (let i = 0; i < 4; i++) g.add(at(box(.08, .05, .01, i % 2 ? c2 : color), Math.sin(i) * .05, -.7 - i * .14, 0));
  return g;
}
export function balloons(colors = [0xd9302b, 0x2f6fd0, 0xf2c230, 0x3fa34d, 0xd24d6b], h = 2.4) {
  const g = new THREE.Group();
  colors.forEach((c, i) => {
    const a = i / colors.length * Math.PI * 2, x = Math.cos(a) * .3, z = Math.sin(a) * .3, y = h + (i % 2) * .3;
    const b = sphere(.24, mat(c, { flat: false, r: .25 }), 14, 12); b.scale.y = 1.15; b.position.set(x, y, z); g.add(b);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, y, 3), mat(0xffffff)); st.position.set(x / 2, y / 2, z / 2); st.rotation.set(z * .5 / y * 2, 0, -x * .5 / y * 2); g.add(st);
  });
  g.add(at(box(.15, .12, .15, 0x8a6236), 0, .06, 0));
  return g;
}
export function teddy(color = 0xb07a48) {
  const g = new THREE.Group(), m = mat(color, { flat: false, r: 1 });
  g.add(at(sphere(.13, m), 0, .14, 0)); g.add(at(sphere(.1, m), 0, .32, 0));
  for (const s of [-1, 1]) { g.add(at(sphere(.04, m), s * .07, .41, 0)); g.add(at(sphere(.045, m), s * .12, .17, .05)); g.add(at(sphere(.05, m), s * .07, .04, .07)); g.add(at(sphere(.012, 0x222222), s * .035, .34, .09)); }
  g.add(at(sphere(.035, mat(0xe8d2b0, { flat: false })), 0, .3, .09));
  return g;
}
export function clothesRack(items) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(at(cyl(.025, .025, 1.7, 0x888888, 6, { m: .6 }), s * 1.1, .85, 0));
  const bar = cyl(.02, .02, 2.3, 0x999999, 6, { m: .6 }); bar.rotation.z = Math.PI / 2; bar.position.y = 1.68; g.add(bar);
  for (const s of [-1, 1]) g.add(at(box(.08, .04, .7, 0x666666), s * 1.1, .02, 0));
  items.forEach((it, i) => {
    const x = -.9 + i * (1.8 / Math.max(1, items.length - 1)), c = it.c, cm = mat(c, { flat: false });
    const hg = new THREE.Group(); hg.position.set(x, 1.62, 0);
    if (it.t === 'dress') { const top = box(.26, .28, .09, cm, 0, -.22, 0); const sk = sh(new THREE.Mesh(new THREE.CylinderGeometry(.13, .24, .45, 10, 1, true), mat(c, { ds: true, flat: false }))); sk.position.y = -.58; hg.add(top, sk); }
    else if (it.t === 'jeans') { for (const s of [-1, 1]) hg.add(at(box(.13, .75, .08, cm), s * .08, -.45, 0)); hg.add(at(box(.3, .1, .08, cm), 0, -.08, 0)); }
    else { hg.add(at(box(.42, .5, .1, cm), 0, -.32, 0)); for (const s of [-1, 1]) { const sl = box(.12, it.t === 'jacket' ? .45 : .18, .09, cm, s * .25, it.t === 'jacket' ? -.3 : -.15, 0); sl.rotation.z = s * .2; hg.add(sl); } }
    hg.rotation.y = Math.PI / 2 * .85; g.add(hg);
  });
  return g;
}
export function iceCreamCart() {
  const g = new THREE.Group();
  g.add(box(1.5, .9, .8, 0xfdf6ea, 0, .75, 0, { r: .4 }));
  g.add(box(1.52, .2, .82, 0xf28bb3, 0, 1.0, 0));
  for (const s of [-1, 1]) { const w = cyl(.28, .28, .08, 0x2a2a2a, 14); w.rotation.x = Math.PI / 2; w.position.set(s * .5, .28, .42); g.add(w); }
  g.add(at(cyl(.03, .03, 1.5, 0xdddddd, 6), .6, 1.9, 0));
  const top = sh(new THREE.Mesh(new THREE.ConeGeometry(.9, .45, 8), mat(0xf28bb3))); top.position.set(.6, 2.75, 0); g.add(top);
  for (let i = 0; i < 3; i++) { g.add(at(sphere(.1, mat([0xffe0ec, 0x8a5a36, 0xfff2b0][i], { flat: false }), 10, 8), -.4 + i * .3, 1.25, 0)); }
  return g;
}
export function aframe(lines, o = {}) {
  const g = new THREE.Group(), w = o.w || .8, h = o.h || 1.1;
  const tex = textTex(lines, { bg: o.bg || '#25302a', fg: o.fg || '#fdf6ea', bd: o.bd || '#c9a46a', w: 360, h: Math.round(360 * h / w), fs: o.fs });
  for (const s of [-1, 1]) {
    const b = new THREE.Group(); b.rotation.x = s * .2; b.position.z = s * .12;
    b.add(at(box(w + .08, h + .08, .04, 0x6e4b30), 0, h / 2 + .05, 0));
    const p = panel(w, h, tex); p.position.set(0, h / 2 + .05, s * .025); if (s < 0) p.rotation.y = Math.PI; b.add(p);
    g.add(b);
  }
  return g;
}
export function priceTag(text, o = {}) {
  const w = o.w || .5, h = o.h || .3;
  const p = panel(w, h, textTex([text], { bg: o.bg || '#fdf6ea', fg: o.fg || '#c0392b', bd: o.fg || '#c0392b', w: Math.round(560 * w), h: Math.round(560 * h), fs: o.fs }));
  return p;
}
export function cup(color = 0xffffff) { const g = new THREE.Group(); g.add(at(cyl(.05, .04, .09, color, 10), 0, .045, 0)); g.add(at(cyl(.08, .08, .01, color, 12), 0, .005, 0)); return g; }
// thùng rác và nhà chim (từ dọc đường)
export function bin(color = 0x3f7a4a) { const g = new THREE.Group(); g.add(at(cyl(.28, .24, .8, color, 12), 0, .4, 0)); g.add(at(cyl(.31, .31, .06, shade(color, -.08), 12), 0, .83, 0)); g.add(at(box(.18, .05, .05, 0x2d3a3a), 0, .88, 0)); return g; }
export function birdHouse() { const g = new THREE.Group(); g.add(at(cyl(.05, .06, 2.2, 0x6b4a2e, 6), 0, 1.1, 0)); g.add(at(box(.42, .46, .38, 0xf2c230), 0, 2.4, 0)); const r = new THREE.Mesh(new THREE.ConeGeometry(.38, .3, 4), mat(0xd9302b)); r.rotation.y = Math.PI / 4; r.position.y = 2.78; g.add(sh(r)); g.add(at(cyl(.07, .07, .03, 0x2a1d18, 10).rotateX(Math.PI / 2), 0, 2.45, .2)); return g; }
