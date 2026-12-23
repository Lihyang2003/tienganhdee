// Vùng 1 · Maple Street: dựng cảnh 3D, va chạm, vật tương tác, người dân.
// Trục: x hướng đông, z hướng nam. Đường chạy dọc x ở z = 0.
import * as THREE from 'three';
import * as B from './build.js';

export function buildStreet(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-64, -30, 66, 30], spawn: { x: -57, z: 1.2, yaw: -Math.PI / 2 } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };

  // ---------- nền ----------
  const gG = new THREE.PlaneGeometry(420, 420, 70, 70); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), far = Math.max(Math.abs(x) - 66, Math.abs(z) - 32, 0);
    pos.setY(i, far > 0 ? Math.min(far * .18, 9) * (.6 + Math.random() * .6) : 0);
    c.setHSL(.25 + Math.random() * .04, .5, .36 + Math.random() * .05); col.push(c.r, c.g, c.b);
  }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);

  // đường, vỉa hè, vạch
  add(B.box(150, .04, 8, 0x4d535b, 0, .02, 0, { r: .95 }));
  for (let x = -72; x < 74; x += 6) add(B.box(2.6, .02, .16, 0xf3ead2, x, .045, 0, { r: .9 }));
  for (const s of [-1, 1]) { add(B.box(150, .16, 2.6, 0xd8d3c8, 0, .08, s * 5.3, { r: .95 })); add(B.box(150, .18, .18, 0xb9b3a7, 0, .09, s * 4.05)); }
  for (let i = 0; i < 7; i++) add(B.box(.55, .03, 7.6, 0xf5f1e6, -1.8 + i * .6, .05, 0));
  // lối đi lát đá từ vỉa hè vào nhà
  const path = (x, z0, z1, w = 1.4) => add(B.box(w, .06, Math.abs(z1 - z0), 0xcabfa8, x, .03, (z0 + z1) / 2, { r: 1 }));

  // ---------- nhà phía bắc ----------
  const H = (o, x, z) => { const h = add(B.house(o), x, z); solid(x - o.w / 2 - .2, z - o.d / 2 - .2, x + o.w / 2 + .2, z + o.d / 2 + .2); if (o.porch) solid(x - o.w * .3, z + o.d / 2, x + o.w * .3, z + o.d / 2 + .3); return h; };
  H({ w: 10, d: 8, wall: 0xf4a7b9, roof: 0x8a3b4a, door: 0xfdf6ea, trim: 0xffffff }, -42, -17);
  H({ w: 10, d: 8, wall: 0x8fb8e0, roof: 0x3b4a6b, door: 0xf2c23a }, -16, -17);
  H({ w: 10, d: 8, wall: 0xf3efe6, roof: 0x5a6b4a, door: 0x2f6b45, porch: true }, 40, -17);
  const cc = H({ w: 16, d: 10, h: 4.2, rh: 2.4, wall: 0xe8dcc6, roof: 0x3d5a80, door: 0x3d5a80, chimney: false, wins: [-5.5, -2.8, 2.8, 5.5] }, 14, -18);
  const ccSign = B.panel(5.2, 1.0, B.textTex(['COMMUNITY CENTER'], { bg: '#3d5a80', w: 1024, h: 196 })); ccSign.position.set(0, 3.6, 5.06); cc.add(ccSign);
  const hours = B.panel(1.1, .8, B.textTex(['Open', '9 a.m. – 5 p.m.', 'Closed on Sunday'], { bg: '#fdf6ea', fg: '#3d5a80', bd: '#3d5a80', w: 300, h: 220 })); hours.position.set(1.7, 1.6, 5.06); cc.add(hours);
  add(B.flagPole(0x3fa34d), 23.5, -11.5); round(23.5, -11.5, .3);
  [-42, -16, 40].forEach(x => path(x, -13, -6.6)); path(14, -13, -6.6, 3);
  // hàng rào sân trước
  const yard = (x, gateW = 1.6) => { const L = (10 - gateW) / 2; for (const s of [-1, 1]) { add(B.fence(L), x + s * (gateW / 2 + L / 2), -7.2); } for (const s of [-1, 1]) add(B.fence(5.6), x + s * 6, -10, Math.PI / 2); solid(x - 6.1, -7.4, x - gateW / 2, -7.0); solid(x + gateW / 2, -7.4, x + 6.1, -7.0); };
  yard(-42); yard(-16); yard(40);
  const gateSign = B.signPost('Please close the gate.', { w: 1.3, h: .55, y: 1.0, bg: '#fdf6ea', fg: '#8a3b4a', bd: '#8a3b4a' });
  add(gateSign, -43.4, -7.0, 0); ia('s_gate', 'sign', gateSign, -43.4, -7.0, { h: 1.6 });
  // vườn bà Rose
  for (const s of [-1, 1]) { const fb = add(B.flowerBed(3.2, 2.2, [0xff6f91, 0xffc75f, 0xf9f871, 0xd65db1, 0xffffff]), -42 + s * 3.2, -10.2); if (s < 0) ia('flower', 'thing', fb, -45.2, -10.2, { h: 1 }); solid(-42 + s * 3.2 - 1.6, -11.3, -42 + s * 3.2 + 1.6, -9.1); }
  for (const [x, z] of [[-46.5, -13.4], [-37.5, -13.4], [-20.5, -13.4], [-11.5, -13.4], [35.5, -13.4], [44.5, -13.4]]) add(B.bush(0x4f8c36, 1), x, z);
  const bike = add(B.bicycle(0x2a9d8f), -19.6, -10.5, .4); ia('bike', 'thing', bike, -19.6, -10.5, { h: 1.2 });

  // ---------- người dân ----------
  const P = (id, look, x, z, ry, mode = 'idle') => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2 }); round(x, z, .45); return p; };
  P('rose', { skin: 0xf3d2bd, hair: 0xe8e4df, style: 'bun', shirt: 0x5f7f4a, pants: 0x6b5b4a, skirt: 0x7a6a5a, apron: 0xf6e3e8, glasses: 0x8a6a3a, h: 1.58 }, -41.0, -8.3, -.2);
  P('emma', { skin: 0xf6d6c2, hair: 0xd2652d, style: 'braids', shirt: 0xf2f2ee, pants: 0x4a78b5, overalls: 0x4a78b5, h: 1.25 }, -13.6, -9.6, -.3);
  P('green', { skin: 0x7a4a32, hair: 0x1d1410, style: 'curly', shirt: 0x2f7a4a, pants: 0x24323f, h: 1.72 }, 14, -11.6, 0);
  P('bell', { skin: 0xe9bf9b, hair: 0x5a3b22, style: 'short', shirt: 0x2f5fa8, pants: 0x24323f, h: 1.8, sleeve: 'short' }, 3.6, -5.4, .3);
  P('lopez', { skin: 0xd9a77f, hair: 0x2a1a12, style: 'long', shirt: 0xd24d6b, pants: 0x2b3a55, h: 1.66 }, -5.4, 5.4, -Math.PI / 2);
  P('jones', { skin: 0xf0c9a8, hair: 0xcfcfcf, style: 'short', shirt: 0x8a6a4a, pants: 0x4a4a4a, glasses: 0x333333, h: 1.75 }, 40, -12.2, 0, 'sit');
  W.npcs.jones.mode = 'sit';
  const jc = add(B.chair(0x8a5a36), 40, -12.35); jc.scale.setScalar(1.15);
  const paper = add(B.box(.5, .36, .02, 0xf5f1e6, 0, 0, 0), 40, -11.6, 0, 1.05); paper.rotation.x = -.5;
  add(B.stroller(), -6.6, 5.4, -Math.PI / 2); solid(-7.2, 5.0, -6.1, 5.8);

  const mb = add(B.mailbox(), 5, -5.9); ia('mailbox', 'thing', mb, 5, -5.9, { h: 1.6 }); round(5, -5.9, .3);
  const max = add(B.dog(0xa8743f), -12.2, -9.0, -1.2); ia('max', 'thing', max, -12.2, -9.0, { h: .9 }); W.anim.push(t => { max.userData.tail.rotation.x = Math.sin(t * 12) * .5; max.userData.head.rotation.z = Math.sin(t * 2) * .1; });

  // ---------- biển hiệu trên phố ----------
  const S = (id, text, x, z, ry, o) => { const s = add(B.signPost(text, o), x, z, ry); ia(id, 'sign', s, x, z, { h: (o?.y || 1.9) + .6 }); round(x, z, .25); return s; };
  S('s_welcome', ['Welcome to', 'Maple Bay'], -47, -5.4, -Math.PI / 2, { w: 3.2, h: 1.5, y: 1.6, two: true, bg: '#7a4a2a', fg: '#ffe7b0', bd: '#ffe7b0' });
  S('s_street', 'Maple Street', 8, 5.2, Math.PI / 2, { w: 1.6, h: .45, y: 2.4, bg: '#2f7a4a', pole: 0x5a6670 });
  S('s_stop', 'STOP', 2.6, 4.6, -Math.PI / 2, { w: .8, h: .8, y: 2.0, bg: '#d9302b', pole: 0x5a6670, fs: 110 });
  S('s_bus', 'Bus Stop', 54.5, -4.6, Math.PI / 2, { w: .9, h: .6, y: 2.3, bg: '#2f5fa8', pole: 0x5a6670 });
  add(B.busStop(), 58.5, -6.1); solid(56.9, -6.9, 60.1, -6.5);
  // xe buýt = cổng sang vùng 2
  const bus = add(B.bus(), 61, -2.1); solid(57, -3.4, 65, -.8);
  const busSign = B.panel(2.4, .42, B.textTex(['Sunny Market'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, 57.5, -2.1, { h: 3.4, r: 4.5 });

  // xe đỗ
  const car1 = add(B.car(0xc8372d), -24, 3.1); solid(-25.9, 2.25, -22.1, 3.95); ia('car', 'thing', car1, -24, 3.1, { h: 1.8, r: 3.4 });
  add(B.car(0x3a6bd0), 30, -3.1, Math.PI); solid(28.1, -3.95, 31.9, -2.25);
  // xe chạy
  const mov = [{ o: add(B.car(0x3fa34d)), x: -70, z: 1.25, v: -1 }, { o: add(B.car(0xf2f2ee)), x: 20, z: -1.25, v: 1 }];
  mov.forEach(m => (m.o.rotation.y = m.v > 0 ? 0 : Math.PI));
  W.anim.push((t, dt, pl) => mov.forEach(m => {
    const ahead = (pl.x - m.x) * m.v, blocked = ahead > 0 && ahead < 7 && Math.abs(pl.z - m.z) < 1.8;
    m.sp = THREE.MathUtils.lerp(m.sp || 0, blocked ? 0 : 6, Math.min(1, dt * (blocked ? 4 : 1)));
    m.x += m.v * m.sp * dt; if (m.x > 80) m.x = -80; if (m.x < -80) m.x = 80;
    m.o.position.set(m.x, 0, m.z);
  }));
  add(B.hydrant(), -30, -6.0);
  for (let x = -54; x <= 54; x += 18) { add(B.lampPost(), x, -6.3, -Math.PI / 2); add(B.lampPost(), x + 9, 6.3, Math.PI / 2); round(x, -6.3, .2); round(x + 9, 6.3, .2); }

  // ---------- công viên phía nam tây ----------
  const pond = add(B.water(12, 8.4), -28, 21, 0, .06); W.anim.push(t => (pond.material.uniforms.t.value = t));
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = B.ball(.35 + Math.random() * .25, [0x9a9590, 0x8a857f, 0xb0aaa2][i % 3], 0); r.position.set(-28 + Math.cos(a) * 6.2, .1, 21 + Math.sin(a) * 4.4); r.scale.y = .55; scene.add(r); }
  W.colliders.push({ ex: -28, ez: 21, rx: 6.3, rz: 4.5 });
  const ducks = [0, 1, 2].map(i => add(B.duck(), -28, 21, 0, .06));
  W.anim.push(t => ducks.forEach((d, i) => { const a = t * .25 + i * 2.1; d.position.set(-28 + Math.cos(a) * (3 + i * .6), .06 + Math.sin(t * 3 + i) * .015, 21 + Math.sin(a) * (2 + i * .4)); d.rotation.y = -a; }));
  S('s_pond', 'No swimming', -28, 15.4, Math.PI, { w: 1.2, h: .5, y: 1.2, bg: '#fdf6ea', fg: '#c0392b', bd: '#c0392b' });
  const bigTree = add(B.tree('red', 1.5), -38.5, 16.5); round(-38.5, 16.5, .5); ia('tree', 'thing', bigTree, -38.5, 16.5, { h: 3, r: 3.4 });
  const ballObj = add(B.basketball(), -37.3, 17.6); ia('ball', 'quest', ballObj, -37.3, 17.6, { h: .6, r: 2.2, hidden: true });
  const b1 = add(B.bench(), -21, 20.6, -Math.PI / 2); solid(-21.4, 19.6, -20.6, 21.6); ia('bench', 'thing', b1, -21, 20.6, { h: 1.2 });
  P('sam', { skin: 0xf3d2bd, hair: 0x5a3b22, style: 'short', shirt: 0x3fa34d, pants: 0x34495e, glasses: 0x222222, h: 1.55 }, -21.1, 20.0, -Math.PI / 2, 'sit');
  W.npcs.sam.mode = 'sit'; W.npcs.sam.obj.position.y = .05;
  const book = B.box(.34, .03, .26, 0xc0392b); book.position.set(0, .95, .25); book.rotation.x = -.6; W.npcs.sam.obj.add(book);
  // sân bóng rổ
  add(B.box(11, .05, 9, 0xc9734a, -52, .03, 15, { r: .95 }));
  add(B.box(10.6, .06, .08, 0xffffff, -52, .04, 11)); add(B.box(.08, .06, 8.6, 0xffffff, -52, .04, 15));
  add(B.hoop(), -52, 19.2, Math.PI); round(-52, 19.2, .3);
  P('leo', { skin: 0xe9bf9b, hair: 0x4a2c1a, style: 'curly', shirt: 0xe8742f, pants: 0x2b3a55, h: 1.72 }, -49.8, 12.6, -.6);
  for (let i = 0; i < 4; i++) add(B.tree(['orange', 'yellow', 'green', 'red'][i], 1.1), -58 + i * 4.5, 26);

  // ---------- nhà vàng (vào được) ----------
  const hx0 = 12, hx1 = 24, hz0 = 15, hz1 = 25, HH = 3.2, Y = 0xf2c94c, IN = 0xfbf3e2;
  W.house = { x0: hx0, z0: hz0, x1: hx1, z1: hz1, out: { x: 15.1, z: 13.2 }, in: { x: 15.1, z: 16.6 } };
  add(B.box(12.3, .1, 10.3, 0xc89a6a, 18, .05, 20, { r: .8 }));
  const wall = (x0, z0, x1, z1, outer) => {
    const w = Math.abs(x1 - x0) || .2, d = Math.abs(z1 - z0) || .2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (outer) { add(B.box(w + (d > w ? .02 : 0), HH, d + (w > d ? .02 : 0), Y, cx, HH / 2, cz)); }
    else add(B.box(w === .2 ? .14 : w, HH, d === .2 ? .14 : d, IN, cx, HH / 2, cz));
    solid(x0 - .12, z0 - .12, x1 + .12, z1 + .12);
  };
  // tường ngoài (cửa ở x 14.4–15.8 phía trước)
  wall(hx0, hz0, 14.4, hz0, 1); wall(15.8, hz0, hx1, hz0, 1);
  wall(hx0, hz1, hx1, hz1, 1); wall(hx0, hz0, hx0, hz1, 1); wall(hx1, hz0, hx1, hz1, 1);
  add(B.box(1.4, .6, .2, Y, 15.1, HH - .3, hz0));
  // lớp sơn trong
  add(B.box(11.6, HH - .02, .02, IN, 18, HH / 2, hz1 - .12)); add(B.box(.02, HH - .02, 9.6, IN, hx0 + .12, HH / 2, 20)); add(B.box(.02, HH - .02, 9.6, IN, hx1 - .12, HH / 2, 20));
  // tường trong có lối đi
  wall(18, hz0, 18, 17, 0); wall(18, 18.4, 18, 20, 0); wall(18, 20, 18, hz1, 0);
  wall(hx0, 20, 14.5, 20, 0); wall(15.9, 20, 18, 20, 0);
  wall(18, 20, 20.5, 20, 0); wall(21.9, 20, hx1, 20, 0);
  for (const [x, z] of [[18, 17.7], [15.2, 20], [21.2, 20]]) add(B.box(x === 18 ? .16 : 1.4, .5, x === 18 ? 1.4 : .16, IN, x, HH - .25, z));
  // trần và mái
  add(B.box(12.4, .14, 10.4, 0xf6efe2, 18, HH + .07, 20)).castShadow = true;
  const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-5.7, 0), new THREE.Vector2(5.7, 0), new THREE.Vector2(0, 2.3)]), { depth: 12.8, bevelEnabled: false }), B.mat(0xb8432f));
  rf.geometry.translate(0, 0, -6.4); rf.rotation.y = Math.PI / 2; rf.position.set(18, HH + .14, 20); rf.castShadow = true; scene.add(rf);
  // cửa sổ trang trí mặt ngoài
  for (const x of [13.2, 20, 22.6]) { add(B.box(1.15, 1.2, .08, 0xffffff, x, 1.8, hz0 - .14)); add(B.box(.95, 1.0, .1, B.mat(0x8fc6e8, { r: .15, m: .2 }), x, 1.8, hz0 - .16)); }
  const door = add(B.box(1.0, 2.1, .1, 0x2f6b45, 14.45, 1.05, hz0 - .5, -1.3));
  add(B.box(1.6, .2, .8, 0xb7aca0, 15.1, .1, hz0 - .5));
  path(15.1, 6.6, 14.2);
  const rent = S('s_rent', 'For Rent', 21.5, 13.4, Math.PI, { w: 1.2, h: .6, y: 1.1, bg: '#fdf6ea', fg: '#b8432f', bd: '#b8432f' });
  P('patel', { skin: 0xb07a52, hair: 0x4a4a4a, style: 'short', shirt: 0xd9c7a5, pants: 0x4a3b2e, mustache: true, h: 1.74 }, 17.2, 12.8, -.4);
  // biển tên phòng
  const roomSign = (id, text, x, z, ry) => { const p = B.panel(1.2, .32, B.textTex([text], { bg: '#2f6b45', w: 400, h: 108, fs: 60 })); p.position.set(x, 2.55, z); p.rotation.y = ry; scene.add(p); ia(id, 'word', p, x, z, { h: 2.9, en: text, r: 3.2 }); };
  roomSign('w_living', 'Living room', 15.2, 19.88, Math.PI); roomSign('w_kitchen', 'Kitchen', 17.88, 17.7, -Math.PI / 2);
  roomSign('w_bedroom', 'Bedroom', 15.2, 20.12, 0); roomSign('w_bathroom', 'Bathroom', 21.2, 20.12, 0);
  // đồ đạc
  const F = (id, o, x, z, ry, en, h = 1.2) => { add(o, x, z, ry); if (id) ia(id, 'word', o, x, z, { h, en, r: 2.6 }); return o; };
  F('w_sofa', B.sofa(0x3f7fbf), 14.6, 19.2, Math.PI, 'sofa'); solid(13.4, 18.6, 15.8, 19.8);
  F(null, B.tv(), 14.6, 15.5, 0); solid(13.8, 15.1, 15.4, 15.9);
  F(null, B.rug(2.6, 1.8, 0xd9845a), 14.6, 17.4, 0);
  F(null, B.plant(), 17.4, 15.6, 0);
  const lamp = F('lamp', B.floorLamp(), 12.7, 19.3, 0, 'lamp', 2); round(12.7, 19.3, .3);
  W.ias[W.ias.length - 1].kind = 'quest';
  const lampLight = new THREE.PointLight(0xffc77a, 0, 9, 1.6); lampLight.position.set(12.9, 1.55, 19.1); scene.add(lampLight);
  W.setLamp = on => { lampLight.intensity = on ? 9 : 0; lamp.userData.shadeMat.emissive.setHex(on ? 0xffb85a : 0); };
  F(null, B.stove(), 23.4, 16.2, -Math.PI / 2); solid(23, 15.8, 24, 16.6);
  F('w_fridge', B.fridge(), 23.4, 18.9, -Math.PI / 2, 'fridge', 2); solid(23, 18.5, 24, 19.3);
  F(null, B.counter(2.4), 20.4, 15.45, 0); solid(19.2, 15.1, 21.6, 15.8);
  F('w_table', B.table(1.4, .9), 20.4, 18.0, 0, 'table'); solid(19.7, 17.55, 21.1, 18.45);
  F('w_chair', B.chair(), 20.4, 18.75, Math.PI, 'chair'); F(null, B.chair(), 19.4, 18.0, Math.PI / 2);
  const kitty = add(B.cat(0x3a3a40), 20.4, 18.0, .4, .02); ia('cat', 'quest', kitty, 20.4, 18.0, { h: .7, r: 2.6 }); W.anim.push(t => (kitty.userData.tail.rotation.x = Math.sin(t * 3) * .4));
  F('w_bed', B.bed(0x5b8def), 14.4, 23.7, Math.PI, 'bed'); solid(13.5, 22.6, 15.3, 24.9);
  F(null, B.wardrobe(), 17.2, 24.5, Math.PI); solid(16.6, 24.1, 17.8, 24.9);
  F(null, B.rug(1.6, 1.2, 0x9a7ad0), 15.6, 22.2, 0);
  F('w_bath', B.bathtub(), 22.9, 23.3, Math.PI / 2, 'bathtub'); solid(22.4, 22.4, 23.6, 24.2);
  F(null, B.sink(), 19.2, 24.6, Math.PI); solid(18.9, 24.3, 19.5, 24.9);
  for (const [x, z] of [[15, 17.5], [21, 17.5], [15, 22.5], [21, 22.5]]) { const l = new THREE.PointLight(0xfff1dc, 6, 9, 1.2); l.position.set(x, 2.7, z); scene.add(l); }
  W.insideHouse = (x, z) => x > hx0 && x < hx1 && z > hz0 && z < hz1;

  // ---------- cây, bụi, rừng xung quanh ----------
  const treeSpots = [];
  for (let x = -60; x <= 60; x += 9) { treeSpots.push([x + 2, -7.9 - (x % 2 ? .4 : 0)], [x - 2, 7.9]); }
  const busy = (x, z) => (Math.abs(x + 42) < 6.5 && z < 0) || (Math.abs(x + 16) < 6.5 && z < 0) || (Math.abs(x - 40) < 6.5 && z < 0) || (Math.abs(x - 14) < 9 && z < 0) || (x > 52 && z < 0) || (x > 10 && x < 26 && z > 0) || (x < -44 && z > 0) || (Math.abs(x + 24) < 4 && z > 0) || (Math.abs(x + 6) < 3 && z > 0);
  const kinds = ['red', 'orange', 'yellow', 'green', 'red', 'orange'];
  treeSpots.forEach(([x, z], i) => { if (busy(x, z)) return; add(B.tree(kinds[i % 6], .9 + Math.random() * .3), x, z, Math.random() * 6); round(x, z, .35); });
  for (let i = 0; i < 170; i++) {
    let x, z; do { x = (Math.random() - .5) * 220; z = (Math.random() - .5) * 150; } while (x > -66 && x < 68 && z > -32 && z < 32);
    add(B.tree(Math.random() < .55 ? 'pine' : kinds[i % 6], 1 + Math.random() * .9), x, z, Math.random() * 6, Math.max(0, Math.max(Math.abs(x) - 66, Math.abs(z) - 32) * .12));
  }
  for (let i = 0; i < 30; i++) { const x = -60 + Math.random() * 120, z = -27 + Math.random() * 4; add(B.tree(kinds[i % 6], .9 + Math.random() * .5), x, z); }
  for (let i = 0; i < 16; i++) { const x = 28 + Math.random() * 34, z = 10 + Math.random() * 18; if (Math.hypot(x - 40, z - 18) > 3) add(B.tree(kinds[i % 6], .8 + Math.random() * .5), x, z), round(x, z, .35); }
  for (let i = 0; i < 12; i++) { const x = -12 + Math.random() * 18, z = 12 + Math.random() * 16; add(B.bush(0x5f9e3f, .8 + Math.random() * .6), x, z); }
  add(B.mountains());

  // cỏ (tránh đường, nhà, ao, sân bóng)
  const avoid = (x, z) => Math.abs(z) < 6.8 || (z < -12.5 && z > -21.5 && [-42, -16, 40].some(h => Math.abs(x - h) < 5.5)) || (Math.abs(x - 14) < 8.5 && z < -12 && z > -23.5) || (x > 11.5 && x < 24.5 && z > 14.5 && z < 25.5) || (((x + 28) / 6.6) ** 2 + ((z - 21) / 4.8) ** 2 < 1) || (Math.abs(x + 52) < 5.8 && Math.abs(z - 15) < 4.8) || [-42, -16, 40, 15.1].some(h => Math.abs(x - h) < 1 && Math.abs(z) < 14);
  const grass = B.grassField(Q.mobile ? 5000 : 11000, [-64, -30, 66, 30], avoid); scene.add(grass);
  W.anim.push(t => (grass.userData.U.t.value = t));
  const lf = B.leaves(Q.mobile ? 70 : 140, { x: 0, z: 0 }, 16); scene.add(lf);
  W.anim.push((t, dt, pl) => lf.userData.update(dt, t, pl.x, pl.z));
  // mây
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 50 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.2; if (cl.position.x > 180) cl.position.x = -180; }); }
  // cờ bay
  const flag = scene.children.find(o => o.userData?.flag)?.userData.flag;
  W.anim.push(t => { if (!flag) return; const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .8; p.setZ(i, Math.sin(x * 3 - t * 5) * .12 * x); } p.needsUpdate = true; });

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .09; ring.visible = false; scene.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; ring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); ring.visible = !!e; if (e) ring.position.set(e.x, .09, e.z); };
  W.anim.push(t => { ring.material.opacity = .55 + Math.sin(t * 4) * .3; ring.scale.setScalar(1 + Math.sin(t * 4) * .08); });

  // ẩn/hiện vật nhiệm vụ
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  // vật nhiệm vụ được tìm thấy; trả về tên tiếng động riêng nếu có
  W.found = id => {
    if (id === 'lamp') W.setLamp(true);
    if (id === 'ball') W.show('ball', false);
    return id === 'cat' ? 'meow' : id === 'lamp' ? 'pop' : null;
  };
  // khớp cảnh với tiến trình
  W.sync = TS => {
    const b = TS('intro'); if (b.stage !== 'quest' || b.step !== 0) W.show('ball', false);
    const h = TS('home'); if (h.stage === 'done' || (h.stage === 'quest' && h.step > 1)) W.setLamp(true);
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.mode === 'sit' && n.talk) B.animPerson(n.obj, t, 'sit');
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06;
    }
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['road', -52, 0, 1, 2.6], ['sidewalk', -46, -5, .9], ['lamp', -18, -6.3, 2.6], ['lamp', 18, -6.3, 2.6], ['hydrant', -30, -6, 1.2], ['fence', -12.4, -7.2, 1.3], ['pond', -28, 16.2, .9, 3.4], ['duck', -23.2, 19, .8, 3.2], ['leaves', -35.6, 14.2, .7], ['grass', -12, 14, .6], ['bus', 53.5, -2.1, 2.2, 3.4], ['cloud', 30, 12, 3.2]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
