// Vùng 3 · Oak School: trường gạch đỏ có tháp đồng hồ, lớp 1A vào được, sân bóng, cây sồi lớn, vườn trường.
// Trục: x hướng đông, z hướng nam. Cổng trường ở phía tây (x = -30), xe buýt đỗ ngoài cổng.
import * as THREE from 'three';
import * as B from './build.js';

export function buildSchool(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-47, -29, 37, 25], spawn: { x: -36, z: 2.2, yaw: -Math.PI / 2 } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };

  // ---------- nền cỏ ----------
  const gG = new THREE.PlaneGeometry(420, 420, 70, 70); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), far = Math.max(x - 40, -48 - x, z - 28, -31 - z, 0);
    pos.setY(i, far > 0 ? Math.min(far * .2, 10) * (.6 + Math.random() * .6) : 0);
    c.setHSL(.25 + Math.random() * .04, .5, .38 + Math.random() * .05); col.push(c.r, c.g, c.b);
  }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);

  // sân lát gạch trước trường, lối đi chính
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#b9ab95'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${30 + Math.random() * 8},${18 + Math.random() * 8}%,${72 + Math.random() * 8}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 32 + 1, 30, 30); g.fillRect(x * 32 + (y % 2) * 16 - 255, y * 32 + 1, 30, 30); } }, rep);
  flat(34, 13.4, paveTex([10, 4]), 4, -10.8);
  flat(66, 3.4, paveTex([20, 1]), -12, 0, .065);
  flat(3.4, 6, paveTex([1, 2]), 4, -2.6, .066);
  flat(3.4, 8.6, paveTex([1, 3]), -18.7, 3.9, .067);
  add(B.box(18, .05, 8, 0x4d535b, -39, .025, 0, { r: .95 }));
  for (let x = -47; x < -31; x += 5) add(B.box(2.4, .02, .16, 0xf3ead2, x, .055, 0));
  add(B.box(18, .16, 2.4, 0xd8d3c8, -39, .08, -5.2)); add(B.box(18, .16, 2.4, 0xd8d3c8, -39, .08, 5.2));

  // ---------- cổng trường và hàng rào ----------
  const BR = 0xb5523b, BR2 = 0x8f3d2c;
  for (const s of [-1, 1]) { add(B.box(1.1, 3.2, 1.1, BR, -30, 1.6, s * 4.6)); add(B.box(1.3, .25, 1.3, 0xe9dfcc, -30, 3.3, s * 4.6)); add(B.sphere(.32, 0xe9dfcc), -30, s * 4.6, 0, 3.7); round(-30, s * 4.6, .7); }
  const arch = new THREE.Group();
  arch.add(B.box(.3, .9, 9.2, 0x2d3a3a, 0, 3.75, 0));
  const gt = B.textTex(['OAK SCHOOL'], { bg: '#1f4f8a', fg: '#fff3c4', bd: '#fff3c4', w: 1024, h: 96, fs: 72 });
  const gs = B.panel(8.6, .8, gt); gs.position.set(-.17, 3.75, 0); gs.rotation.y = -Math.PI / 2; arch.add(gs);
  const gs2 = B.panel(8.6, .8, gt); gs2.position.set(.17, 3.75, 0); gs2.rotation.y = Math.PI / 2; arch.add(gs2);
  const leaf = (x, y, z) => { const l = B.sphere(.38, 0x4f8c36, 8, 6); l.position.set(x, y, z); l.scale.set(.6, 1, .9); arch.add(l); };
  leaf(-.2, 4.5, -.4); leaf(-.2, 4.6, .4); arch.add(B.sphere(.18, 0x8a5a2a, 8, 6)); arch.children[arch.children.length - 1].position.set(-.25, 4.35, 0);
  add(arch, -30, 0); ia('c_gate', 'sign', arch, -30, -3.8, { h: 4, r: 3.4 });
  const fenceLine = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), f = B.fence(L, 0x2d3a3a, 1.3); f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); f.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(f); solid(x0 - .1, z0 - .1, x1 + .1, z1 + .1); };
  fenceLine(-30, -28.5, -30, -5.2); fenceLine(-30, 5.2, -30, 24); fenceLine(-30, 24, 36, 24); fenceLine(36, -28.5, 36, 24); fenceLine(-30, -28.5, 36, -28.5);

  // xe buýt (đi vùng khác)
  add(B.busStop(), -40, -6.3); solid(-41.6, -7.1, -38.4, -6.7);
  const bus = add(B.bus(), -40, -2.1, Math.PI); solid(-44, -3.4, -36, -.8);
  const busSign = B.panel(2.4, .42, B.textTex(['Sunny Market'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -36.4, -2.1, { h: 3.4, r: 4.5 });

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle') => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2 }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };

  // ---------- toà nhà chính (gạch đỏ, tháp đồng hồ) ----------
  const brick = cvTex(256, 256, (g) => { g.fillStyle = '#e8d8c4'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${8 + Math.random() * 8},${48 + Math.random() * 10}%,${38 + Math.random() * 8}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); g.fillRect(x * 32 + (y % 2) * 16 - 255, y * 16 + 1, 30, 14); } }, [1, 1]);
  const brickMat = (rx, ry) => { const t = brick.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: .9 }); };
  const mb = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 9), brickMat(7.5, 3.5)); mb.position.set(4, 3.5, -22); mb.castShadow = mb.receiveShadow = true; scene.add(mb);
  solid(-11.2, -26.7, 19.2, -17.3);
  add(B.box(30.6, .35, 9.6, 0xe9dfcc, 4, 7.1, -22)); add(B.box(30.4, .5, 9.4, 0x5a6b7a, 4, 7.45, -22));
  add(B.box(30.4, .3, .3, 0xe9dfcc, 4, 3.55, -17.4));
  const winRow = (y) => { for (let x = -9; x <= 17; x += 2.6) { if (Math.abs(x - 4) < 2.2) continue; const w = new THREE.Group(); w.add(B.box(1.3, 1.6, .12, 0xf3ead8)); w.add(B.box(1.1, 1.4, .14, B.mat(0x8fc6e8, { r: .15, m: .2 }))); w.add(B.box(.06, 1.4, .16, 0xf3ead8)); w.add(B.box(1.1, .06, .16, 0xf3ead8)); w.add(B.box(1.45, .12, .3, 0xe9dfcc, 0, -.82, .08)); w.position.set(x, y, -17.46); scene.add(w); } };
  winRow(1.9); winRow(5.3);
  // lối vào, mái hiên, cửa đôi
  add(B.box(3.4, 3.1, .3, 0x5a3324, 4, 1.55, -17.42));
  add(B.box(1.5, 2.8, .1, 0x7a4a2a, 3.22, 1.4, -17.28)); add(B.box(1.5, 2.8, .1, 0x7a4a2a, 4.78, 1.4, -17.28));
  add(B.box(5.6, .25, 3, 0xe9dfcc, 4, 3.6, -16)); for (const s of [-1, 1]) { add(B.cyl(.14, .16, 3.5, 0xf3ead8, 10), 4 + s * 2.5, -14.7, 0, 1.75); round(4 + s * 2.5, -14.7, .25); }
  add(B.box(6, .18, 2.6, 0xd8d3c8, 4, .09, -16.2));
  // tháp đồng hồ: kim chỉ 2 giờ
  const tower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5, 4.4), brickMat(1.1, 1.3)); tower.position.set(4, 10, -21.6); tower.castShadow = true; scene.add(tower);
  add(B.box(4.8, .3, 4.8, 0xe9dfcc, 4, 12.6, -21.6));
  const tr = new THREE.Mesh(new THREE.ConeGeometry(3.6, 3, 4), B.mat(0x2f4f6a)); tr.rotation.y = Math.PI / 4; tr.position.set(4, 14.25, -21.6); tr.castShadow = true; scene.add(tr);
  add(B.cyl(.04, .04, 1.4, 0xd8b04a, 6), 4, -21.6, 0, 16.4);
  const clockTex = cvTex(512, 512, (g) => {
    g.fillStyle = '#e9dfcc'; g.fillRect(0, 0, 512, 512);
    g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.fillStyle = '#fffdf3'; g.fill(); g.lineWidth = 22; g.strokeStyle = '#1f3b5a'; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? 8 : 16; g.beginPath(); g.moveTo(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); g.lineTo(256 + Math.sin(a) * (i % 3 ? 176 : 160), 256 - Math.cos(a) * (i % 3 ? 176 : 160)); g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = '#1e2a32'; g.lineWidth = 26; const ha = 2 / 12 * Math.PI * 2; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(ha) * 110, 256 - Math.cos(ha) * 110); g.stroke();
    g.strokeStyle = '#c0392b'; g.lineWidth = 14; g.beginPath(); g.moveTo(256, 256); g.lineTo(256, 256 - 170); g.stroke();
    g.fillStyle = '#1e2a32'; g.beginPath(); g.arc(256, 256, 18, 0, Math.PI * 2); g.fill();
  });
  const clock = B.panel(3.2, 3.2, clockTex); clock.position.set(4, 10.1, -19.38); scene.add(clock);
  const clockBack = B.panel(3.2, 3.2, clockTex); clockBack.position.set(4, 10.1, -23.82); clockBack.rotation.y = Math.PI; scene.add(clockBack);
  // biển tên trên mặt tiền, văn phòng, thư viện
  const name = B.panel(7, .9, B.textTex(['OAK SCHOOL'], { bg: '#e9dfcc', fg: '#5a2a1e', bd: '#5a2a1e', w: 1024, h: 132, fs: 100 })); name.position.set(4, 6.2, -17.44); scene.add(name);
  const offS = B.panel(1.6, .5, B.textTex(['Office'], { bg: '#1f4f8a', w: 400, h: 125 })); offS.position.set(7.2, 2.6, -17.25); scene.add(offS);
  ia('c_office', 'sign', offS, 7.2, -16.4, { h: 2.6, r: 2.6 });
  const libS = B.panel(3, .9, B.textTex(['LIBRARY', 'Quiet, please!'], { bg: '#2f6b45', w: 640, h: 192 })); libS.position.set(-6.3, 2.5, -17.25); scene.add(libS);
  ia('c_library', 'sign', libS, -6.3, -16.2, { h: 2.6, r: 3 });
  // chuông trường dưới mái hiên
  const bell = new THREE.Group(); const bm = new THREE.Mesh(new THREE.CylinderGeometry(.12, .3, .42, 14, 1, true), B.mat(0xd8a93a, { m: .8, r: .3, ds: true })); bell.add(bm); bell.add(B.sphere(.07, 0x6b4a1a)); bell.children[1].position.y = -.2;
  add(B.box(.08, .5, .08, 0x5a3324), 1.4, -15.2, 0, 3.25); add(bell, 1.4, -15.2, 0, 2.85);
  W.anim.push(t => (bell.rotation.z = Math.sin(t * 1.3) * .04));
  ia('c_bell', 'thing', bell, 1.4, -14.6, { h: 3, r: 2.8 });

  // bàn trực của cô Hall và bảng thời khoá biểu
  add(B.table(1.8, .8, 0x8a5a36), 4, -14.2); solid(3, -14.7, 5, -13.7);
  add(B.box(.5, .04, .36, 0xf6efe2), 3.4, -14.2, .2, .8); add(B.cup(0xd24d6b), 4.6, -14.1, 0, .78);
  P('hall', { skin: 0xf3d2bd, hair: 0xd8d4cf, style: 'curly', shirt: 0xa98bc9, pants: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.62 }, 4, -15.1, 0);
  const tt = new THREE.Group();
  tt.add(B.box(2.9, 2.1, .1, 0x5a3324, 0, 1.95, 0));
  for (const s of [-1, 1]) tt.add(B.box(.1, 1.95, .1, 0x5a3324, s * 1.3, .98, 0));
  const ttHead = B.panel(2.7, .5, B.textTex(['TIMETABLE'], { bg: '#1f4f8a', w: 640, h: 118 })); ttHead.position.set(0, 2.75, .06); tt.add(ttHead);
  const rows = [['Music class: Monday, 10:30', '#d24d6b'], ['Art club: Wednesday, 3:00', '#e8743b'], ['Football: Friday, 4:00', '#3fa34d']];
  const rowP = rows.map(([txt, bg], i) => { const p = B.panel(2.7, .42, B.textTex([txt], { bg, w: 700, h: 109, fs: 58 })); p.position.set(0, 2.25 - i * .48, .06); tt.add(p); return p; });
  add(tt, 7.6, -13.6, -.25); solid(6.2, -13.9, 9, -13.3);
  const twW = (p, i) => { const e = ia('w_tt' + i, 'word', p, 7.6, -12.6, { h: 2.4 - i * .4, r: 2.6, en: rows[i][0] }); return e; };
  rowP.forEach(twW);

  // ---------- nhà ăn ----------
  const cant = add(B.house({ w: 10, d: 7, h: 3.4, wall: 0xf0dcae, roof: 0x2f6b45, door: 0x2f6b45, chimney: false, wins: [-3.2, 3.2] }), 26, -22);
  solid(20.8, -25.7, 31.2, -18.3);
  const cs = B.panel(3.6, .6, B.textTex(['CANTEEN'], { bg: '#2f6b45', w: 720, h: 120 })); cs.position.set(0, 3.55, 3.56); cant.add(cs);
  const lunch = add(B.signPost(['Lunch', '12:00 – 1:00'], { w: 1.5, h: .8, y: 1.5, bg: '#fdf6ea', fg: '#2f6b45', bd: '#2f6b45' }), 23.4, -16.4); round(23.4, -16.4, .25);
  ia('c_lunch', 'sign', lunch, 23.4, -16.4, { h: 2.1 });
  for (const [x, z] of [[19.5, -13.5], [22.5, -12.6]]) { add(B.table(1.4, .8, 0x2f6b45), x, z); add(B.bench(), x, z - .9).scale.setScalar(.8); add(B.bench(), x, z + .9, Math.PI).scale.setScalar(.8); solid(x - .8, z - 1.2, x + .8, z + 1.2); }

  // ---------- cột cờ (thầy Adams, chỗ thi) ----------
  const fp = add(B.flagPole(0x1f4f8a), 4, -8.6); round(4, -8.6, .3);
  W.anim.push(t => { const f = fp.userData.flag, p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3 - t * 4) * .12 * (x + .8)); } p.needsUpdate = true; });
  const oakLeaf = B.panel(.55, .55, cvTex(128, 128, (g) => { g.fillStyle = '#1f4f8a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(64, 60, 26, 40, 0, 0, Math.PI * 2); g.fill(); g.fillRect(60, 90, 8, 24); }));
  oakLeaf.position.set(.6, .05, .01); fp.userData.flag.add(oakLeaf);
  add(B.box(2.2, .3, 2.2, 0xd8d3c8, 4, .15, -8.6));
  ia('c_flag', 'thing', fp, 4, -8.6, { h: 7, r: 3.2 });
  P('adams', { skin: 0xe9c4a4, hair: 0xb8b8b8, style: 'short', shirt: 0x24345a, pants: 0x24345a, h: 1.78 }, 6, -8.2, 0);
  const tie = B.box(.06, .3, .02, 0x2f7a45); tie.position.set(0, 1.3, .16); W.npcs.adams.obj.add(tie);
  // hộp màu của Lucy (nhiệm vụ môn học)
  const paints = new THREE.Group(); paints.add(B.box(.46, .08, .3, 0xf6efe2, 0, .04, 0)); [0xd9302b, 0xf2c230, 0x2f6fd0, 0x3fa34d, 0x8a63d2, 0xe8743b].forEach((cc, i) => paints.add(B.box(.1, .02, .09, cc, -.15 + (i % 3) * .15, .09, -.06 + (i / 3 | 0) * .12)));
  add(paints, 2.6, -8.3, .3, .3); ia('paints', 'quest', paints, 2.6, -8.3, { h: .7, r: 2.4 });
  add(B.box(.7, .3, .7, 0xd8d3c8, 2.6, .15, -8.3)); round(2.6, -8.3, .35);
  const walkSign = add(B.signPost(['Please walk.', 'Do not run.'], { w: 1.5, h: .8, y: 1.5, bg: '#fff3c4', fg: '#8a3b1a', bd: '#e8743b' }), .6, -11.6, .2); round(.6, -11.6, .25);
  ia('c_walk', 'sign', walkSign, .6, -11.6, { h: 2.1 });

  // ---------- vườn trường và góc vẽ của cô Silva ----------
  add(B.box(10.4, .25, 7, 0x6b4a2e, -21, .12, -10)); solid(-26.2, -13.5, -15.8, -6.5);
  const soil = add(B.box(10, .05, 6.6, 0x5a3b22, -21, .27, -10));
  add(B.flowerBed(4, 1.6, [0xff6f91, 0xffc75f, 0xffffff]), -24, -12, 0, .28);
  add(B.flowerBed(3.4, 1.4, [0xd65db1, 0xff9671, 0xfff3c4]), -17.6, -12, 0, .28);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { const cab = B.ball(.22, 0x74b04a, 1); cab.position.set(-24.6 + i * 1.1, .45, -8.6 + k * 1.1); scene.add(cab); }
  const sunflower = (x, z, h) => { const g = new THREE.Group(); g.add(B.cyl(.035, .045, h, 0x4f8c36, 5)); g.children[0].position.y = h / 2; const head = new THREE.Group(); const pet = new THREE.Mesh(new THREE.CircleGeometry(.36, 14), B.mat(0xf2c230, { ds: true })); head.add(pet); const ctr = new THREE.Mesh(new THREE.CircleGeometry(.17, 12), B.mat(0x5a3b1a, { ds: true })); ctr.position.z = .01; head.add(ctr); head.position.y = h; head.rotation.x = -.3; g.add(head); for (const s of [-1, 1]) { const lf = B.box(.3, .02, .14, 0x4f8c36, s * .16, h * .5, 0); lf.rotation.z = s * .4; g.add(lf); } g.position.set(x, .28, z); scene.add(g); return g; };
  for (let i = 0; i < 6; i++) sunflower(-19.6 + i * .7, -7.1 + (i % 2) * .3, 1.9 + (i % 3) * .3);
  const scibook = new THREE.Group(); scibook.add(B.box(.42, .07, .3, 0x2f6fd0, 0, .035, 0)); scibook.add(B.box(.38, .05, .27, 0xfdf6ea, .02, .04, 0)); scibook.add(B.box(.2, .02, .12, 0x3fa34d, 0, .08, 0));
  add(scibook, -17.8, -6.0, .5, .3); ia('scibook', 'quest', scibook, -17.8, -5.9, { h: .7, r: 2.4 });
  const easel = (x, z, ry, art) => { const g = new THREE.Group(); for (const s of [-1, 1]) { const l = B.box(.05, 1.7, .05, 0x8a5a36, s * .3, .85, 0); l.rotation.z = s * -.12; g.add(l); } const back = B.box(.05, 1.6, .05, 0x8a5a36, 0, .8, -.35); back.rotation.x = .25; g.add(back); g.add(B.box(.8, .6, .04, 0xfdf6ea, 0, 1.3, .05)); const pic = B.panel(.72, .52, art); pic.position.set(0, 1.3, .08); g.add(pic); g.add(B.box(.7, .05, .12, 0x8a5a36, 0, .98, .08)); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); round(x, z, .45); return g; };
  const sunArt = cvTex(256, 192, (g) => { g.fillStyle = '#bfe3f2'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#74b04a'; g.fillRect(0, 130, 256, 62); for (let i = 0; i < 3; i++) { g.strokeStyle = '#4f8c36'; g.lineWidth = 5; g.beginPath(); g.moveTo(60 + i * 70, 190); g.lineTo(60 + i * 70, 80); g.stroke(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(60 + i * 70, 70, 26, 0, 7); g.fill(); g.fillStyle = '#6b3a1e'; g.beginPath(); g.arc(60 + i * 70, 70, 11, 0, 7); g.fill(); } });
  const treeArt = cvTex(256, 192, (g) => { g.fillStyle = '#fff3c4'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#8a5a36'; g.fillRect(118, 100, 20, 80); g.fillStyle = '#3fa34d'; for (const [x, y, r] of [[128, 70, 50], [90, 90, 34], [166, 90, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  easel(-14.6, -9.2, -Math.PI / 2 - .3, sunArt); easel(-13.6, -5.6, -Math.PI / 2 + .3, treeArt);
  P('silva', { skin: 0xc98e6a, hair: 0x2a1a12, style: 'curly', shirt: 0xf6efe2, pants: 0x2b3a55, apron: 0x3a5f9a, h: 1.66 }, -13.2, -10.2, -Math.PI / 2);
  P('nora', { skin: 0xf6d6c2, hair: 0xd2652d, style: 'braids', shirt: 0x8a63d2, skirt: 0x2b3a55, h: 1.32, sleeve: 'short' }, -12.6, -6.4, -Math.PI / 2);
  hold('silva', (() => { const b = new THREE.Group(); b.add(B.cyl(.015, .015, .36, 0x8a5a36, 5)); const tip = B.cyl(.025, .01, .08, 0xf2c230, 6); tip.position.y = .2; b.add(tip); return b; })(), .3, .95, .22);

  // ---------- lớp 1A (vào được) ----------
  const cx0 = -24, cx1 = -12, cz0 = 8, cz1 = 18, HH = 3.3, WC = 0xf3e3c3, IN = 0xfffaf0;
  W.house = { x0: cx0, z0: cz0, x1: cx1, z1: cz1, out: { x: -18.7, z: 6.2 }, in: { x: -18.7, z: 9.6 } };
  add(B.box(12.3, .1, 10.3, 0xc9a46a, -18, .09, 13, { r: .8 }));
  const wall = (x0, z0, x1, z1, color = WC) => { const w = Math.abs(x1 - x0) || .2, d = Math.abs(z1 - z0) || .2; add(B.box(w, HH, d, color, (x0 + x1) / 2, HH / 2, (z0 + z1) / 2)); solid(x0 - .12, z0 - .12, x1 + .12, z1 + .12); };
  wall(cx0, cz0, -19.4, cz0); wall(-18, cz0, cx1, cz0); add(B.box(1.4, .6, .2, WC, -18.7, HH - .3, cz0));
  wall(cx0, cz1, cx1, cz1); wall(cx0, cz0, cx0, cz1);
  // tường đông có cửa sổ lớn ở z 10.5–15.5
  wall(cx1, cz0, cx1, 10.5); wall(cx1, 15.5, cx1, cz1);
  const glass = B.mat(0xbfe3f2, { op: .28, r: .05, m: .2 });
  add(B.box(.2, .9, 5, WC, cx1, .45, 13)); add(B.box(.2, .7, 5, WC, cx1, HH - .35, 13)); add(B.box(.05, 1.7, 5, glass, cx1, 1.75, 13)).castShadow = false;
  for (const z of [11.75, 13, 14.25]) add(B.box(.12, 1.7, .08, 0xfdf6ea, cx1, 1.75, z));
  // cửa sổ mặt trước
  add(B.box(2.6, 1.3, .04, B.mat(0x8fc6e8, { r: .15, m: .2 }), -14.6, 1.8, cz0 - .12)); add(B.box(2.8, .1, .3, 0xfdf6ea, -14.6, 1.1, cz0 - .2)); add(B.box(.08, 1.3, .06, 0xfdf6ea, -14.6, 1.8, cz0 - .14));
  add(B.box(11.6, HH - .02, .02, IN, -18, HH / 2, cz1 - .12)); add(B.box(.02, HH - .02, 9.6, IN, cx0 + .12, HH / 2, 13));
  add(B.box(11.6, .9, .02, 0x5b8def, -18, .45, cz1 - .13)); add(B.box(.02, .9, 9.6, 0x5b8def, cx0 + .13, .45, 13));
  add(B.box(12.4, .14, 10.4, 0xfdf6ea, -18, HH + .07, 13)).castShadow = true;
  const roofC = new THREE.Mesh(new THREE.CylinderGeometry(.01, 7.6, 2, 4, 1), B.mat(0x2f4f6a)); roofC.rotation.y = Math.PI / 4; roofC.scale.set(1.12, 1, .95); roofC.position.set(-18, HH + 1.15, 13); roofC.castShadow = true; scene.add(roofC);
  const door = add(B.box(1.0, 2.1, .1, 0x2f6fd0, -19.35, 1.05, cz0 - .5, -1.3));
  const clS = B.panel(2.4, .5, B.textTex(['Classroom 1A'], { bg: '#5b8def', w: 560, h: 116 })); clS.position.set(-18.7, 2.7, cz0 - .13); clS.rotation.y = Math.PI; scene.add(clS);
  ia('c_class', 'sign', clS, -18.7, 6.6, { h: 2.8, r: 2.8 });
  // bảng đen, bàn giáo viên, máy tính
  const blackboard = B.panel(4.6, 1.5, B.textTex(['Open your book, please.', 'Monday · Class 1A'], { bg: '#2f5a3a', fg: '#fdf6ea', bd: '#c9a46a', w: 920, h: 300, fs: 82 }));
  blackboard.position.set(-18.4, 1.9, cz1 - .15); blackboard.rotation.y = Math.PI; scene.add(blackboard);
  add(B.box(4.9, .08, .2, 0xc9a46a, -18.4, 1.12, cz1 - .2));
  add(B.table(1.6, .8, 0x8a5a36), -14.4, 16.4); solid(-15.3, 15.9, -13.5, 16.9);
  const comp = new THREE.Group(); comp.add(B.box(.6, .4, .04, 0x2a2f36, 0, .3, 0)); comp.add(B.box(.54, .34, .02, B.mat(0x6fb3e0, { e: 0x3a7ab0, ei: .5 }), 0, .3, .025)); comp.add(B.box(.1, .12, .08, 0x2a2f36, 0, .06, -.03)); comp.add(B.box(.5, .02, .18, 0x3a3f46, 0, .01, .25));
  add(comp, -14.4, 16.5, Math.PI, .82); ia('c_computer', 'thing', comp, -14.4, 15.8, { h: 1.3, r: 2 });
  P('brown', { skin: 0xe9c4a4, hair: 0x4a2e1e, style: 'short', shirt: 0x9ab6d6, pants: 0x4a3b2e, overalls: 0x6b4a2e, beard: true, h: 1.78 }, -18, 16.8, Math.PI);
  const chalk = B.box(.03, .1, .03, 0xffffff); hold('brown', chalk, .28, .82, .18);
  // giá sách, quả địa cầu, thước kẻ (nhiệm vụ)
  const shelf = new THREE.Group(); shelf.add(B.box(.06, 1.9, 2.4, 0x8a5a36, -.2, .95, 0)); for (const s of [-1, 1]) shelf.add(B.box(.45, 1.9, .06, 0x8a5a36, 0, .95, s * 1.2)); shelf.add(B.box(.45, .06, 2.4, 0x8a5a36, 0, 1.88, 0));
  for (let k = 0; k < 3; k++) { shelf.add(B.box(.42, .05, 2.3, 0x6b4a2e, .03, .35 + k * .55, 0)); for (let i = 0; i < 9; i++) { if (k === 1 && i > 5) continue; const bk = B.box(.3, .32 + (i % 3) * .05, .14, [0xd9302b, 0x2f6fd0, 0xf2c230, 0x3fa34d, 0x8a63d2][(i + k) % 5], .05, .55 + k * .55 + (i % 3) * .025, -1 + i * .2); shelf.add(bk); } }
  add(shelf, cx0 + .4, 13); solid(cx0, 11.7, cx0 + .7, 14.3);
  const globe = new THREE.Group(); globe.add(B.cyl(.12, .16, .06, 0x6b4a2e, 10)); globe.add(B.cyl(.015, .015, .2, 0xd8b04a, 5)); globe.children[1].position.y = .1; const gl = B.sphere(.2, B.mat(0x2f8ee0, { flat: false, r: .4 }), 16, 12); gl.position.y = .32; globe.add(gl);
  for (let i = 0; i < 6; i++) { const land = B.sphere(.07, B.mat(0x74b04a, { flat: false }), 6, 4); const a = i * 1.1; land.position.set(Math.cos(a) * .17, .32 + Math.sin(i * 2.3) * .1, Math.sin(a) * .17); land.scale.set(1, .7, 1); globe.add(land); }
  add(globe, cx0 + .4, 13.9, 0, 1.92); W.anim.push(t => (gl.rotation.y = t * .3));
  ia('c_globe', 'thing', globe, cx0 + .9, 13.9, { h: 2.3, r: 2.4 });
  const ruler = new THREE.Group(); ruler.add(B.box(.05, .06, .9, 0xe8c56a)); for (let i = 0; i < 9; i++) ruler.add(B.box(.052, .02, .01, 0x5a3b1a, 0, .03, -.4 + i * .1));
  add(ruler, cx0 + .45, 13.6, 0, .96); ia('ruler', 'quest', ruler, cx0 + 1, 13.6, { h: 1.4, r: 2.2 });
  // bàn học sinh (Kai và Zoe ngồi học)
  const desk = (x, z, chairC = 0x2f6fd0) => { add(B.table(1.0, .6, 0xe0b071), x, z); add(B.chair(chairC), x, z - .78); solid(x - .55, z - .35, x + .55, z + .35); };
  for (const x of [-21.4, -18.4, -15.4]) { desk(x, 11.8); desk(x, 14.6, 0xe8743b); }
  P('kai', { skin: 0x8a5a3a, hair: 0x15110f, style: 'curly', shirt: 0x3fa34d, pants: 0x34495e, h: 1.36, sleeve: 'short' }, -21.4, 11.0, 0, 'sit');
  P('zoe', { skin: 0xf3d2bd, hair: 0xe0b860, style: 'long', shirt: 0xf28bb3, skirt: 0x2b3a55, h: 1.34, sleeve: 'short' }, -15.4, 13.8, 0, 'sit');
  W.npcs.kai.obj.position.y = .03; W.npcs.zoe.obj.position.y = .03;
  const crayBox = new THREE.Group(); crayBox.add(B.box(.24, .08, .16, 0xf2c230, 0, .04, 0)); [0xd9302b, 0x2f6fd0, 0x3fa34d, 0x8a63d2, 0xe8743b].forEach((cc, i) => crayBox.add(B.cyl(.012, .012, .12, cc, 5)) && crayBox.children[crayBox.children.length - 1].position.set(-.08 + i * .04, .1, 0));
  add(crayBox, -21.2, 11.9, .3, .78);
  for (const [x, z] of [[-18.4, 11.8], [-15.4, 14.6], [-21.4, 14.6]]) { const nb = B.box(.3, .03, .22, [0x3fa34d, 0x2f6fd0, 0xd9302b][Math.abs(x | 0) % 3], 0, 0, 0); nb.position.set(x, .785, z); scene.add(nb); }
  const zoePen = B.cyl(.012, .012, .16, 0x2f6fd0, 6); zoePen.rotation.z = Math.PI / 2; zoePen.position.set(-15.3, .79, 14.5); scene.add(zoePen);
  // trang trí trong lớp
  const poster = (x, z, ry, lines, bg) => { const p = B.panel(1.3, .9, B.textTex(lines, { bg, w: 400, h: 277, fs: 70 })); p.position.set(x, 2.1, z); p.rotation.y = ry; scene.add(p); };
  poster(cx0 + .14, 10.2, Math.PI / 2, ['ABC', 'abc'], '#e8743b'); poster(cx0 + .14, 16.4, Math.PI / 2, ['1 2 3', 'one two three'], '#3fa34d');
  const wclock = B.panel(.6, .6, clockTex); wclock.position.set(-14.4, 2.6, cz1 - .14); wclock.rotation.y = Math.PI; scene.add(wclock);
  add(B.plant(), cx1 - .6, cz1 - .6); add(B.plant(), cx0 + .6, cz0 + .6); add(B.rug(3, 2, 0x5b8def), -18.4, 16.6);
  for (const [x, z] of [[-20.5, 12], [-16, 12], [-18, 15.6]]) { const l = new THREE.PointLight(0xfff2d8, 5, 9, 1.2); l.position.set(x, 2.9, z); scene.add(l); add(B.box(1.2, .06, .3, B.mat(0xfffbe8, { e: 0xfff2c4, ei: 1 }), x, z, 0, HH - .05)); }
  W.insideHouse = (x, z) => x > cx0 && x < cx1 && z > cz0 && z < cz1;

  // ---------- cây sồi lớn (Lucy đọc sách) ----------
  const oak = new THREE.Group();
  const trunk = B.cyl(.55, .85, 4, 0x6b4a2e, 9); trunk.position.y = 2; oak.add(trunk);
  for (const [a, l] of [[.6, 2.4], [2.4, 2.2], [4.2, 2.6]]) { const br = B.cyl(.18, .3, l, 0x6b4a2e, 6); br.position.set(Math.cos(a) * .9, 4.2, Math.sin(a) * .9); br.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); oak.add(br); }
  const oakG = [0x4f8c36, 0x5f9e3f, 0x3f7a2e, 0x74b04a];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = i < 6 ? 2.4 : 1.4; const b = B.ball(1.5 + (i % 3) * .35, oakG[i % 4], 1); b.position.set(Math.cos(a) * r, 5.2 + (i % 4) * .55 + (i < 6 ? 0 : 1), Math.sin(a) * r); oak.add(b); }
  add(oak, -4.4, 12.2); round(-4.4, 12.2, 1);
  ia('c_oak', 'thing', oak, -4.4, 12.2, { h: 4, r: 4.4 });
  add(B.bench(), -4.4, 15.4, Math.PI); solid(-5.4, 15, -3.4, 15.8);
  P('lucy', { skin: 0xf3dcc4, hair: 0x15110f, style: 'braids', shirt: 0xf2c230, pants: 0x34495e, glasses: 0x8a6a2a, h: 1.4 }, -2.4, 13.2, -Math.PI * .7);
  const lbook = B.box(.22, .28, .05, 0x8a5a36); lbook.rotation.x = -.5; hold('lucy', lbook, 0, .86, .22);
  for (let i = 0; i < 5; i++) { const ac = B.sphere(.06, 0x8a6a3a, 6, 5); ac.position.set(-4.4 + Math.cos(i * 1.3) * 2.6, .06, 12.2 + Math.sin(i * 1.3) * 2.6); scene.add(ac); }

  // ---------- sân chơi ----------
  const play = new THREE.Group();
  play.add(B.box(2, .15, 2, 0xd9302b, 0, 1.6, 0)); for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) play.add(B.box(.12, 2.6, .12, 0x2f6fd0, x, 1.3, z));
  const pr = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1, 4), B.mat(0xd9302b)); pr.rotation.y = Math.PI / 4; pr.position.y = 3.1; play.add(pr);
  const slide = B.box(.8, .08, 3, 0xf2c230, 0, .85, 2.3); slide.rotation.x = .55; play.add(slide);
  for (let i = 0; i < 5; i++) play.add(B.box(.8, .06, .2, 0x2f6fd0, 0, .3 + i * .3, -1.2 - i * .02));
  const sw = new THREE.Group(); for (const s of [-1, 1]) { const l = B.box(.1, 2.6, .1, 0xd9302b, s * 1.6, 1.3, 0); sw.add(l); } sw.add(B.box(3.4, .1, .1, 0xd9302b, 0, 2.6, 0));
  const seats = [-.7, .7].map(x => { const g = new THREE.Group(); g.position.set(x, 2.6, 0); for (const s of [-1, 1]) g.add(B.box(.02, 2, .02, 0x555555, s * .22, -1, 0)); g.add(B.box(.5, .05, .22, 0x2f6fd0, 0, -2, 0)); sw.add(g); return g; });
  sw.position.set(4, 0, 0); play.add(sw);
  W.anim.push(t => seats.forEach((s, i) => (s.rotation.x = Math.sin(t * 1.6 + i * 2) * .35)));
  add(play, 3, 18.4); solid(1.6, 16.9, 4.4, 21.4); solid(5.2, 17.6, 8.8, 18.8);
  flat(10, 6.4, cvTex(64, 64, (g) => { g.fillStyle = '#e8cf9a'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(150,110,60,${Math.random() * .3})`; g.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); } }, [4, 3]), 5, 18.6, .055);
  ia('c_slide', 'thing', play, 4, 16.8, { h: 2.5, r: 3.6 });

  // ---------- sân bóng (Tom) ----------
  const field = cvTex(512, 384, (g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#4f9a3a' : '#5aa844'; g.fillRect(i * 64, 0, 64, 384); }
    g.strokeStyle = '#fdfdf6'; g.lineWidth = 6; g.strokeRect(16, 16, 480, 352); g.beginPath(); g.moveTo(256, 16); g.lineTo(256, 368); g.stroke();
    g.beginPath(); g.arc(256, 192, 52, 0, 7); g.stroke(); g.strokeRect(16, 112, 64, 160); g.strokeRect(432, 112, 64, 160);
  });
  flat(22, 16, field, 23, 14.2, .07);
  const goal = (x, s) => { const g = new THREE.Group(); for (const z of [-1.8, 1.8]) g.add(B.box(.1, 1.8, .1, 0xffffff, 0, .9, z)); g.add(B.box(.1, .1, 3.7, 0xffffff, 0, 1.8, 0)); const net = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25, side: THREE.DoubleSide })); net.rotation.y = Math.PI / 2; net.position.set(s * .8, .9, 0); g.add(net); g.position.set(x, 0, 14.2); scene.add(g); solid(x - .1, 12.3, x + .1, 12.5); solid(x - .1, 15.9, x + .1, 16.1); };
  goal(12.8, -1); goal(33.2, 1);
  const fieldS = add(B.signPost(['Football field'], { w: 1.7, h: .5, y: 1.6, bg: '#3fa34d' }), 11, 5.4, -.4); round(11, 5.4, .25);
  ia('c_field', 'sign', fieldS, 11, 5.4, { h: 2 });
  add(B.bench(), 22, 5, 0); solid(21, 4.6, 23, 5.4);
  const boots = new THREE.Group(); for (const s of [-1, 1]) { const b = new THREE.Group(); b.add(B.box(.12, .1, .28, 0x1e2a32, 0, .05, 0)); b.add(B.box(.13, .02, .2, 0xffffff, 0, .08, -.02)); b.add(B.box(.11, .03, .26, 0xf2c230, 0, -.01, 0)); b.position.x = s * .1; b.rotation.y = s * .2; boots.add(b); }
  add(boots, 21.6, 4.85, .4, .53); ia('boots', 'quest', boots, 21.6, 5.4, { h: 1, r: 2.4 });
  P('tom', { skin: 0xf3d2bd, hair: 0xe0b860, style: 'curly', shirt: 0xb83a2e, pants: 0xf6efe2, shoes: 0x1e2a32, h: 1.62, sleeve: 'short' }, 10.4, 9.4, -Math.PI / 2);
  const tball = B.sphere(.12, B.mat(0xffffff, { flat: false }), 12, 10); tball.position.set(10.9, .12, 9.9); scene.add(tball);
  // học sinh đá bóng trên sân
  const ballG = B.sphere(.13, B.mat(0xffffff, { flat: false }), 12, 10); scene.add(ballG);
  const kids = [
    { look: { skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0x2f6fd0, pants: 0x1e2a32, h: 1.4, sleeve: 'short' }, path: t => [23 + Math.cos(t) * 6, 14.2 + Math.sin(t * 2) * 3.2], sp: .5 },
    { look: { skin: 0xf3d2bd, hair: 0x8a5a36, style: 'long', shirt: 0xd9302b, pants: 0x1e2a32, h: 1.38, sleeve: 'short' }, path: t => [23 + Math.cos(t + 2.4) * 5.5, 14.2 + Math.sin(t * 1.4 + 1) * 4], sp: .45 },
    { look: { skin: 0xd9a77f, hair: 0x2a1a12, style: 'curly', shirt: 0xf2c230, pants: 0x1e2a32, h: 1.42, sleeve: 'short' }, path: t => [23 + Math.cos(-t + 1) * 4.5, 14.2 + Math.sin(-t + 1) * 3], sp: .55 },
    { look: { skin: 0xf3dcc4, hair: 0x15110f, style: 'bun', shirt: 0x8a63d2, skirt: 0x2b3a55, h: 1.5 }, line: [-28, 1.4, 26, 1.4], sp: .7 },
    { look: { skin: 0xc98e6a, hair: 0x2a1a12, style: 'short', shirt: 0x3fa34d, pants: 0x34495e, h: 1.52 }, line: [20, -1.4, -26, -1.4], sp: .8 },
  ].map(w => ({ ...w, p: add(B.person(w.look), 0, 0), ph: Math.random() * 6, u: Math.random() * 6 }));
  kids.slice(3).forEach(w => w.p.userData.rig.torso.add(B.box(.3, .36, .14, [0xd9302b, 0x2f6fd0][Math.random() * 2 | 0], 0, .35, -.22)));
  W.anim.push((t, dt) => kids.forEach((w, i) => {
    let x, z, dir;
    if (w.path) { w.u += dt * w.sp; [x, z] = w.path(w.u); const [x2, z2] = w.path(w.u + .01); dir = Math.atan2(x2 - x, z2 - z); }
    else { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = (w.u % 2), f = k < 1 ? k : 2 - k; x = x0 + (x1 - x0) * f; z = z0 + (z1 - z0) * f; dir = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); }
    w.p.position.set(x, 0, z); let a = dir - w.p.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); w.p.rotation.y += a * Math.min(1, dt * 6);
    B.animPerson(w.p, t * (w.path ? 1.6 : 1), 'walk', w.ph);
    if (i === 0) { ballG.position.set(x + Math.sin(dir) * .5, .13, z + Math.cos(dir) * .5); ballG.rotation.x += dt * 6; }
  }));

  // ---------- giá xe đạp, bác bảo vệ, Max ----------
  const bikes = new THREE.Group(); bikes.add(B.box(4.2, .08, .08, 0x9aa3a8, 0, .5, 0)); for (let i = 0; i < 4; i++) { const b = B.bicycle([0x2a9d8f, 0xd9302b, 0xf2c230, 0x2f6fd0][i]); b.rotation.y = Math.PI / 2; b.position.x = -1.5 + i * 1; bikes.add(b); }
  add(bikes, -25, -5.6); solid(-27.2, -6.4, -22.8, -4.8);
  ia('c_bike', 'thing', bikes, -25, -4.6, { h: 1.2, r: 2.8 });
  const booth = add(B.house({ w: 2.6, d: 2.4, h: 2.4, wall: 0xf3e3c3, roof: 0x2f4f6a, door: 0x2f6fd0, chimney: false, wins: [] , rh: 1 }), -27, 8, Math.PI / 2); solid(-28.5, 6.6, -25.5, 9.4);
  P('grey', { skin: 0xe9bf9b, hair: 0x9a9a9a, style: 'short', shirt: 0x5a6b7a, pants: 0x34495e, mustache: true, hat: 0x34495e, hatType: 'cap', h: 1.74 }, -25.4, 4.4, Math.PI / 2);
  P('max', { skin: 0xf1d2b0, hair: 0x5a3b22, style: 'short', shirt: 0xe8743b, pants: 0x34495e, h: 1.42, sleeve: 'short' }, -8, 2.6, Math.PI);
  const guitar = new THREE.Group(); guitar.add(B.sphere(.16, 0xc98e45, 10, 8)); guitar.children[0].scale.set(1, 1.2, .4); guitar.add(B.box(.05, .45, .03, 0x6b3a1e, 0, .38, 0)); guitar.rotation.z = .9; hold('max', guitar, .05, .9, .2);

  // ---------- cây, bụi, đèn quanh trường ----------
  const kinds = ['green', 'yellow', 'orange', 'red'];
  for (const [x, z, k] of [[-27, -18, 0], [-27, -25, 1], [-16, -26, 0], [-14, -17, 2], [22, -6, 0], [30, -8, 3], [33, -14, 0], [33, 2, 1], [-27, 20, 2], [-10, 21.5, 0], [10, 22, 3], [-8, 8, 1]]) { add(B.tree(kinds[k], 1), x, z, Math.random() * 6); round(x, z, .5); }
  for (let i = 0; i < 9; i++) { add(B.bush(0x4f8c36, .9), -10 + i * 3, -16.6); }
  for (const x of [-22, -8, 12, 26]) { add(B.lampPost(), x, -2.2, Math.PI); round(x, -2.2, .2); }
  for (const x of [-14, 0, 18]) { add(B.lampPost(), x, 2.2, 0); round(x, 2.2, .2); }

  // ---------- phố xa, núi, cỏ, mây ----------
  const hcols = [0xf4a7b9, 0x8fb8e0, 0xf3efe6, 0xf2c94c, 0x9fd8cf, 0xe8dcc6];
  for (let i = 0; i < 7; i++) add(B.house({ w: 8, d: 7, wall: hcols[i % 6], roof: [0x8a3b4a, 0x3b4a6b, 0x5a6b4a][i % 3], door: 0xfdf6ea }), -34 + i * 11, 32, Math.PI);
  for (let i = 0; i < 140; i++) {
    let x, z; do { x = (Math.random() - .5) * 220; z = (Math.random() - .5) * 160; } while (x > -50 && x < 40 && z > -32 && z < 30);
    add(B.tree(Math.random() < .5 ? 'pine' : kinds[i % 4], 1 + Math.random() * .9), x, z, Math.random() * 6, Math.max(0, Math.max(x - 40, -48 - x, z - 28, -31 - z) * .14));
  }
  add(B.mountains());
  const avoid = (x, z) => Math.abs(z) < 2 || (x > -13 && x < 21 && z > -27 && z < -4) || (x > -25 && x < -11 && z > 7 && z < 19) || (x > 11.5 && x < 34.5 && z > 5.8 && z < 22.6) || (x > -27 && x < -15 && z > -14 && z < -6) || (x > 0 && x < 10 && z > 15 && z < 22) || (x > 20 && x < 32 && z > -27 && z < -10) || (x < -30 && Math.abs(z) < 6.6) || (Math.abs(x - 4) < 2 && z > -4 && z < 0) || (Math.abs(x + 18.7) < 2 && z > 0 && z < 8);
  const grass = B.grassField(Q.mobile ? 3000 : 7000, [-47, -29, 37, 25], avoid); scene.add(grass);
  W.anim.push(t => (grass.userData.U.t.value = t));
  const lf = B.leaves(Q.mobile ? 50 : 100, { x: -4, z: 12 }, 16); scene.add(lf);
  W.anim.push((t, dt, pl) => lf.userData.update(dt, t, pl.x, pl.z));
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 50 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.2; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .12; ring.visible = false; scene.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; ring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); ring.visible = !!e; if (e) ring.position.set(e.x, .12, e.z); };
  W.anim.push(t => { ring.material.opacity = .55 + Math.sin(t * 4) * .3; ring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };

  // vật nhiệm vụ: tìm thấy thì cất đi
  const QUEST = { supplies: ['ruler'], subjects: ['boots', 'paints', 'scibook'] };
  W.found = id => { if (['ruler', 'boots', 'paints', 'scibook'].includes(id)) W.show(id, false); return null; };
  // khớp cảnh với tiến trình (khi tải lại game)
  W.sync = TS => {
    for (const [tid, ids] of Object.entries(QUEST)) { const s = TS(tid); ids.forEach((id, i) => { if (s.stage === 'done' || (s.stage === 'quest' && s.step > i)) W.show(id, false); }); }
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
  for (const [x, z] of [[0, -4.6], [20, 2.4]]) { add(B.bin(0x2f6fd0), x, z); round(x, z, .35); }
  add(B.birdHouse(), -28, -15); round(-28, -15, .2);
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -37, 2.2, 2.4, 3.6], ['path', -18.7, 3.4, .7], ['bin', 0, -4.6, 1.2, 2.6], ['tower', -2, -11.6, 3.2, 3.2], ['roof', -11.4, 7, 3.6, 3], ['goal', 12.8, 12, 2.2, 3], ['football', 10.9, 9.9, .6, 2.6], ['birdhouse', -28, -14.4, 2.2, 3], ['flowers', -24, -12, 1, 3], ['mountain', 30, -2, 3]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
