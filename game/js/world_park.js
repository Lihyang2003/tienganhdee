// Vùng 4 · Riverside Park: công viên mùa thu, nắng và có gió. Sông chảy ngang phía nam, cầu gỗ ở x = 0.
// Trục: x hướng đông, z hướng nam. Cổng công viên ở phía tây (x = -30), xe buýt đỗ ngoài cổng.
import * as THREE from 'three';
import * as B from './build.js';

export function buildPark(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-47, -26, 37.5, 25.6], spawn: { x: -36, z: 2.2, yaw: -Math.PI / 2 } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const RZ0 = 12.6, RZ1 = 19.4, RZ = (RZ0 + RZ1) / 2; // bờ bắc, bờ nam, giữa sông
  const wind = { a: -.5 }; // hướng gió (rad): mọi lá cờ, diều, chong chóng theo hướng này

  // ---------- nền cỏ (thung sông bằng phẳng chạy ra tận chân trời) ----------
  const gG = new THREE.PlaneGeometry(420, 420, 70, 70); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), far = (z > 7 && z < 25) ? 0 : Math.max(x - 40, -48 - x, z - 28, -29 - z, 0);
    pos.setY(i, far > 0 ? Math.min(far * .2, 10) * (.6 + Math.random() * .6) : 0);
    c.setHSL(.2 + Math.random() * .05, .45, .38 + Math.random() * .06); col.push(c.r, c.g, c.b);
  }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);

  // lối đi lát sỏi: đường chính, đường xuống cầu, đường men sông
  const gravel = rep => cvTex(128, 128, (g) => { g.fillStyle = '#d6c39d'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 420; i++) { g.fillStyle = `hsl(${32 + Math.random() * 10},${20 + Math.random() * 14}%,${58 + Math.random() * 22}%)`; g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 3, 2 + Math.random() * 2); } }, rep);
  flat(66, 3.4, gravel([24, 1.2]), -12, 0);
  flat(3, 9.6, gravel([1, 3.4]), 0, 6.5, .062);
  flat(66, 2.4, gravel([24, .9]), 3, 10.6, .064);
  add(B.box(18, .05, 8, 0x4d535b, -39, .025, 0, { r: .95 }));
  for (let x = -47; x < -31; x += 5) add(B.box(2.4, .02, .16, 0xf3ead2, x, .055, 0));
  add(B.box(18, .16, 2.4, 0xd8d3c8, -39, .08, -5.2)); add(B.box(18, .16, 2.4, 0xd8d3c8, -39, .08, 5.2));

  // ---------- sông, bờ đá, cầu gỗ ----------
  const river = add(B.water(400, RZ1 - RZ0 + .6, true), 0, RZ, 0, .05); W.anim.push(t => (river.material.uniforms.t.value = t));
  for (const z of [RZ0 - .15, RZ1 + .15]) add(B.box(400, .1, .5, 0xc9b48a, 0, .05, z, { r: 1 }));
  const stoneC = [0x9a958c, 0x8a857c, 0xaaa59a];
  for (let i = 0; i < 90; i++) { const x = -46 + i * .95 + Math.random() * .4, s = Math.random() < .5 ? RZ0 : RZ1; if (Math.abs(x) < 2.4) continue; const st = B.ball(.18 + Math.random() * .2, stoneC[i % 3], 0); st.position.set(x, .06, s + (Math.random() - .5) * .5); st.scale.y = .55; scene.add(st); }
  solid(-80, RZ0 - .1, -1.85, RZ1 + .1); solid(1.85, RZ0 - .1, 80, RZ1 + .1);
  // cầu: mặt cầu hơi cong, lan can hai bên
  const bridge = new THREE.Group(), BW = 0x9a6438, BD = 0x6e4426;
  for (let i = 0; i < 18; i++) { const z = -4.6 + i * .54, y = .2 + Math.cos((z / 4.8) * Math.PI / 2) * .28; bridge.add(B.box(3.5, .12, .5, i % 2 ? BW : B.shade(BW, .05), 0, y, z)); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) { const z = -4.5 + i * 1.5, y = .2 + Math.cos((z / 4.8) * Math.PI / 2) * .28; bridge.add(B.box(.16, 1.05, .16, BD, s * 1.72, y + .5, z)); }
    for (let i = 0; i < 6; i++) { const z0 = -4.5 + i * 1.5, z1 = z0 + 1.5, y0 = .2 + Math.cos((z0 / 4.8) * Math.PI / 2) * .28, y1 = .2 + Math.cos((z1 / 4.8) * Math.PI / 2) * .28; const r = B.box(.12, .1, 1.56, BW, s * 1.72, (y0 + y1) / 2 + 1, (z0 + z1) / 2); r.rotation.x = -Math.atan2(y1 - y0, 1.5); bridge.add(r); }
  }
  for (const z of [-2.4, 2.4]) bridge.add(B.box(3.2, .5, .5, BD, 0, -.05, z));
  add(bridge, 0, RZ);
  solid(-2, RZ0 - .4, -1.6, RZ1 + .4); solid(1.6, RZ0 - .4, 2, RZ1 + .4);

  // ---------- cổng công viên và hàng rào gỗ ----------
  const WD = 0x8a5a36, WD2 = 0x6e4426;
  for (const s of [-1, 1]) { add(B.box(.9, 3.4, .9, WD2, -30, 1.7, s * 4.6)); add(B.ball(.55, 0xd9442b, 1), -30, s * 4.6, 0, 3.75); round(-30, s * 4.6, .6); }
  const arch = new THREE.Group();
  arch.add(B.box(.34, .34, 9.4, WD2, 0, 3.3, 0));
  const gt = B.textTex(['RIVERSIDE PARK'], { bg: '#2f6b45', fg: '#fff3c4', bd: '#fff3c4', w: 1024, h: 96, fs: 66 });
  for (const s of [-1, 1]) { const gs = B.panel(8.2, .78, gt); gs.position.set(s * .19, 3.95, 0); gs.rotation.y = s * Math.PI / 2; arch.add(gs); }
  arch.add(B.box(.3, .9, .1, WD2, 0, 3.95, -4.2)); arch.add(B.box(.3, .9, .1, WD2, 0, 3.95, 4.2));
  add(arch, -30, 0); ia('p_gate', 'sign', arch, -30, -3.6, { h: 4, r: 3.4 });
  const fenceLine = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), f = B.fence(L, WD, 1.0); f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); f.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(f); solid(x0 - .1, z0 - .1, x1 + .1, z1 + .1); };
  fenceLine(-30, -25.5, -30, -5.2); fenceLine(-30, 5.2, -30, RZ0 - .3); fenceLine(-30, RZ1 + .3, -30, 25.6);
  fenceLine(-30, -25.5, 36.5, -25.5); fenceLine(36.5, -25.5, 36.5, RZ0 - .3); fenceLine(36.5, RZ1 + .3, 36.5, 25.6); fenceLine(-30, 25.6, 36.5, 25.6);
  // lá cờ trên cổng bay theo gió
  const flags = [];
  for (const s of [-1, 1]) { const f = add(B.flagPole(s < 0 ? 0xd9442b : 0xf2c230), -28.6, s * 6.2); f.scale.setScalar(.7); round(-28.6, s * 6.2, .25); flags.push(f); }

  // xe buýt (đi vùng khác)
  add(B.busStop(), -40, -6.3); solid(-41.6, -7.1, -38.4, -6.7);
  const bus = add(B.bus(), -40, -2.1, Math.PI); solid(-44, -3.4, -36, -.8);
  const busSign = B.panel(2.4, .42, B.textTex(['Oak School'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -36.4, -2.1, { h: 3.4, r: 4.5 });
  const sign = (id, lines, x, z, ry, o = {}) => { const s = add(B.signPost(lines, { w: 1.7, h: .8, y: 1.5, ...o }), x, z, ry); round(x, z, .25); ia(id, 'sign', s, x, z, { h: 2.1 }); return s; };
  sign('p_clean', ['Please keep', 'the park clean.'], -26.4, -3.4, .3, { bg: '#fdf6ea', fg: '#2f6b45', bd: '#2f6b45' });

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle') => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2 }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };

  // ---------- trạm thời tiết (cô June) ----------
  const scr = new THREE.Group();
  for (const [x, z] of [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]]) scr.add(B.box(.08, 1.2, .08, 0xf6f3ea, x, .6, z));
  scr.add(B.box(1, .8, .8, 0xfdfbf4, 0, 1.6, 0)); for (let i = 0; i < 5; i++) scr.add(B.box(.9, .03, .02, 0xd8d3c8, 0, 1.3 + i * .14, .41));
  const sr = new THREE.Mesh(new THREE.ConeGeometry(.8, .35, 4), B.mat(0xfdfbf4)); sr.rotation.y = Math.PI / 4; sr.position.y = 2.18; scr.add(sr);
  add(scr, -15.6, 6.4); solid(-16.2, 5.9, -15, 6.9); ia('p_station', 'thing', scr, -15.6, 5.2, { h: 1.8, r: 2.8 });
  // chong chóng đo gió (cốc quay) và mũi tên chỉ hướng gió
  const mast = add(B.cyl(.05, .07, 3.4, 0xb0b8bf, 8, { m: .6 }), -13.2, 7.2, 0, 1.7); round(-13.2, 7.2, .2);
  const cups = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, arm = B.box(.6, .03, .03, 0x9aa3a8); arm.position.set(Math.cos(a) * .3, 0, Math.sin(a) * .3); arm.rotation.y = -a; cups.add(arm); const cp = B.sphere(.08, 0xd9442b, 8, 6); cp.position.set(Math.cos(a) * .6, 0, Math.sin(a) * .6); cups.add(cp); }
  add(cups, -13.2, 7.2, 0, 3.45); W.anim.push((t, dt) => (cups.rotation.y += dt * 7));
  const vane = new THREE.Group(); vane.add(B.box(1.1, .05, .05, 0x2a2f36)); const tip = new THREE.Mesh(new THREE.ConeGeometry(.1, .25, 4), B.mat(0x2a2f36)); tip.rotation.z = -Math.PI / 2; tip.position.x = .6; vane.add(tip); vane.add(B.box(.05, .3, .3, 0x2a2f36, -.5, 0, 0));
  add(vane, -13.2, 7.2, 0, 3.05); W.anim.push(t => (vane.rotation.y = -wind.a + Math.PI + Math.sin(t * 1.7) * .15));
  ia('p_vane', 'thing', vane, -13.2, 6.2, { h: 3, r: 2.8 });
  // ống gió màu cam (gió càng mạnh càng thẳng)
  const sockPole = add(B.cyl(.04, .05, 2.8, 0xb0b8bf, 6), -17.4, 7.8, 0, 1.4); round(-17.4, 7.8, .2);
  const sock = new THREE.Group(); for (let i = 0; i < 4; i++) { const sg = new THREE.Mesh(new THREE.CylinderGeometry(.2 - i * .03, .17 - i * .03, .3, 10, 1, true), B.mat(i % 2 ? 0xfdf6ea : 0xe8743b, { ds: true })); sg.rotation.z = Math.PI / 2; sg.position.x = .16 + i * .3; sock.add(sg); }
  add(sock, -17.4, 7.8, 0, 2.65); W.anim.push(t => { sock.rotation.y = -wind.a + Math.sin(t * 2.1) * .2; sock.rotation.z = -.1 + Math.sin(t * 3.3) * .06; });
  // bảng dự báo thời tiết (đọc được)
  const fc = new THREE.Group();
  fc.add(B.box(3.1, 2.1, .1, WD2, 0, 1.95, 0)); for (const s of [-1, 1]) fc.add(B.box(.12, 1.95, .12, WD2, s * 1.4, .98, 0));
  const fcHead = B.panel(2.9, .5, B.textTex(['WEATHER'], { bg: '#2f6b45', w: 640, h: 110 })); fcHead.position.set(0, 2.72, .06); fc.add(fcHead);
  const fcRows = [['Today: sunny and windy', '#e8a23b'], ['Tomorrow: rainy and cold', '#4a78b8']];
  const icon = (kind) => cvTex(128, 128, (g) => {
    g.fillStyle = kind ? '#4a78b8' : '#e8a23b'; g.fillRect(0, 0, 128, 128);
    if (!kind) { g.fillStyle = '#ffe066'; g.beginPath(); g.arc(52, 58, 26, 0, 7); g.fill(); g.strokeStyle = '#ffe066'; g.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i / 8 * 7; g.beginPath(); g.moveTo(52 + Math.cos(a) * 34, 58 + Math.sin(a) * 34); g.lineTo(52 + Math.cos(a) * 44, 58 + Math.sin(a) * 44); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 7; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(70, 82 + i * 14); g.quadraticCurveTo(100, 74 + i * 14, 118, 86 + i * 14); g.stroke(); } }
    else { g.fillStyle = '#eef3f8'; for (const [x, y, r] of [[50, 54, 24], [76, 50, 28], [96, 60, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillRect(30, 56, 82, 22); g.strokeStyle = '#bfe3ff'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40 + i * 18, 90); g.lineTo(34 + i * 18, 112); g.stroke(); } }
  });
  const fcP = fcRows.map(([txt, bg], i) => { const p = B.panel(2.3, .6, B.textTex([txt], { bg, w: 640, h: 167, fs: 54 })); p.position.set(.3, 2.08 - i * .7, .06); fc.add(p); const ic = B.panel(.6, .6, icon(i)); ic.position.set(-1.15, 2.08 - i * .7, .06); fc.add(ic); return p; });
  add(fc, -10.6, 6.6, Math.PI); solid(-12.2, 6.3, -9, 6.9);
  fcP.forEach((p, i) => ia('w_fc' + i, 'word', p, -10.6, 5.4, { h: 2.1 - i * .6, r: 2.8, en: fcRows[i][0] }));
  P('june', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'bun', shirt: 0x6b8a3a, pants: 0x5a4a32, hat: 0x8a6a3a, h: 1.68 }, -13.4, 4.4, Math.PI);
  const clip = B.box(.24, .32, .03, 0x8a5a36); hold('june', clip, .26, .9, .2);

  // ---------- chú Jack câu cá trên bờ sông ----------
  P('jack', { skin: 0xe9bf9b, hair: 0x6b4a2e, style: 'short', shirt: 0x3a6b8a, pants: 0x5a6b4a, beard: true, hat: 0x5a6b4a, hatType: 'cap', h: 1.76 }, -20, 11.9, 0);
  const rod = new THREE.Group(); const rd = B.cyl(.015, .03, 3, 0x2a2f36, 5); rd.position.y = 1.5; rod.add(rd); rod.rotation.x = 1.0; hold('jack', rod, .24, .95, .2);
  const fl = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-19.76, 2.55, 14.6), new THREE.Vector3(-19.76, .05, 15.3)]), new THREE.LineBasicMaterial({ color: 0xeeeeee })); scene.add(fl);
  const bob = add(B.sphere(.06, 0xd9302b, 8, 6), -19.76, 15.3, 0, .07); W.anim.push(t => (bob.position.y = .07 + Math.sin(t * 2.6) * .02));
  add(B.box(.5, .32, .34, 0x2f6fd0, 0, .16, 0), -21, 11.6); round(-21, 11.6, .3);

  // ---------- bà Sue ngồi ghế đá cạnh đường chính ----------
  add(B.bench(), -6, 2.7, Math.PI); solid(-7, 2.3, -5, 3.2);
  P('sue', { skin: 0xf3d2bd, hair: 0xe8e4de, style: 'bun', shirt: 0xb85a7a, skirt: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.56 }, -6, 2.75, Math.PI, 'sit');
  W.npcs.sue.obj.position.y = .03;
  // bồn hoa dọc đường chính (bướm và ong bay quanh)
  for (const [x, z, cs] of [[-3, -2.9, [0xff6f91, 0xffc75f, 0xffffff]], [3.6, -2.9, [0xd65db1, 0xff9671, 0xfff3c4]], [9.6, -2.9, [0xffc75f, 0xff6f91, 0xe8743b]]]) add(B.flowerBed(4, 1.2, cs), x, z, 0, .02);

  // ---------- bàn cờ (ông Lee) và cây lớn có con sóc ----------
  const board = cvTex(128, 128, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#3a2a1a' : '#f0dcae'; g.fillRect(x * 16, y * 16, 16, 16); } });
  const chessT = (x, z) => { const g = new THREE.Group(); g.add(B.cyl(.12, .2, .72, 0x9a958c, 8)); g.children[0].position.y = .36; g.add(B.box(1, .08, 1, 0xb0aaa0, 0, .76, 0)); const top = B.panel(.82, .82, board); top.rotation.x = -Math.PI / 2; top.position.y = .805; g.add(top); for (const [sx, sz] of [[0, -.9], [0, .9]]) g.add(B.cyl(.22, .22, .45, 0x9a958c, 8)) && g.children[g.children.length - 1].position.set(sx, .22, sz); add(g, x, z); round(x, z, .62); return g; };
  const ct = chessT(-11.2, -6.4); chessT(-8, -6.4);
  for (let i = 0; i < 6; i++) { const pc = B.cyl(.03, .04, .09 + (i % 3) * .03, i % 2 ? 0x2a1a12 : 0xfdf6ea, 6); pc.position.set(-11.4 + (i % 3) * .2, .85, -6.6 + (i / 3 | 0) * .4); scene.add(pc); }
  ia('p_chess', 'thing', ct, -11.2, -5.2, { h: 1, r: 2.6 });
  P('lee', { skin: 0xe9c4a4, hair: 0xb8b8b8, style: 'bald', shirt: 0x8a3b4a, pants: 0x4a4a5a, glasses: 0x2a2a2a, mustache: true, h: 1.7 }, -11.2, -7.6, 0);
  const bigTree = add(B.tree('orange', 1.6), -15.4, -9.6, .4); round(-15.4, -9.6, .7);
  // con sóc trên cành (nhiệm vụ)
  const squirrel = new THREE.Group(); { const m = B.mat(0xb8642a, { flat: false }); const b = B.capsule(.07, .12, m); b.rotation.z = Math.PI / 2 - .5; b.position.y = .1; squirrel.add(b); squirrel.add(B.sphere(.07, m)); squirrel.children[1].position.set(.13, .2, 0); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.025, .06, 4), m); e.position.set(.12, .28, s * .035); squirrel.add(e); } const tail = B.sphere(.11, m); tail.scale.set(.7, 1.5, .7); tail.position.set(-.14, .24, 0); tail.rotation.z = .4; squirrel.add(tail); squirrel.add(B.sphere(.015, 0x111111, 6, 4)); squirrel.children[5].position.set(.19, .22, .04); }
  add(squirrel, -15.05, -9.1, -.6, 2.55); W.anim.push(t => (squirrel.children[4].rotation.z = .4 + Math.sin(t * 6) * .12));
  ia('squirrel', 'quest', squirrel, -15.4, -8, { h: 2.6, r: 3.4, en: 'squirrel' });

  // ---------- văn phòng công viên (bà Willow, chỗ thi) ----------
  const off = add(B.house({ w: 8, d: 6, h: 3.2, wall: 0xc9925a, roof: 0x2f6b45, door: 0x2f6b45, chimney: true, wins: [-2.4, 2.4] }), -20, -19.4);
  solid(-24.2, -22.6, -15.8, -16.2);
  const os = B.panel(3.6, .6, B.textTex(['PARK OFFICE'], { bg: '#2f6b45', w: 720, h: 120 })); os.position.set(0, 3.35, 3.06); off.add(os);
  ia('p_office', 'sign', os, -20, -15.2, { h: 3.3, r: 3 });
  P('willow', { skin: 0xf3dcc4, hair: 0x9a8a7a, style: 'long', shirt: 0x2f6b45, pants: 0x4a3b2e, glasses: 0x8a6a2a, h: 1.68 }, -20, -14, 0);
  add(B.flowerBed(3, 1, [0xffc75f, 0xd65db1, 0xffffff]), -24, -15.6, 0, .02); add(B.flowerBed(3, 1, [0xff9671, 0xffc75f, 0xfff3c4]), -16, -15.6, 0, .02);
  add(B.birdHouse(), -26.4, -12.6); round(-26.4, -12.6, .2);

  // ---------- sân khấu ca nhạc (Pia nhảy) ----------
  const stage = new THREE.Group();
  stage.add(B.cyl(3.2, 3.3, .45, 0xd8d3c8, 8)); stage.children[0].position.y = .22;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; if (i === 2) continue; stage.add(B.cyl(.1, .1, 3, 0xfdf6ea, 8)); stage.children[stage.children.length - 1].position.set(Math.cos(a) * 2.9, 1.95, Math.sin(a) * 2.9); }
  const sroof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.6, 8), B.mat(0xd9442b)); sroof.position.y = 4.2; sroof.rotation.y = Math.PI / 8; stage.add(sroof);
  stage.add(B.cyl(3.5, 3.5, .2, 0xfdf6ea, 8)); stage.children[stage.children.length - 1].position.y = 3.45;
  for (const s of [-1, 1]) { stage.add(B.box(.6, .9, .5, 0x2a2f36, s * 1.6, .9, -1.2)); stage.add(B.sphere(.16, 0x555b63, 10, 8)); stage.children[stage.children.length - 1].position.set(s * 1.6, 1.05, -.94); }
  add(stage, -2, -15.4); round(-2, -15.4, 3.3);
  ia('p_stage', 'thing', stage, -2, -11.6, { h: 2, r: 3.4 });
  const noteTex = cvTex(64, 64, (g) => { g.fillStyle = '#2f4f6a'; g.font = 'bold 52px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♪', 32, 34); });
  const notes = [0, 1, 2, 3].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true, depthWrite: false })); s.scale.setScalar(.5); scene.add(s); return s; });
  W.anim.push(t => notes.forEach((n, i) => { const k = (t * .4 + i / 4) % 1; n.position.set(-2 + Math.sin(i * 2 + t) * 1.4, 1.4 + k * 2.6, -13.8 + Math.cos(i * 3) * .6); n.material.opacity = Math.sin(k * Math.PI); }));
  P('pia', { skin: 0xf6d6c2, hair: 0x8a5a36, style: 'long', shirt: 0xf28bb3, skirt: 0x8a63d2, h: 1.34, sleeve: 'short' }, -2, -10.6, 0);

  // ---------- lều sơ cứu (cô y tá Amy) ----------
  const tent = new THREE.Group();
  const tc = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.8, 4, 1, true), B.mat(0xfdfbf4, { ds: true })); tc.rotation.y = Math.PI / 4; tc.position.y = 1.4; tent.add(tc);
  const stripe = new THREE.Mesh(new THREE.ConeGeometry(2.45, .5, 4, 1, true), B.mat(0x3fa34d, { ds: true })); stripe.rotation.y = Math.PI / 4; stripe.position.y = .25; tent.add(stripe);
  const plusTex = cvTex(256, 256, (g) => { g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f9a4a'; g.fillRect(98, 40, 60, 176); g.fillRect(40, 98, 176, 60); });
  const pl = B.panel(.8, .8, plusTex); pl.position.set(0, 1.7, 1.25); pl.rotation.x = -.38; tent.add(pl);
  const door2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.3), B.mat(0x2a3a2a, { ds: true })); door2.position.set(0, .65, 1.68); door2.rotation.x = -.38; tent.add(door2);
  add(tent, 8, -9.6); solid(6.3, -11.3, 9.7, -7.9);
  ia('p_tent', 'thing', tent, 8, -7.4, { h: 2, r: 3 });
  sign('p_aid', ['+ First aid'], 10.8, -6.8, -.3, { w: 1.5, h: .5, y: 1.7, bg: '#2f9a4a' });
  add(B.table(1.2, .7, 0xfdfbf4), 6, -6.9); solid(5.4, -7.3, 6.6, -6.5);
  const kit = new THREE.Group(); kit.add(B.box(.4, .22, .26, 0x2f9a4a)); kit.add(B.box(.1, .03, .27, 0xffffff, 0, .0, 0)); kit.add(B.box(.03, .1, .27, 0xffffff)); add(kit, 6.1, -6.9, .2, .86);
  const water = new THREE.Group(); water.add(B.cyl(.05, .05, .24, B.mat(0x9fd8f0, { op: .7 }), 10)); water.add(B.cyl(.025, .025, .05, 0x2f6fd0, 8)); water.children[1].position.y = .14; add(water, 5.7, -6.8, 0, .86);
  P('amy', { skin: 0xc98e6a, hair: 0x15110f, style: 'curly', shirt: 0xe9f2f5, pants: 0x3a6b8a, h: 1.64 }, 8, -6, 0);

  // ---------- sân quần vợt, rổ bóng (thầy Rob) ----------
  const court = cvTex(512, 384, (g) => { g.fillStyle = '#3f8a6a'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#4a78b8'; g.fillRect(40, 50, 432, 284); g.strokeStyle = '#fdfdf6'; g.lineWidth = 5; g.strokeRect(40, 50, 432, 284); g.strokeRect(40, 86, 432, 212); g.beginPath(); g.moveTo(256, 50); g.lineTo(256, 334); g.moveTo(140, 192); g.lineTo(372, 192); g.moveTo(140, 86); g.lineTo(140, 298); g.moveTo(372, 86); g.lineTo(372, 298); g.stroke(); });
  flat(16, 12, court, 24.4, -16.6, .07);
  const net = new THREE.Group(); for (const z of [-5.2, 5.2]) net.add(B.box(.08, 1.1, .08, 0x2a2f36, 0, .55, z)); const nm = new THREE.Mesh(new THREE.PlaneGeometry(10.4, .8), new THREE.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: .45, side: THREE.DoubleSide })); nm.rotation.y = Math.PI / 2; nm.position.y = .6; net.add(nm); net.add(B.box(.05, .07, 10.4, 0xffffff, 0, 1, 0));
  add(net, 24.4, -16.6);
  const cfence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), f = B.fence(L, 0x2f6b45, 1.6); f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); f.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(f); solid(x0 - .1, z0 - .1, x1 + .1, z1 + .1); };
  cfence(16.2, -23, 32.6, -23); cfence(32.6, -23, 32.6, -10.2); cfence(16.2, -23, 16.2, -10.2); cfence(19.4, -10.2, 32.6, -10.2);
  sign('p_tennis', ['Tennis court'], 17.8, -8.6, -.2, { w: 1.6, h: .5, y: 1.6, bg: '#4a78b8' });
  const players = [
    { p: add(B.person({ skin: 0xf3d2bd, hair: 0x15110f, style: 'short', shirt: 0xffffff, pants: 0xffffff, h: 1.7, sleeve: 'short' }), 19.4, -16.6, Math.PI / 2), x: 19.4 },
    { p: add(B.person({ skin: 0x8a5a3a, hair: 0x15110f, style: 'bun', shirt: 0xf2c230, skirt: 0xffffff, h: 1.66, sleeve: 'short' }), 29.4, -16.6, -Math.PI / 2), x: 29.4 },
  ];
  for (const pp of players) { const rq = new THREE.Group(); rq.add(B.cyl(.015, .015, .3, 0x2a2f36, 5)); const hd = new THREE.Mesh(new THREE.TorusGeometry(.12, .015, 4, 12), B.mat(0xd9302b)); hd.position.y = .27; rq.add(hd); rq.position.set(.26, .9, .2); rq.rotation.x = -.6; pp.p.add(rq); }
  const tball = add(B.sphere(.05, B.mat(0xd8f03a, { flat: false }), 8, 6), 24, -16.6);
  W.anim.push(t => { const k = (t * .55) % 2, f = k < 1 ? k : 2 - k, z = -16.6 + Math.sin(t * 1.1) * 2.6; tball.position.set(20 + f * 9, .3 + Math.abs(Math.sin(f * Math.PI * 2)) * 1.4, z); players[0].p.position.z = -16.6 + Math.sin(t * 1.1) * 2.2; players[1].p.position.z = -16.6 + Math.sin(t * 1.1 + .4) * 2.2; players.forEach((pp, i) => B.animPerson(pp.p, t, Math.abs(Math.cos(t * 1.1)) > .3 ? 'walk' : 'idle', i)); });
  const hp = add(B.hoop(), 34.6, -4, -Math.PI / 2); round(34.6, -4, .3); ia('p_hoop', 'thing', hp, 32.6, -4, { h: 3, r: 3.2 });
  add(B.basketball(), 32.2, -2.8);
  P('rob', { skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xd9302b, pants: 0x1e2a32, shoes: 0xffffff, h: 1.84, sleeve: 'short' }, 15, -7, Math.PI / 2);
  const whistle = B.sphere(.04, 0xd8b04a, 6, 5); hold('rob', whistle, 0, 1.3, .17);
  // chị Rita khởi động cạnh đường
  P('rita', { skin: 0xf1d2b0, hair: 0xd2652d, style: 'bun', shirt: 0x3fa34d, pants: 0x1e2a32, shoes: 0xf2c230, h: 1.66, sleeve: 'short' }, 14, 3.4, Math.PI);

  // ---------- bờ sông: ông Finn cho vịt ăn, Ned và xe đạp, bến thuyền ----------
  P('finn', { skin: 0xe9c4a4, hair: 0xd8d4cf, style: 'short', shirt: 0x8a6a3a, pants: 0x4a4a5a, beard: true, hat: 0x5a3b22, h: 1.72 }, 14, 11.9, 0);
  const bag = B.box(.2, .26, .14, 0xe8d8b0); hold('finn', bag, .28, .8, .12);
  const ducks = [0, 1, 2, 3].map(() => add(B.duck(), 14, 14, 0, .05));
  W.anim.push(t => ducks.forEach((d, i) => { const a = t * .3 + i * 1.6; d.position.set(14 + Math.cos(a) * (1.2 + i * .4), .05 + Math.sin(t * 3 + i) * .012, 14.6 + Math.sin(a) * (.8 + i * .2)); d.rotation.y = -a; }));
  const crumbs = []; for (let i = 0; i < 8; i++) { const cb = B.box(.04, .02, .04, 0xe8d8b0); cb.position.set(13.4 + Math.random() * 1.4, .06, 13.4 + Math.random() * 1.6); scene.add(cb); crumbs.push(cb); }
  // lá súng và con ếch
  for (const [x, z, r] of [[18.2, 13.4, .4], [19.1, 13.9, .32], [17.6, 14.2, .28], [-26, 13.5, .36], [-25.2, 14.1, .3]]) { const lp = new THREE.Mesh(new THREE.CircleGeometry(r, 10, .3, Math.PI * 1.85), B.mat(0x4f8c36, { ds: true })); lp.rotation.x = -Math.PI / 2; lp.position.set(x, .07, z); scene.add(lp); }
  const frog = new THREE.Group(); frog.add(B.sphere(.09, 0x6aa83a, 8, 6)); frog.children[0].scale.set(1.2, .7, 1); for (const s of [-1, 1]) { frog.add(B.sphere(.03, 0xf2f2e0, 6, 4)); frog.children[frog.children.length - 1].position.set(.05, .06, s * .045); }
  add(frog, 18.2, 13.4, 0, .1); W.anim.push(t => (frog.position.y = .1 + Math.max(0, Math.sin(t * 1.3)) ** 8 * .2));
  P('ned', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'curly', shirt: 0x2f6fd0, pants: 0x34495e, shoes: 0xd9302b, h: 1.42, sleeve: 'short' }, 24.2, 8.4, Math.PI);
  const nedBike = add(B.bicycle(0xd9302b), 25.8, 8.6, .2); round(25.8, 8.6, .5);
  const helmet = B.sphere(.13, 0xf2c230, 10, 6); helmet.scale.y = .7; helmet.position.set(0, 1.16, 0); nedBike.add(helmet);
  // bến thuyền và thuyền chèo
  const dock = new THREE.Group(); for (let i = 0; i < 8; i++) dock.add(B.box(1.6, .1, .38, i % 2 ? BW : B.shade(BW, .06), 0, .3, i * .42)); for (const [x, z] of [[-.7, 0], [.7, 0], [-.7, 2.9], [.7, 2.9]]) dock.add(B.box(.14, .8, .14, BD, x, .1, z));
  add(dock, 28.4, 11.8); solid(27.6, 11.8, 29.2, 15);
  const boat = (color) => { const g = new THREE.Group(); g.add(B.box(2.4, .14, .9, B.shade(color, -.1), 0, .02, 0)); for (const s of [-1, 1]) g.add(B.box(2.4, .36, .08, color, 0, .2, s * .45)); for (const s of [-1, 1]) { const e = B.box(.08, .36, .9, color, s * 1.2, .2, 0); g.add(e); } g.add(B.box(.3, .06, .82, BW, 0, .26, 0)); const oar = B.box(1.6, .03, .08, BW, .2, .4, .3); oar.rotation.y = .3; g.add(oar); return g; };
  const boats = [add(boat(0xd9442b), 26, 14.6, .15), add(boat(0x2f6fd0), 30.8, 14.4, -.25)];
  W.anim.push(t => boats.forEach((b, i) => { b.position.y = .05 + Math.sin(t * 1.4 + i) * .03; b.rotation.z = Math.sin(t * 1.1 + i * 2) * .03; }));
  sign('p_noswim', ['No swimming', 'in the river.'], 8, 11.9, Math.PI, { w: 1.5, h: .7, y: 1.4, bg: '#fdf6ea', fg: '#c0392b', bd: '#c0392b' });
  // anh Dan ngồi ghế dài gần cầu, quay ra lối đi
  add(B.bench(), -4.4, 11.7, Math.PI); solid(-5.4, 11.3, -3.4, 12.1);
  P('dan', { skin: 0xf3dcc4, hair: 0x5a3b22, style: 'short', shirt: 0x8a8fa0, pants: 0x34495e, h: 1.76 }, -4.4, 11.7, Math.PI, 'sit');
  W.npcs.dan.obj.position.y = .03;

  // con rùa trên tảng đá giữa sông (nhiệm vụ)
  add(B.ball(.75, 0x8a857c, 1), 4.6, 15, 0, .1).scale.set(1.3, .45, 1);
  const turtle = new THREE.Group(); { const sh2 = B.sphere(.26, B.mat(0x4f7a3a), 10, 6); sh2.scale.set(1.1, .5, .9); sh2.position.y = .1; turtle.add(sh2); const hd = B.sphere(.08, 0x8aa85a, 8, 6); hd.position.set(.32, .1, 0); turtle.add(hd); for (const [x, z] of [[.16, .18], [.16, -.18], [-.16, .18], [-.16, -.18]]) { const l = B.sphere(.06, 0x8aa85a, 6, 4); l.position.set(x, .03, z); turtle.add(l); } }
  add(turtle, 4.6, 15, -2.4, .38); W.anim.push(t => (turtle.children[1].position.x = .32 + Math.sin(t * .8) * .04));
  ia('turtle', 'quest', turtle, 4.6, 11.8, { h: .8, r: 4, en: 'turtle' });
  // thiên nga bơi gần bờ
  const swan = new THREE.Group(); { const m = B.mat(0xfdfdfa, { flat: false }); const b = B.sphere(.3, m, 12, 8); b.scale.set(1.4, .7, 1); b.position.y = .12; swan.add(b); const n1 = B.cyl(.05, .07, .45, m, 6); n1.position.set(.34, .4, 0); n1.rotation.z = -.35; swan.add(n1); const hd = B.sphere(.08, m, 8, 6); hd.position.set(.42, .64, 0); swan.add(hd); const bk = new THREE.Mesh(new THREE.ConeGeometry(.03, .12, 6), B.mat(0xf2a33a)); bk.rotation.z = -Math.PI / 2; bk.position.set(.53, .62, 0); swan.add(bk); }
  add(swan, -8, 14.8); W.anim.push(t => { const a = t * .25; swan.position.set(-8 + Math.cos(a) * 1.6, .05, 15 + Math.sin(a) * .8); swan.rotation.y = -a - Math.PI / 2; });
  ia('p_swan', 'thing', swan, -8, 11.8, { h: .6, r: 3.8 });

  // ---------- bờ nam: dã ngoại, con thỏ dưới bụi cây, diều ----------
  const check = cvTex(128, 128, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#d9302b' : '#fdf6ea'; g.fillRect(x * 16, y * 16, 16, 16); } });
  flat(2.6, 2, check, -10, 22.6, .07).rotation.z = .2;
  add(B.basket(0xc98e45), -10.6, 22.2, .3); add(B.cup(0xf2c230), -9.4, 22.8, 0, .07); add(B.cup(0x2f6fd0), -9.2, 22.3, 0, .07);
  const apple = B.sphere(.07, 0xd9302b, 8, 6); apple.position.set(-9.8, .12, 23.1); scene.add(apple);
  for (const [x, z, s] of [[-13.6, 24, 1.1], [-12.1, 24.7, .9], [-14.8, 23.1, .8]]) add(B.bush(0x5f9e3f, s), x, z);
  const rabbit = new THREE.Group(); { const m = B.mat(0xc8b8a4, { flat: false }); const b = B.sphere(.15, m, 10, 8); b.scale.set(1.2, .9, 1); b.position.y = .14; rabbit.add(b); const hd = B.sphere(.1, m, 8, 6); hd.position.set(.17, .26, 0); rabbit.add(hd); for (const s of [-1, 1]) { const e = B.box(.04, .2, .06, 0xc8b8a4); e.position.set(.15, .42, s * .05); e.rotation.x = s * .15; rabbit.add(e); } const tl = B.sphere(.05, 0xffffff, 6, 4); tl.position.set(-.19, .17, 0); rabbit.add(tl); }
  add(rabbit, -12.8, 23.4, -.6); W.anim.push(t => (rabbit.position.y = Math.max(0, Math.sin(t * 2.4)) ** 6 * .12));
  ia('rabbit', 'quest', rabbit, -12.8, 23.4, { h: .5, r: 3, en: 'rabbit' });
  // diều bay theo gió, dây diều nối tới tay trẻ con
  const kids = [
    add(B.person({ skin: 0xf3d2bd, hair: 0xe0b860, style: 'braids', shirt: 0xf2c230, skirt: 0x2b3a55, h: 1.3, sleeve: 'short' }), 6, 23.2, Math.PI),
    add(B.person({ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0x3fa34d, pants: 0x34495e, h: 1.36, sleeve: 'short' }), -22, 22.6, Math.PI),
  ];
  kids.forEach(k => { k.userData.rig.arms[1].rotation.x = -2.2; round(k.position.x, k.position.z, .4); });
  const kites = [B.kite(0xd9302b, 0xf2c230), B.kite(0x2f6fd0, 0xfdf6ea), B.kite(0x8a63d2, 0x3fa34d)].map(k => { k.scale.setScalar(1.6); scene.add(k); return k; });
  const kiteHome = [[9, 12, 34, kids[0]], [-25, 10, 33, kids[1]], [22, 14, 38, null]];
  const lines = kites.map(() => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xf6f3ea, transparent: true, opacity: .8 })); scene.add(l); return l; });
  W.anim.push(t => kites.forEach((k, i) => {
    const [x, y, z, kid] = kiteHome[i]; k.position.set(x + Math.sin(t * .7 + i) * 1.6, y + Math.sin(t * 1.1 + i * 2) * .9, z); k.rotation.set(Math.sin(t * 1.3 + i) * .15, Math.PI, Math.sin(t * .9 + i) * .25);
    const a = lines[i].geometry.attributes.position; a.setXYZ(0, k.position.x, k.position.y - .9, k.position.z); if (kid) a.setXYZ(1, kid.position.x + .2, 1.5, kid.position.z - .2); else a.setXYZ(1, 26, 0, 40); a.needsUpdate = true;
  }));

  // ---------- người đi dạo (dắt chó), chạy bộ ----------
  sign('p_leash', ['Please keep dogs', 'on a leash.'], -26.4, 8.6, Math.PI / 2 + .3, { bg: '#fdf6ea', fg: '#8a3b1a', bd: '#e8743b' });
  const walkers = [
    { p: add(B.person({ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xb83a2e, pants: 0x34495e, h: 1.66 }), 0, 0), line: [-27, 10.2, 34, 10.2], sp: .9 },
    { p: add(B.person({ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xf2c230, pants: 0x1e2a32, shoes: 0xffffff, h: 1.78, sleeve: 'short' }), 0, 0), line: [33, -.9, -27, -.9], sp: 2.2, run: true },
    { p: add(B.person({ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }), 0, 0), line: [-27, .9, 33, .9], sp: .7 },
  ].map(w => ({ ...w, u: Math.random() * 2, ph: Math.random() * 6 }));
  const pdog = add(B.dog(0xd8b07a), 0, 0);
  const leash = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xd9302b })); scene.add(leash);
  W.anim.push((t, dt) => walkers.forEach((w, i) => {
    const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, dir = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1));
    w.p.position.set(x, 0, z); w.p.rotation.y = dir; B.animPerson(w.p, t * (w.run ? 1.9 : 1), 'walk', w.ph);
    if (i === 0) { const dx = x + Math.sin(dir) * 1.3 + .5, dz = z + Math.cos(dir) * 1.3; pdog.position.set(dx, 0, dz); pdog.rotation.y = dir - Math.PI / 2; pdog.userData.tail.rotation.x = Math.sin(t * 12) * .5; const a = leash.geometry.attributes.position; a.setXYZ(0, x + Math.cos(dir) * .3, .95, z - Math.sin(dir) * .3); a.setXYZ(1, dx + Math.sin(dir) * .3, .5, dz + Math.cos(dir) * .3); a.needsUpdate = true; }
  }));

  // ---------- bướm, ong, chim ----------
  const wingM = [0xf2a33a, 0x5b8def, 0xf28bb3, 0xfdf6ea].map(cc => B.mat(cc, { ds: true }));
  const butterflies = [0, 1, 2, 3, 4].map(i => { const g = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.09, 6), wingM[i % 4]); w.position.x = s * .08; w.userData.s = s; g.add(w); } scene.add(g); return g; });
  const bees = [0, 1, 2].map(() => { const g = new THREE.Group(); const b = B.sphere(.04, 0xf2c230, 6, 4); b.scale.set(1.4, 1, 1); g.add(b); g.add(B.box(.02, .05, .05, 0x2a1a12)); const w = B.sphere(.03, B.mat(0xffffff, { op: .6 }), 6, 4); w.position.y = .04; g.add(w); scene.add(g); return g; });
  const birds = [0, 1, 2, 3, 4, 5].map(() => { const g = new THREE.Group(); for (const s of [-1, 1]) { const w = B.box(.5, .02, .14, 0x3a3f46); w.position.x = s * .25; g.add(w); } scene.add(g); return g; });
  W.anim.push(t => {
    butterflies.forEach((b, i) => { const cx = [-3, 3.6, 9.6, -24, -16][i], cz = [-2.9, -2.9, -2.9, -15.6, -15.6][i], a = t * .6 + i * 2; b.position.set(cx + Math.cos(a) * 1.4, .7 + Math.sin(t * 2 + i) * .3, cz + Math.sin(a * 1.3) * .7); b.rotation.y = -a; b.children.forEach(w => (w.rotation.y = w.userData.s * Math.abs(Math.sin(t * 14 + i)) * 1.2)); });
    bees.forEach((b, i) => { const a = t * 2.2 + i * 2.1; b.position.set(3.6 + Math.cos(a) * .9 + (i - 1) * 2, .55 + Math.sin(t * 5 + i) * .1, -2.9 + Math.sin(a) * .4); b.rotation.y = -a; });
    birds.forEach((b, i) => { const a = t * .18 + i * .5; b.position.set(Math.cos(a) * 24, 16 + Math.sin(i) * 2, -4 + Math.sin(a) * 18); b.rotation.y = -a; b.children.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * Math.sin(t * 6 + i) * .4)); });
  });

  // ---------- cây mùa thu, bụi, đèn, ghế, thùng rác ----------
  const kinds = ['red', 'orange', 'yellow', 'green'];
  for (const [x, z, k, s] of [[-27, -22, 0, 1.1], [-26, -7, 1, 1], [-14, -22.6, 2, 1], [-8, -21, 0, 1.2], [4, -22.4, 1, 1.1], [10, -20, 2, 1], [12, -13, 0, 1], [34, -22, 1, 1], [34, -12, 2, 1], [34, 4, 0, 1.2], [26, 4.6, 3, 1], [-24, 4.6, 2, 1.1], [-18, -3.4, 0, 1], [6, 5, 1, 1.1], [-8, 7.2, 2, 1], [20, 6.6, 0, 1], [-27, 23.6, 1, 1.1], [-17, 21.4, 2, 1], [-4, 24.4, 0, 1.2], [14, 24, 2, 1], [24, 22.4, 0, 1.1], [32, 24, 1, 1]]) { add(B.tree(kinds[k], s), x, z, Math.random() * 6); round(x, z, .5); }
  for (let i = 0; i < 6; i++) add(B.bush(0x7a9a3a, .9), -8 + i * 2.6, -19.6);
  for (const x of [-22, -10, 6, 22]) { add(B.lampPost(), x, -2.2, Math.PI); round(x, -2.2, .2); }
  for (const x of [-16, 10, 28]) { add(B.lampPost(), x, 2.2, 0); round(x, 2.2, .2); }
  for (const x of [-14, 18]) { add(B.lampPost(), x, 9.1, 0); round(x, 9.1, .2); }
  for (const [x, z, ry] of [[2.4, -2.6, 0], [18, 2.7, Math.PI], [-24, 2.7, Math.PI], [10, 11.5, 0]]) { add(B.bench(), x, z, ry); solid(x - 1, z - .4, x + 1, z + .4); }
  for (const [x, z] of [[-1.6, 2.6], [12, -2.6], [-23.4, 9.2], [21, 11.6]]) { add(B.bin(0x2f6b45), x, z); round(x, z, .35); }
  // lá rụng trên cỏ
  const leafC = [0xd9442b, 0xec8a2e, 0xf2c23a, 0xb8642a];
  for (let i = 0; i < (Q.mobile ? 160 : 320); i++) { const x = -29 + Math.random() * 65, z = -25 + Math.random() * 50; if (z > RZ0 - .5 && z < RZ1 + .5) continue; const l = new THREE.Mesh(new THREE.CircleGeometry(.09 + Math.random() * .06, 5), B.mat(leafC[i % 4], { ds: true })); l.rotation.set(-Math.PI / 2, 0, Math.random() * 6); l.position.set(x, .075, z); scene.add(l); }

  // ---------- phố xa, núi, cỏ, mây ----------
  const hcols = [0xf4a7b9, 0x8fb8e0, 0xf3efe6, 0xf2c94c, 0x9fd8cf, 0xe8dcc6];
  for (let i = 0; i < 7; i++) add(B.house({ w: 8, d: 7, wall: hcols[i % 6], roof: [0x8a3b4a, 0x3b4a6b, 0x5a6b4a][i % 3], door: 0xfdf6ea }), -34 + i * 11, -34);
  for (let i = 0; i < 150; i++) {
    let x, z; do { x = (Math.random() - .5) * 220; z = (Math.random() - .5) * 160; } while ((x > -50 && x < 40 && z > -30 && z < 28) || (z > 10 && z < 22));
    add(B.tree(Math.random() < .35 ? 'pine' : kinds[i % 3], 1 + Math.random() * .9), x, z, Math.random() * 6, Math.max(0, (z > 7 && z < 25) ? 0 : Math.max(x - 40, -48 - x, z - 28, -29 - z) * .14));
  }
  add(B.mountains());
  const avoid = (x, z) => Math.abs(z) < 2 || (z > RZ0 - .6 && z < RZ1 + .6) || Math.abs(z - 10.6) < 1.4 || (Math.abs(x) < 1.8 && z > 0 && z < 12) || (x > 15.8 && x < 33 && z > -23.4 && z < -9.8) || (x > -25 && x < -15 && z > -23 && z < -15.6) || Math.hypot(x + 2, z + 15.4) < 3.6 || (x > 6 && x < 10 && z > -11.6 && z < -7.6) || (x < -30 && Math.abs(z) < 6.6) || (Math.abs(x + 10) < 1.6 && Math.abs(z - 22.6) < 1.3);
  const grass = B.grassField(Q.mobile ? 3000 : 7000, [-47, -26, 37, 25.6], avoid); scene.add(grass);
  W.anim.push(t => (grass.userData.U.t.value = t));
  const lf = B.leaves(Q.mobile ? 60 : 120, { x: -6, z: 0 }, 22); scene.add(lf);
  W.anim.push((t, dt, pl) => lf.userData.update(dt, t, pl.x, pl.z));
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 50 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 3; if (cl.position.x > 180) cl.position.x = -180; }); }
  W.anim.push(t => flags.forEach(fp => { const f = fp.userData.flag, p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 4 - t * 7) * .14 * (x + .8)); } p.needsUpdate = true; }));

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .12; ring.visible = false; scene.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; ring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); ring.visible = !!e; if (e) ring.position.set(e.x, .12, e.z); };
  W.anim.push(t => { ring.material.opacity = .55 + Math.sin(t * 4) * .3; ring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;
  // tự đi qua sông thì đi theo cầu
  W.via = (px, pz, ex, ez) => { const S = z => z > RZ + 1.5; if (S(pz) === S(ez)) return null; return S(pz) ? [{ x: 0, z: RZ1 + 1.4 }, { x: 0, z: RZ0 - 1.4 }] : [{ x: 0, z: RZ0 - 1.4 }, { x: 0, z: RZ1 + 1.4 }]; };

  // con vật nhiệm vụ: tìm thấy thì vẫn ở đó (không cất đi), chỉ thôi chạm vào được
  const ANIMALS = ['rabbit', 'squirrel', 'turtle'];
  const seen = id => { const e = W.ias.find(i => i.id === id); if (e) e.hidden = true; };
  W.found = id => { if (ANIMALS.includes(id)) seen(id); return null; };
  W.sync = TS => { const s = TS('animals'); ANIMALS.forEach((id, i) => { if (s.stage === 'done' || (s.stage === 'quest' && s.step > i)) seen(id); }); };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.mode === 'sit' && n.talk) B.animPerson(n.obj, t, 'sit');
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06;
    }
    // Pia nhảy, Rita giãn cơ (khi không nói chuyện)
    const pia = W.npcs.pia; if (!pia.talk) { const r = pia.obj.userData.rig, s = Math.sin(t * 5); r.arms[0].rotation.x = -2.4 + s * .5; r.arms[1].rotation.x = -2.4 - s * .5; r.body.position.y = Math.abs(Math.sin(t * 5)) * .06; r.head.rotation.z = s * .12; }
    const rita = W.npcs.rita; if (!rita.talk) { const r = rita.obj.userData.rig, s = Math.sin(t * 1.4); r.arms[0].rotation.x = -2.9; r.arms[1].rotation.x = -2.9; r.body.rotation.z = s * .18; }
    else rita.obj.userData.rig.body.rotation.z = 0;
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -37, 2.2, 2.4, 3.6], ['river', -24, 11.6, .8, 3.2], ['bridge', 0, 11, 1, 2.6], ['boat', 26, 11.4, .9, 3], ['rock', 4.6, 11.4, .8, 2.6], ['kite', 4, 21.6, 2.6, 3.4], ['picnic', -8.4, 21.4, .8, 3], ['butterfly', -3, -1.6, 1.3, 2.6], ['bee', 7, -1.6, 1.1, 2.6], ['bird', -25, -11.6, 2, 3], ['leaves', -16, 3.4, .6, 3], ['grass', -24, -9, .5, 3], ['mountain', 30, 6.6, 3, 3], ['cloud', 18, -3.6, 3.2, 3], ['tree', 6, 3.2, 1.6, 2.4], ['bench', 18, 3.8, 1, 2.2], ['sun', 14, 21.6, 3, 3.4], ['duck', 14, 10.4, .8, 3], ['flowers', -24, -14.4, 1, 2.6], ['lamp', 28, 3.2, 2.6, 2]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
