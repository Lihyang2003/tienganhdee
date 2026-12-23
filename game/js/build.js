// Bộ dựng hình low-poly bằng code: nhà, cây, người, thú, biển hiệu, đồ vật, trời, nước, cỏ.
import * as THREE from 'three';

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
const LEAF = { red: [0xd9442b, 0xc23a26, 0xe8642f], orange: [0xec8a2e, 0xf2a33a, 0xdc6f25], yellow: [0xf2c23a, 0xe7b02c, 0xf6d35a], green: [0x5f9e3f, 0x4f8c36, 0x74b04a], pine: [0x2f6b45, 0x2a5e3d, 0x3a7a50] };
export function tree(kind = 'red', s = 1) {
  const g = new THREE.Group(), C = LEAF[kind];
  if (kind === 'pine') {
    g.add(at(cyl(.12 * s, .2 * s, 1.2 * s, 0x6b4a2e, 6), 0, .6 * s, 0));
    for (let i = 0; i < 3; i++) { const c = sh(new THREE.Mesh(new THREE.ConeGeometry((1.5 - i * .38) * s, 1.6 * s, 7), mat(C[i % 3]))); c.position.y = (1.4 + i * .9) * s; g.add(c); }
    return g;
  }
  const tr = cyl(.14 * s, .26 * s, 2.4 * s, 0x6e4b30, 7); tr.position.y = 1.2 * s; g.add(tr);
  const br = cyl(.06 * s, .1 * s, 1.2 * s, 0x6e4b30, 5); br.position.set(.35 * s, 2.2 * s, 0); br.rotation.z = -.7; g.add(br);
  const blobs = [[0, 3.2, 0, 1.45], [.9, 2.8, .3, 1.0], [-.8, 2.9, -.2, 1.05], [.2, 2.7, -.9, .95], [-.2, 3.9, .2, .95], [.1, 2.8, .9, .9]];
  blobs.forEach(([x, y, z, r], i) => { const b = ball(r * s, C[i % 3], 1); b.position.set(x * s, y * s, z * s); b.rotation.set(i, i * 2, 0); g.add(b); });
  return g;
}
export function bush(color = 0x4f8c36, s = 1) {
  const g = new THREE.Group();
  [[0, .45, 0, .6], [.5, .35, .1, .45], [-.45, .38, -.1, .48]].forEach(([x, y, z, r], i) => { const b = ball(r * s, shade(color, i * .04), 1); b.position.set(x * s, y * s, z * s); g.add(b); });
  return g;
}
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
export function person(o) {
  const g = new THREE.Group(), H = o.h || 1.7, k = H / 1.7;
  const skin = mat(o.skin || 0xf1c7a5, { flat: false, r: .7 }), shirt = mat(o.shirt, { flat: false }), pants = mat(o.pants || 0x34495e, { flat: false });
  const body = new THREE.Group(); g.add(body);
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * .11 * k, .84 * k, 0);
    leg.add(at(capsule(.085 * k, .55 * k, o.skirt ? skin : pants), 0, -.4 * k, 0));
    leg.add(at(box(.15 * k, .09 * k, .26 * k, o.shoes || 0x3b2a22), 0, -.79 * k, .04 * k));
    body.add(leg); legs.push(leg);
  }
  const torso = new THREE.Group(); torso.position.y = .84 * k; body.add(torso);
  const chest = capsule(.2 * k, .38 * k, shirt); chest.position.y = .32 * k; chest.scale.set(1, 1, .72); torso.add(chest);
  if (o.skirt) { const sk = sh(new THREE.Mesh(new THREE.ConeGeometry(.3 * k, .5 * k, 10, 1, true), mat(o.skirt, { flat: false, ds: true }))); sk.position.y = .02 * k; torso.add(sk); }
  if (o.apron) torso.add(at(box(.3 * k, .5 * k, .02, o.apron), 0, .2 * k, .15 * k));
  if (o.overalls) { torso.add(at(box(.3 * k, .3 * k, .02, o.overalls), 0, .25 * k, .15 * k)); }
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * .27 * k, .55 * k, 0);
    arm.add(at(capsule(.065 * k, .42 * k, o.sleeve === 'short' ? skin : shirt), 0, -.25 * k, 0));
    arm.add(at(sphere(.07 * k, skin), 0, -.52 * k, 0));
    arm.rotation.z = s * .08; torso.add(arm); arms.push(arm);
  }
  const head = new THREE.Group(); head.position.y = .84 * k + .78 * k; body.add(head);
  head.add(at(capsule(.06 * k, .06 * k, skin), 0, -.1 * k, 0));
  const hd = sphere(.17 * k, skin, 16, 12); hd.scale.set(1, 1.08, 1); head.add(hd);
  const eye = mat(0x2a1d18, { flat: false, r: .3 });
  for (const s of [-1, 1]) {
    head.add(at(sphere(.022 * k, eye, 8, 6), s * .06 * k, .02 * k, .155 * k));
    head.add(at(sphere(.008 * k, 0xffffff, 6, 4), s * .06 * k + .006, .03 * k, .172 * k));
    head.add(at(sphere(.03 * k, mat(0xf08a7a, { op: .45, flat: false }), 8, 6), s * .1 * k, -.04 * k, .135 * k));
  }
  head.add(at(sphere(.025 * k, skin, 8, 6), 0, -.02 * k, .17 * k));
  const smile = sh(new THREE.Mesh(new THREE.TorusGeometry(.04 * k, .008 * k, 4, 10, Math.PI), eye)); smile.position.set(0, -.07 * k, .155 * k); smile.rotation.z = Math.PI; head.add(smile);
  const hair = mat(o.hair || 0x3b2618, { flat: false, r: .9 }), st = o.style || 'short';
  if (st !== 'bald') {
    const cap = sh(new THREE.Mesh(new THREE.SphereGeometry(.182 * k, 16, 10, 0, Math.PI * 2, 0, Math.PI * (st === 'long' || st === 'bun' || st === 'braids' ? .58 : .5)), hair));
    cap.position.y = .02 * k; cap.rotation.x = -.25; head.add(cap);
  }
  if (st === 'bun') head.add(at(sphere(.09 * k, hair), 0, .13 * k, -.13 * k));
  if (st === 'curly') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; head.add(at(sphere(.07 * k, hair, 8, 6), Math.cos(a) * .15 * k, .1 * k + Math.sin(i * 1.7) * .03, Math.sin(a) * .13 * k - .02)); }
  if (st === 'long') head.add(at(box(.34 * k, .36 * k, .12 * k, hair), 0, -.1 * k, -.11 * k));
  if (st === 'braids') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) head.add(at(sphere(.045 * k, hair, 8, 6), s * .16 * k, (-.08 - i * .08) * k, -.04 * k));
  if (o.glasses) for (const s of [-1, 1]) { const r = sh(new THREE.Mesh(new THREE.TorusGeometry(.04 * k, .007 * k, 4, 12), mat(o.glasses, { flat: false }))); r.position.set(s * .062 * k, .02 * k, .165 * k); head.add(r); }
  if (o.mustache) head.add(at(box(.1 * k, .025 * k, .03 * k, o.hair || 0x222222), 0, -.045 * k, .165 * k));
  if (o.beard) { const bd = at(sphere(.13 * k, hair, 10, 8), 0, -.1 * k, .07 * k); bd.scale.set(1, .8, .7); head.add(bd); }
  if (o.hat) {
    const hm = mat(o.hat, { flat: false, r: .8 });
    if (o.hatType === 'cap') { const c = sh(new THREE.Mesh(new THREE.SphereGeometry(.19 * k, 14, 8, 0, Math.PI * 2, 0, Math.PI * .42), hm)); c.position.y = .05 * k; c.rotation.x = .12; head.add(c); head.add(at(box(.2 * k, .02 * k, .1 * k, hm), 0, .1 * k, .17 * k)); }
    else { head.add(at(cyl(.3 * k, .3 * k, .02 * k, hm, 18), 0, .11 * k, 0)); head.add(at(cyl(.14 * k, .17 * k, .15 * k, hm, 16), 0, .19 * k, 0)); head.add(at(cyl(.172 * k, .172 * k, .035 * k, o.band || 0xffffff, 16), 0, .135 * k, 0)); }
  }
  g.userData.rig = { body, head, arms, legs, torso, k };
  return g;
}
// cử động: idle thở, vẫy tay khi nói, đi bộ
export function animPerson(p, t, mode = 'idle', ph = 0) {
  const r = p.userData.rig; if (!r) return;
  const b = Math.sin(t * 2.2 + ph);
  r.torso.scale.y = 1 + b * .012; r.head.position.y = r.k * 1.62 + b * .006;
  if (mode === 'walk') {
    const s = Math.sin(t * 8 + ph);
    r.legs[0].rotation.x = s * .55; r.legs[1].rotation.x = -s * .55;
    r.arms[0].rotation.x = -s * .45; r.arms[1].rotation.x = s * .45;
    r.body.position.y = Math.abs(Math.cos(t * 8 + ph)) * .04;
  } else if (mode === 'talk') {
    r.arms[1].rotation.x = -1.1 + Math.sin(t * 5) * .25; r.arms[1].rotation.z = .25;
    r.arms[0].rotation.x = Math.sin(t * 1.5) * .05;
    r.head.rotation.z = Math.sin(t * 3) * .04;
  } else if (mode === 'sit') {
    r.legs.forEach(l => (l.rotation.x = -1.5)); r.body.position.y = -.42 * r.k;
    r.arms.forEach(a => (a.rotation.x = -.9));
  } else {
    r.arms[0].rotation.x = Math.sin(t * 1.3 + ph) * .04; r.arms[1].rotation.x = -Math.sin(t * 1.3 + ph) * .04; r.arms[1].rotation.z = .08;
    r.head.rotation.z *= .9;
    r.legs.forEach(l => (l.rotation.x *= .8)); r.body.position.y *= .8;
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
  const g = new THREE.Group();
  g.add(at(cyl(.07, .1, 4, 0x2d3a3a, 8), 0, 2, 0));
  g.add(at(box(.5, .08, .08, 0x2d3a3a), .22, 3.9, 0));
  const l = sh(new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, .3, 6), mat(0x2d3a3a)), true, false); l.position.set(.45, 3.82, 0); g.add(l);
  g.add(at(sphere(.1, mat(0xfff1c4, { e: 0xffd27a, ei: .9, flat: false })), .45, 3.68, 0));
  return g;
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
export function car(color) {
  const g = new THREE.Group(), body = mat(color, { r: .35, m: .35, flat: false });
  g.add(at(sh(new THREE.Mesh(new THREE.BoxGeometry(3.8, .7, 1.7), body)), 0, .6, 0));
  const top = sh(new THREE.Mesh(new THREE.BoxGeometry(2.1, .62, 1.55), body)); top.position.set(-.2, 1.25, 0); g.add(top);
  g.add(at(box(2.14, .46, 1.58, mat(0x223344, { r: .1, m: .5 })), -.2, 1.25, 0));
  for (const s of [-1, 1]) g.add(box(.05, .1, 1.5, 0xfff3c0, s * 1.9, .7, 0, { e: 0xfff0b0, ei: s > 0 ? .6 : 0 }));
  for (const [x, z] of [[1.2, .8], [1.2, -.8], [-1.2, .8], [-1.2, -.8]]) { const w = cyl(.33, .33, .24, 0x1d1d1f, 12); w.rotation.x = Math.PI / 2; w.position.set(x, .33, z); g.add(w); g.add(at(cyl(.15, .15, .26, 0xbfc4c8, 8).rotateX(Math.PI / 2), x, .33, z)); }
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
  const g = new THREE.Group(), y = mat(0xf2b233, { r: .4, m: .2, flat: false });
  g.add(at(sh(new THREE.Mesh(new THREE.BoxGeometry(8, 2.6, 2.5), y)), 0, 1.8, 0));
  for (let i = 0; i < 5; i++) g.add(box(1.2, .9, 2.52, mat(0x223344, { r: .1, m: .5 }), -3 + i * 1.5, 2.3, 0));
  g.add(box(.05, 1.4, 2.0, mat(0x223344, { r: .1, m: .5 }), 4.0, 2.1, 0));
  g.add(box(8.02, .25, 2.52, 0x2f5fa8, 0, 1.2, 0));
  for (const [x, z] of [[2.6, 1.2], [2.6, -1.2], [-2.6, 1.2], [-2.6, -1.2]]) g.add(at(cyl(.48, .48, .3, 0x1d1d1f, 12).rotateX(Math.PI / 2), x, .5, z));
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
export function plant() { const g = new THREE.Group(); g.add(at(cyl(.18, .14, .35, 0xc0563a, 10), 0, .18, 0)); g.add(at(ball(.3, 0x4f8c36, 1), 0, .6, 0)); return g; }

// ---------- trời, nước, cỏ ----------
export function sky() {
  const g = new THREE.SphereGeometry(400, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x3d8fe0) }, mid: { value: new THREE.Color(0x9fd2f5) }, hor: { value: new THREE.Color(0xffe2bd) }, sun: { value: new THREE.Vector3(.5, .45, -.6).normalize() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 top, mid, hor, sun; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(hor, mid, smoothstep(-.02, .18, h)); c = mix(c, top, smoothstep(.18, .75, h));
        float s = max(dot(normalize(vP), sun), 0.); c += vec3(1.,.85,.6) * (pow(s, 900.) * 3. + pow(s, 12.) * .25);
        gl_FragColor = vec4(c, 1.); }`,
  });
  const s = new THREE.Mesh(g, m); s.renderOrder = -1; return s;
}
export function cloud() {
  const g = new THREE.Group(), m = mat(0xffffff, { r: 1, e: 0xffffff, ei: .35 });
  const n = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + Math.random() * 2.2, 1), m); b.position.set(i * 2.6 - n * 1.3, Math.random() * 1.2, (Math.random() - .5) * 2.5); b.scale.y = .65; g.add(b); }
  return g;
}
export function water(w, d, strip = false) {
  const m = new THREE.ShaderMaterial({
    transparent: true, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, deep: { value: new THREE.Color(0x1f7fa6) }, light: { value: new THREE.Color(0x7fd6e8) } }]),
    vertexShader: `uniform float t; varying vec2 vU; varying vec3 vW; #include <fog_pars_vertex>
      void main(){ vU = uv; vec3 p = position; p.z += sin(p.x*1.3+t*1.6)*.03 + cos(p.y*1.7+t*1.2)*.03; vec4 wp = modelMatrix*vec4(p,1.); vW = wp.xyz; vec4 mvPosition = viewMatrix*wp; gl_Position = projectionMatrix*mvPosition; #include <fog_vertex> }`.replace(/#include <(\w+)>/g, '\n#include <$1>\n'),
    fragmentShader: `uniform float t; uniform vec3 deep, light; varying vec2 vU; varying vec3 vW; #include <fog_pars_fragment>
      void main(){ vec2 c = vU - .5; float e = ${strip ? 'smoothstep(.5, .18, abs(c.y))' : 'smoothstep(.5, .36, length(c))'}; vec3 col = mix(light, deep, e*.8);
        float r = sin(vW.x*3.1 + t*1.8) * sin(vW.z*2.7 - t*1.4); col += vec3(.9) * smoothstep(.86, .99, r) * .55;
        gl_FragColor = vec4(col, .9); #include <fog_fragment> }`.replace(/#include <(\w+)>/g, '\n#include <$1>\n'),
  });
  const p = new THREE.Mesh(strip ? new THREE.PlaneGeometry(1, 1, 80, 4) : new THREE.CircleGeometry(.5, 40), m); p.scale.set(w, d, 1); p.rotation.x = -Math.PI / 2; p.receiveShadow = true;
  // CircleGeometry uv: 0..1 nên tâm ở .5
  return p;
}
// cỏ: khóm 3 lá, lắc theo gió
export function grassField(n, area, avoid) {
  const geo = new THREE.BufferGeometry(), P = [];
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI, c = Math.cos(a) * .05, s = Math.sin(a) * .05; P.push(-c, 0, -s, c, 0, s, 0, .26, 0); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const U = { t: { value: 0 } };
  m.onBeforeCompile = s => { s.uniforms.t = U.t; s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 ip = instanceMatrix * vec4(0.,0.,0.,1.); transformed.x += sin(t*2.2 + ip.x*.6 + ip.z*.4) * position.y * .25; transformed.z += cos(t*1.7 + ip.z*.5) * position.y * .12;'); };
  const im = new THREE.InstancedMesh(geo, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const x = area[0] + Math.random() * (area[2] - area[0]), z = area[1] + Math.random() * (area[3] - area[1]);
    if (avoid(x, z)) continue;
    const sc = .6 + Math.random() * .6; q.setFromAxisAngle(Y, Math.random() * 6.28); S.set(sc, sc * (.8 + Math.random() * .6), sc);
    M.compose(V.set(x, 0, z), q, S); im.setMatrixAt(k, M); im.setColorAt(k, c.setHSL(.24 + Math.random() * .06, .5 + Math.random() * .2, .32 + Math.random() * .14)); k++;
  }
  im.count = k; im.receiveShadow = true; im.userData.U = U; return im;
}
// lá phong rơi
export function leaves(n, center, R) {
  const geo = new THREE.PlaneGeometry(.12, .1), m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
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
  const g = new THREE.Group(), C = [0x6f9a7a, 0x5f8a6e, 0x7ea889, 0x8fb4a0];
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, r = 150 + Math.random() * 40, h = 25 + Math.random() * 35;
    const m = new THREE.Mesh(new THREE.ConeGeometry(30 + Math.random() * 20, h, 6), mat(C[i % 4]));
    m.position.set(Math.cos(a) * r, h / 2 - 4, Math.sin(a) * r); m.rotation.y = Math.random(); g.add(m);
    if (h > 45) { const s = new THREE.Mesh(new THREE.ConeGeometry(8, 9, 6), mat(0xf4f7f8)); s.position.set(m.position.x, h - 8.5, m.position.z); s.rotation.y = m.rotation.y; g.add(s); }
  }
  return g;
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
