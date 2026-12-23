// Vùng 10 · Office Tower: toà tháp kính Maple Tower. Tầng trệt x -34..34, z -10..20. Trục: x hướng đông, z hướng nam.
// Phía bắc: đường ô tô (z ≈ -26) có xe buýt, quảng trường có đài phun nước (z -21..-10). Toà tháp cao vút phía trên tầng trệt.
// Sảnh (z -10..-1): cửa xoay, quầy lễ tân giữa, thang máy + buồng gọi điện phía tây, ghế chờ phía đông, cổng soát thẻ ở z = -1.
// Tầng văn phòng mở (z -1..20): phòng họp kính (tây), các cụm bàn (giữa), máy in + bếp nhỏ (đông), phòng giám đốc (đông nam).
import * as THREE from 'three';
import * as B from './build.js';

export function buildOffice(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-38, -29, 38, 19.6], spawn: { x: -20, z: -21.2, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const label = (t, w, h, bg = '#24345a', fg = '#fff', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  const noShadow = o => { o.traverse(m => { m.castShadow = false; }); return o; };
  const HX = 34, HN = -10, HS = 20, ROOF = 5;
  const TX = 20, TZ0 = -7, TZ1 = 17, TOP = 70;
  const steel = B.mat(0x5a6470, { m: .5, r: .4 });
  const white = 0xf4f4f2;

  // ---------- nền: cỏ, đường ô tô, vỉa hè, quảng trường ----------
  const gG = new THREE.PlaneGeometry(460, 460, 80, 80); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let y = 0; if (z > 70) y = Math.min((z - 70) * .3, 18) * (.6 + Math.random() * .5); pos.setY(i, y); c.setHSL(.26 + Math.random() * .04, .42, .42 + Math.random() * .06); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  slab(200, 8, 0, -26); slab(120, 40, 0, -66);
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  for (let x = -98; x < 98; x += 5) line(2.4, .14, x, -26.9);
  for (let i = 0; i < 7; i++) line(.45, 2.6, 8 + i * .8, -26, 0xfafafa);
  line(9, .12, -27, -22.2, 0xf2c230);
  const paveTex = (rep, h = 35) => cvTex(256, 256, (g) => { g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${h},${6 + Math.random() * 6}%,${70 + Math.random() * 8}%)`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, rep);
  flat(120, 2, paveTex([40, 1]), 0, -21, .05);
  add(B.box(120, .16, .3, 0xcfc8bc, 0, .08, -22));
  flat(76, 10.4, paveTex([16, 2.2], 210), 0, -15.4, .052);
  // lối đi quanh hai bên toà nhà
  for (const s of [-1, 1]) flat(4, 30, paveTex([1, 8]), s * 36, 5, .05);

  // ---------- tầng trệt: sàn, vách kính, mái ----------
  const tileTex = cvTex(256, 256, (g) => { g.fillStyle = '#e9e7e2'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(40,${6 + Math.random() * 5}%,${84 + Math.random() * 7}%)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } }, [17, 2.4]);
  flat(HX * 2, 9, tileTex, 0, -5.5, .055);
  const carpetTex = cvTex(256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(215,${12 + Math.random() * 6}%,${54 + Math.random() * 6}%)`; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x * 64 + k * 10 + 4, y * 64 + 4); g.lineTo(x * 64 + k * 10 + 4, y * 64 + 60); g.stroke(); } } }, [17, 5.25]);
  flat(HX * 2, 21, carpetTex, 0, 9.5, .056);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe9f5, transparent: true, opacity: .2, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
  const glassWall = (x0, z0, x1, z1, gaps = [], H = ROOF, step = 4) => {
    const L = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0;
    const segs = []; let a = 0; for (const [g0, g1] of gaps) { segs.push([a, g0]); a = g1; } segs.push([a, L]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .05) continue; const m = (s0 + s1) / 2, w = s1 - s0;
      const gl = new THREE.Mesh(new THREE.BoxGeometry(along ? w : .06, H - .2, along ? .06 : w), glassM);
      gl.position.set(along ? x0 + m : x0, (H - .2) / 2, along ? z0 : z0 + m); scene.add(gl);
      if (along) solid(x0 + s0, z0 - .2, x0 + s1, z0 + .2); else solid(x0 - .2, z0 + s0, x0 + .2, z0 + s1); }
    for (let t = 0; t <= L + .01; t += step) { const p = B.box(.12, H, .12, steel, along ? x0 + t : x0, H / 2, along ? z0 : z0 + t); scene.add(p); }
    for (const [g0, g1] of gaps) for (const g of [g0, g1]) scene.add(B.box(.12, H, .12, steel, along ? x0 + g : x0, H / 2, along ? z0 : z0 + g));
    const b = B.box(along ? L : .1, .1, along ? .1 : L, steel, along ? x0 + L / 2 : x0, H - .1, along ? z0 : z0 + L / 2); scene.add(b);
    if (H > 3) { const b2 = B.box(along ? L : .1, .06, along ? .1 : L, steel, along ? x0 + L / 2 : x0, .08, along ? z0 : z0 + L / 2); scene.add(b2); }
  };
  // vách bắc: cửa phụ x -6..-4 và 4..6, cửa xoay ở giữa
  glassWall(-HX, HN, HX, HN, [[28, 30], [32.4, 35.6], [38, 40]]);
  glassWall(-HX, HS, HX, HS);
  glassWall(-HX, HN, -HX, HS); glassWall(HX, HN, HX, HS);
  // mái tầng trệt (tấm phẳng, không đổ bóng), đèn trần
  const roof = B.box(HX * 2 + 3, .5, HS - HN + 3, B.mat(white, { e: 0xd8d8d0, ei: .45 }), 0, ROOF + .25, (HS + HN) / 2 - .4); roof.castShadow = false; roof.receiveShadow = false; scene.add(roof);
  for (let x = -30; x <= 30; x += 6) for (let z = -7; z <= 18; z += 5) { const l = B.box(2.4, .05, .7, B.mat(0xffffff, { e: 0xfff6de, ei: .9 }), x, ROOF - .03, z); l.castShadow = false; scene.add(l); }
  // vành mái phía bắc có tên toà nhà
  add(noShadow(B.box(HX * 2 + 3, 1.2, .3, 0x24345a, 0, ROOF + .6, HN - 1.85)));
  const towerS = B.panel(9, 1.05, B.textTex(['MAPLE TOWER', 'Offices'], { bg: '#24345a', fg: '#ffffff', w: 1200, h: 140, fs: 74, border: false }));
  towerS.position.set(0, ROOF + .6, HN - 2.02); towerS.rotation.y = Math.PI; scene.add(towerS);
  ia('of_x_tower', 'sign', towerS, -3.4, -12.8, { h: 6.2, r: 3.4 });

  // ---------- toà tháp cao phía trên ----------
  const tower = new THREE.Group();
  const tGlass = B.mat(0x6f9fc8, { m: .55, r: .18 });
  const shaftM = B.box(TX * 2, TOP - ROOF - .5, TZ1 - TZ0, tGlass, 0, (TOP + ROOF + .5) / 2, (TZ0 + TZ1) / 2); tower.add(shaftM);
  for (let y = ROOF + 3.4; y < TOP - 1; y += 3.4) tower.add(B.box(TX * 2 + .3, .32, TZ1 - TZ0 + .3, 0xe8ecef, 0, y, (TZ0 + TZ1) / 2));
  for (let x = -TX; x <= TX + .01; x += 2.5) for (const z of [TZ0 - .08, TZ1 + .08]) tower.add(B.box(.14, TOP - ROOF, .14, 0xdfe3e6, x, (TOP + ROOF) / 2, z));
  for (let z = TZ0; z <= TZ1 + .01; z += 2.4) for (const x of [-TX - .08, TX + .08]) tower.add(B.box(.14, TOP - ROOF, .14, 0xdfe3e6, x, (TOP + ROOF) / 2, z));
  tower.add(B.box(TX * 2 - 6, 4, TZ1 - TZ0 - 6, 0x5a6b7a, 0, TOP + 2, (TZ0 + TZ1) / 2));
  tower.add(B.box(.3, 10, .3, 0xb8bec4, 4, TOP + 9, 5));
  const beacon = B.sphere(.35, B.mat(0xff4a3a, { e: 0xff2a1a, ei: 1.4 }), 8, 6); beacon.position.set(4, TOP + 14.2, 5); tower.add(beacon);
  W.anim.push(t => (beacon.visible = Math.sin(t * 3) > 0));
  const topS = B.panel(16, 2.4, B.textTex(['MAPLE TOWER'], { bg: '#24345a', fg: '#ffffff', w: 1200, h: 180, fs: 120, border: false })); topS.position.set(0, TOP - 3.6, TZ0 - .2); topS.rotation.y = Math.PI; tower.add(topS);
  noShadow(tower); scene.add(tower);
  // người lau kính trên giàn treo (chạy lên xuống mặt bắc)
  const gond = new THREE.Group(); gond.add(B.box(4.2, .18, .9, 0xf2c230, 0, 0, 0)); for (const s of [-1, 1]) gond.add(B.box(.08, 1.1, .9, 0x5a6470, s * 2.05, .55, 0)); gond.add(B.box(4.2, .08, .08, 0x5a6470, 0, 1.1, -.42));
  const cleaner = B.person({ skin: 0xc99a74, hair: 0x2a1a12, style: 'short', shirt: 0x2f7fd0, pants: 0x2f7fd0, hat: 0xf2c230, hatType: 'cap', h: 1.74 }); cleaner.position.set(.6, .09, -.05); cleaner.rotation.y = Math.PI; gond.add(cleaner);
  const squeegee = B.box(.5, .06, .06, 0x2a2a2a); squeegee.position.set(0, -.5, .06); cleaner.userData.rig.arms[1].add(squeegee);
  const cables = [-1.9, 1.9].map(x => { const cb = B.box(.03, 1, .03, 0x2a2a2a); cb.position.x = x; gond.add(cb); return cb; });
  noShadow(gond); add(gond, 6, TZ0 - .7);
  W.anim.push(t => { const k = (Math.sin(t * .05) * .5 + .5); const y = 8 + k * (TOP - 16); gond.position.y = y; gond.position.x = 6 + Math.sin(t * .021) * 10; cables.forEach(cb => { const h = TOP - y; cb.scale.y = h; cb.position.y = h / 2; }); B.animPerson(cleaner, t, 'talk', 1); });

  // ---------- quảng trường: đài phun nước, ghế, cây, cờ, giá xe đạp ----------
  const fount = add(B.fountain(), 0, -16.4); round(0, -16.4, 2.7); W.anim.push(t => fount.userData.update(t));
  ia('of_x_fountain', 'thing', fount, 0, -19.9, { h: 1.4, r: 3.2, en: 'fountain' });
  for (const s of [-1, 1]) { add(B.bench(), s * 6.4, -16.4, -s * Math.PI / 2); solid(s * 6.4 - .4, -17.4, s * 6.4 + .4, -15.4); }
  const planter = (x, z) => { add(B.box(2.2, .6, 2.2, 0xb8b0a2, x, .3, z)); add(B.box(2, .05, 2, 0x5a3b22, x, .62, z)); add(B.tree('green', 1.05), x, z, Math.random() * 6, .6); solid(x - 1.1, z - 1.1, x + 1.1, z + 1.1); };
  planter(-16, -17.6); planter(16, -17.6); planter(-27, -14.2); planter(27, -14.2);
  for (const [x, z] of [[-11, -20.4], [11, -20.4], [-31, -20.4], [31, -20.4]]) { add(B.lampPost(), x, z); round(x, z, .2); }
  const flags = [0x3fa34d, 0x2f7fd0, 0xf2c230].map((cc, i) => { const f = add(B.flagPole(cc), 19 + i * 3, -20.2); round(19 + i * 3, -20.2, .2); return f; });
  W.anim.push(t => flags.forEach((fp, i) => { const f = fp.userData.flag, p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k); p.setZ(k, Math.sin(x * 3 - t * 4 - i) * .12 * (x + .8)); } p.needsUpdate = true; }));
  // giá để xe đạp
  const rack = new THREE.Group(); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.4, .03, 6, 14, Math.PI), steel); r.position.set(-1.2 + i * .8, 0, 0); r.rotation.y = Math.PI / 2; rack.add(B.sh(r)); }
  add(rack, -13.4, -11.6); for (const x of [-14.6, -13]) add(B.bicycle([0xd9302b, 0x2a9d8f][x < -14 ? 0 : 1]), x, -11.6, Math.PI / 2); solid(-15.2, -12.4, -11.8, -10.8);
  // camera an ninh trên vành mái
  const camera = (x, y, z, ry) => { const g = new THREE.Group(); g.add(B.box(.12, .3, .12, 0xdfe3e6, 0, .15, 0)); const b = B.box(.22, .2, .46, 0xfafafa, 0, 0, .2); b.rotation.x = .35; g.add(b); g.add(B.box(.14, .14, .02, 0x1e2a32, 0, -.08, .43)); g.position.set(x, y, z); g.rotation.set(Math.PI, ry, 0); scene.add(g); return g; };
  const cam1 = camera(-9, ROOF - .1, HN - 1.6, Math.PI); const cam2 = camera(-10, ROOF - .1, -9.4, 0);
  W.anim.push(t => { cam1.rotation.y = Math.PI + Math.sin(t * .5) * .5; cam2.rotation.y = Math.sin(t * .4 + 1) * .6; });

  // ---------- sảnh: cửa xoay, lễ tân, thang máy, buồng gọi điện, ghế chờ ----------
  const rev = new THREE.Group(); const hous = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 2.6, 24, 1, true), glassM); hous.position.y = 1.3; rev.add(hous);
  rev.add(B.cyl(1.7, 1.7, .2, steel, 24)); rev.children[1].position.y = 2.7;
  const wings = new THREE.Group(); for (let i = 0; i < 4; i++) { const w = B.box(1.45, 2.3, .05, glassM); w.position.x = .75; const p = new THREE.Group(); p.add(w); p.rotation.y = i * Math.PI / 2; w.position.y = 1.2; wings.add(p); } wings.add(B.cyl(.08, .08, 2.5, steel, 8)); wings.children[4].position.y = 1.25; rev.add(wings);
  add(rev, 0, HN); round(0, HN, 1.7); W.anim.push(t => (wings.rotation.y = t * .6));
  for (const x of [-5, 5]) { add(B.box(2, .05, 1.2, 0x2a2f36, x, .07, HN - .2)); }
  // quầy lễ tân
  const rec = new THREE.Group(); rec.add(B.box(5.2, 1.1, .9, 0xfdf6ea, 0, .55, 0)); rec.add(B.box(5.3, .06, 1, 0xb07a48, 0, 1.13, 0));
  for (const x of [-1.2, 1.2]) { rec.add(B.box(.5, .32, .04, 0x1e2a32, x, 1.4, .1)); rec.add(B.box(.46, .28, .02, B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .5 }), x, 1.4, .13)); }
  const dphone = new THREE.Group(); dphone.add(B.box(.24, .06, .2, 0x2a2f36, 0, 0, 0)); dphone.add(B.box(.24, .05, .07, 0x1e2a32, 0, .05, -.06)); dphone.position.set(.4, 1.19, .1); rec.add(dphone);
  const recS = B.panel(2.6, .44, B.textTex(['RECEPTION'], { bg: '#24345a', w: 620, h: 100, fs: 66, border: false })); recS.position.set(0, .7, -.46); recS.rotation.y = Math.PI; rec.add(recS);
  add(rec, 0, -5.8); solid(-2.65, -6.3, 2.65, -5.3);
  add(B.plant(), -3.4, -5.8).scale.setScalar(1.3); round(-3.4, -5.8, .4);
  // biển công ty treo phía trên cổng soát thẻ
  const bdS = label('BAY DESIGN · Ground floor', 7, .8, '#3fa34d'); bdS.position.set(0, 3.9, -1.15); bdS.rotation.y = Math.PI; scene.add(bdS); for (const s of [-1, 1]) add(B.box(.04, 1.1, .04, steel, s * 3.2, 4.4, -1.15));
  // sơ đồ toà nhà (biển đứng cạnh cửa)
  const dirG = new THREE.Group(); dirG.add(B.box(1.5, 2.3, .22, 0x24345a, 0, 1.15, 0));
  const dirS = B.panel(1.36, 1.7, B.textTex(['DIRECTORY', 'Ground floor:', 'Reception, Bay Design', 'Floors 2–30: Offices', 'Lifts on the right'], { bg: '#24345a', w: 400, h: 500, fs: 64, border: false })); dirS.position.set(0, 1.3, -.12); dirS.rotation.y = Math.PI; dirG.add(dirS);
  add(dirG, -8.6, -8.2); solid(-9.4, -8.35, -7.8, -8.05); ia('of_x_directory', 'sign', dirS, -7, -8.8, { h: 1.6, r: 2.4 });
  // thang máy: khối lõi đá, ba cửa thang, đèn báo tầng
  add(B.box(5, ROOF, 7.2, 0xd8d2c8, -31.5, ROOF / 2, -6)).castShadow = false; solid(-34, -9.6, -29, -2.4);
  const liftLights = [];
  for (const z of [-8, -6, -4]) { const g = new THREE.Group(); g.add(B.box(.06, 2.5, 1.5, 0x3a3f46, 0, 1.25, 0)); for (const s of [-1, 1]) g.add(B.box(.05, 2.4, .68, B.mat(0xc8ced4, { m: .7, r: .25 }), .04, 1.2, s * .35)); const ll = B.box(.04, .2, .5, B.mat(0x7fe08a, { e: 0x3fa34d, ei: 1 }), .04, 2.8, 0); g.add(ll); liftLights.push(ll); g.add(B.box(.04, .18, .1, 0xdfe3e6, .04, 1.2, .95)); add(g, -28.97, z); }
  W.anim.push(t => liftLights.forEach((l, i) => (l.scale.z = .2 + (Math.sin(t * .9 + i * 2) * .5 + .5) * .8)));
  ia('of_x_lifts', 'thing', liftLights[1], -27.2, -6, { h: 2.8, r: 2.8, en: 'lifts' });
  // buồng gọi điện cạnh thang máy (mở phía đông), điện thoại đổ chuông
  const booth = new THREE.Group(); booth.add(B.box(1.7, .1, 1.7, 0x3a3f46, 0, 2.45, 0)); booth.add(B.box(1.7, .06, 1.7, 0x5a6470, 0, .05, 0));
  for (const [x, z, w, d] of [[0, -.82, 1.7, .05], [0, .82, 1.7, .05], [-.82, 0, .05, 1.7]]) booth.add(B.box(w, 2.4, d, glassM, x, 1.2, z));
  for (const [x, z] of [[-.82, -.82], [-.82, .82], [.82, -.82], [.82, .82]]) booth.add(B.box(.08, 2.45, .08, 0x3a3f46, x, 1.22, z));
  booth.add(B.box(.4, .05, 1.2, 0xb07a48, -.6, 1.0, 0)); booth.add(B.cyl(.2, .2, .06, 0x3fa34d, 12)); booth.children[booth.children.length - 1].position.set(-.1, .6, 0); booth.add(B.box(.05, .55, .05, steel, -.1, .3, 0));
  add(booth, -25.4, -8.6); solid(-26.3, -9.5, -24.55, -9.35); solid(-26.3, -7.85, -24.55, -7.7); solid(-26.3, -9.5, -26.15, -7.7);
  const boothS = B.panel(1.6, .5, B.textTex(['PHONE BOOTH', 'Please speak quietly'], { bg: '#3a3f46', w: 520, h: 160, fs: 60, border: false })); boothS.position.set(-24.52, 2.72, -8.6); boothS.rotation.y = Math.PI / 2; scene.add(boothS);
  ia('of_x_booth', 'sign', boothS, -23, -6.9, { h: 2.9, r: 2.2 });
  const rphone = new THREE.Group(); rphone.add(B.box(.24, .07, .22, 0xd9d4c8, 0, 0, 0)); const rh = B.box(.07, .05, .26, 0x2a2f36, -.06, .06, 0); rphone.add(rh); for (let i = 0; i < 6; i++) rphone.add(B.box(.03, .01, .03, 0x5a6470, .04 + (i % 2) * .05, .04, -.05 + Math.floor(i / 2) * .05));
  add(rphone, -25.8, -8.6, Math.PI / 2, 1.06);
  ia('of_q_ringphone', 'quest', rphone, -24.2, -8.6, { h: 1.3, r: 2, en: 'desk phone' });
  const ringFx = [0, 1].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(.16, .012, 4, 18), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false })); r.rotation.x = Math.PI / 2; r.position.set(-25.8, 1.2, -8.6); scene.add(r); return r; });
  let ringing = false;
  W.anim.push(t => { rphone.rotation.z = ringing ? Math.sin(t * 40) * .06 * (Math.sin(t * 3) > 0 ? 1 : 0) : 0; ringFx.forEach((r, i) => { const k = (t * .8 + i * .5) % 1; r.visible = ringing && Math.sin(t * 3) > 0; r.scale.setScalar(1 + k * 2.2); r.position.y = 1.2 + k * .3; r.material.opacity = .8 * (1 - k); }); });
  // ghế chờ phía đông sảnh
  for (const x of [24, 28.6]) { add(B.sofa(0x3f6fa5), x, -8.8); solid(x - 1.1, -9.3, x + 1.1, -8.3); }
  add(B.table(1.2, .7, 0xdfe3e6), 26.3, -7.2).scale.y = .6; solid(25.7, -7.55, 26.9, -6.85);
  for (const [x, z] of [[20.8, -9.2], [32.8, -9.2], [-20, -9.2], [12, -9.2], [-12, -9.2]]) { add(B.plant(), x, z).scale.setScalar(1.5); round(x, z, .45); }
  // cổng soát thẻ ở z = -1: bốn trụ, cánh kính tự mở khi có người tới gần; vách kính thấp hai bên
  const flaps = [];
  for (const x of [-4.5, -1.5, 1.5, 4.5]) { add(B.box(.3, 1.05, 1.4, 0xdfe3e6, x, .52, -1)); add(B.box(.32, .04, 1.42, 0x2a2f36, x, 1.06, -1)); add(B.box(.05, .1, .1, B.mat(0x7fe08a, { e: 0x3fa34d, ei: 1 }), x, 1.1, -1.5)); solid(x - .15, -1.7, x + .15, -.3); }
  for (const [x0, x1] of [[-4.35, -1.65], [-1.35, 1.35], [1.65, 4.35]]) for (const [hx, s] of [[x0, 1], [x1, -1]]) { const h = new THREE.Group(); const f = B.box(1.2, .8, .04, glassM, s * .62, .75, 0); h.add(f); h.position.set(hx, 0, -1); scene.add(h); flaps.push({ h, s, x: (x0 + x1) / 2, a: 0 }); }
  W.anim.push((t, dt, pl) => flaps.forEach(f => { const near = Math.abs(pl.x - f.x) < 1.5 && Math.abs(pl.z + 1) < 2.6; f.a += ((near ? 1 : 0) - f.a) * Math.min(1, dt * 6); f.h.rotation.y = f.s * f.a * 1.45; }));
  for (const [x0, x1] of [[-HX, -4.65], [4.65, HX]]) { add(B.box(x1 - x0, 1.1, .05, glassM, (x0 + x1) / 2, .55, -1)); add(B.box(x1 - x0, .06, .08, steel, (x0 + x1) / 2, 1.12, -1)); solid(x0, -1.12, x1, -.88); }

  // ---------- phòng họp kính (tây) ----------
  glassWall(-HX, 2, -21, 2, [], ROOF, 3.25); glassWall(-HX, 13, -21, 13, [], ROOF, 3.25);
  glassWall(-21, 2, -21, 13, [[4.5, 6.5]], ROOF, 2.25);
  const mtab = new THREE.Group(); mtab.add(B.box(6, .08, 2, 0xf4f4f2, 0, .78, 0)); for (const s of [-1, 1]) mtab.add(B.box(.12, .74, 1.2, steel, s * 2.4, .38, 0));
  add(mtab, -27.4, 7.5); solid(-30.4, 6.5, -24.4, 8.5);
  const ochair = (x, z, ry, cc = 0x2a2f36) => { const g = new THREE.Group(); g.add(B.box(.5, .08, .5, cc, 0, .46, 0)); g.add(B.box(.5, .55, .06, cc, 0, .8, -.24)); g.add(B.cyl(.03, .03, .4, steel, 6)); g.children[2].position.y = .24; for (let i = 0; i < 5; i++) { const l = B.box(.04, .03, .28, steel, 0, .05, 0); l.geometry.translate(0, 0, .14); l.rotation.y = i * 1.256; g.add(l); } add(g, x, z, ry); return g; };
  for (const x of [-29.6, -28.1, -26.6, -25.1]) { ochair(x, 5.95, 0); ochair(x, 9.05, Math.PI); }
  for (let i = 0; i < 5; i++) { const pp = add(B.box(.21, .01, .3, 0xfdf6ea), -29.4 + i * 1.1, 6.8 + (i % 2) * 1.4, 0, .83); pp.rotation.y = i * .3; }
  // bảng trắng trên tường tây
  const wbTex = cvTex(768, 360, (g) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 768, 360); g.font = '800 44px "Baloo 2", sans-serif'; g.fillStyle = '#2f6fd0'; g.fillText('AGENDA', 30, 60); g.font = '600 32px "Baloo 2", sans-serif'; g.fillStyle = '#2a2f36'; ['1. New project', '2. Client meeting', '3. Coffee break'].forEach((s, i) => g.fillText(s, 40, 120 + i * 52)); g.strokeStyle = '#3fa34d'; g.lineWidth = 6; g.strokeRect(470, 70, 120, 70); g.strokeRect(470, 210, 120, 70); g.strokeStyle = '#d24d6b'; g.beginPath(); g.moveTo(530, 140); g.lineTo(530, 210); g.stroke(); g.beginPath(); g.moveTo(600, 105); g.quadraticCurveTo(700, 175, 600, 245); g.stroke(); });
  const wb = new THREE.Group(); wb.add(B.box(.06, 1.5, 3.2, 0xb8bec4, 0, 0, 0)); const wbp = B.panel(3.05, 1.38, wbTex); wbp.position.x = .04; wbp.rotation.y = Math.PI / 2; wb.add(wbp); wb.add(B.box(.16, .04, 2, 0xb8bec4, .08, -.76, 0));
  add(wb, -33.7, 9.4, 0, 1.7); ia('of_x_whiteboard', 'thing', wbp, -31.6, 8.6, { h: 2.4, r: 2.4 });
  // máy chiếu trên bàn chiếu lên màn hình tường bắc
  const chartTex = cvTex(640, 360, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 640, 360); g.fillStyle = '#24345a'; g.fillRect(0, 0, 640, 50); const hs = [120, 170, 140, 230, 260]; hs.forEach((h, i) => { g.fillStyle = ['#2f7fd0', '#3fa34d', '#f2c230', '#e8743b', '#8a63d2'][i]; g.fillRect(70 + i * 105, 330 - h, 70, h); }); g.strokeStyle = '#2a2f36'; g.lineWidth = 4; g.beginPath(); g.moveTo(50, 70); g.lineTo(50, 332); g.lineTo(610, 332); g.stroke(); });
  const scr = B.panel(3.6, 2, chartTex); scr.position.set(-27.4, 2.5, 2.12); scr.material.emissive = new THREE.Color(0x222222); scene.add(scr);
  const proj = new THREE.Group(); proj.add(B.box(.4, .16, .34, 0xdfe3e6, 0, .08, 0)); proj.add(B.cyl(.06, .06, .05, 0x1e2a32, 10)); proj.children[1].rotation.x = Math.PI / 2; proj.children[1].position.set(.1, .09, -.18);
  add(proj, -27.4, 6.9, 0, .82); ia('of_x_projector', 'thing', proj, -27.4, 5.1, { h: 1.2, r: 2.2 });
  const beamG = new THREE.ConeGeometry(1.6, 4.7, 4, 1, true); beamG.rotateX(Math.PI / 2); beamG.rotateZ(Math.PI / 4);
  const pbeam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide })); pbeam.position.set(-27.4, 1.7, 4.5); pbeam.scale.set(1.1, .6, 1); scene.add(pbeam);
  W.anim.push(t => (pbeam.material.opacity = .06 + Math.sin(t * 7) * .01));
  // màn hình gọi video trên tường nam
  const vcTex = cvTex(640, 360, (g) => { g.fillStyle = '#1e2a32'; g.fillRect(0, 0, 640, 360); const skins = ['#d9a77f', '#6b4a32', '#f3dcc4', '#b98a63'], bgs = ['#8fb8de', '#c8e0b8', '#f2d8a8', '#d8c8f0']; for (let i = 0; i < 4; i++) { const x = (i % 2) * 320 + 6, y = Math.floor(i / 2) * 180 + 6; g.fillStyle = bgs[i]; g.fillRect(x, y, 308, 168); g.fillStyle = skins[i]; g.beginPath(); g.arc(x + 154, y + 72, 34, 0, 7); g.fill(); g.fillStyle = ['#2f7fd0', '#e8743b', '#3fa34d', '#8a63d2'][i]; g.fillRect(x + 104, y + 112, 100, 56); } });
  const vc = new THREE.Group(); vc.add(B.box(2.3, 1.4, .08, 0x1e2a32, 0, 0, 0)); const vcp = B.panel(2.2, 1.24, vcTex); vcp.position.z = .05; vcp.material.emissive = new THREE.Color(0x333333); vc.add(vcp); vc.add(B.box(.1, 1.2, .1, steel, 0, -1.2, -.1)); vc.add(B.box(.9, .06, .5, steel, 0, -1.8, -.1));
  add(vc, -27.4, 12.6, Math.PI, 1.85); solid(-28, 12.2, -26.8, 12.85); ia('of_x_videocall', 'thing', vcp, -27.4, 10.8, { h: 2.2, r: 2 });
  // bảng giấy lật ở góc
  const fc = new THREE.Group(); for (const s of [-1, 1]) { const l = B.box(.05, 1.9, .05, 0x8a5a36, s * .4, .95, 0); l.rotation.x = -.1; fc.add(l); } const bl = B.box(.05, 1.7, .05, 0x8a5a36, 0, .85, -.4); bl.rotation.x = .25; fc.add(bl);
  const fcTex = cvTex(256, 320, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#e8743b'; g.lineWidth = 8; g.beginPath(); g.arc(128, 120, 60, 0, 5); g.stroke(); g.fillStyle = '#2f7fd0'; g.fillRect(50, 220, 156, 14); g.fillRect(50, 254, 110, 14); });
  const fcp = B.panel(.9, 1.1, fcTex); fcp.position.set(0, 1.4, .06); fcp.rotation.x = -.1; fc.add(fcp);
  add(fc, -22.4, 11.8, -2.2); round(-22.4, 11.8, .5); ia('of_x_flipchart', 'thing', fcp, -23.4, 10.6, { h: 1.8, r: 1.8 });
  // lịch phòng họp (ngoài cửa, tường đông) và biển cửa
  const schedTex = cvTex(900, 600, (g) => { g.fillStyle = '#fdf6ea'; g.fillRect(0, 0, 900, 600); g.fillStyle = '#24345a'; g.fillRect(0, 0, 900, 110); g.fillStyle = '#ffffff'; g.font = '800 58px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('MEETING ROOM SCHEDULE', 450, 76);
    g.textAlign = 'left'; const rows = [['Mon 9:30', 'Team meeting', '#24345a'], ['Wed 2:00', 'Client meeting', '#24345a'], ['', 'POSTPONED to Thu 3:00', '#d9302b'], ['Fri 10:00', 'Training', '#24345a']];
    rows.forEach((r, i) => { const y = 200 + i * 105; g.fillStyle = i % 2 ? '#f2ead8' : '#e8f0f8'; g.fillRect(30, y - 70, 840, 96); g.fillStyle = '#2f7fd0'; g.font = '800 50px "Baloo 2", sans-serif'; g.fillText(r[0], 60, y); g.fillStyle = r[2]; g.font = `${i === 2 ? 900 : 700} 50px "Baloo 2", sans-serif`; g.fillText(r[1], 320, y); });
    g.strokeStyle = '#d9302b'; g.lineWidth = 6; g.beginPath(); g.moveTo(310, 305); g.lineTo(660, 290); g.stroke(); });
  const sched = B.panel(2.4, 1.6, schedTex); sched.position.set(-20.9, 1.8, 10.8); sched.rotation.y = Math.PI / 2; scene.add(sched); add(B.box(.04, 1.7, 2.5, 0x24345a, -20.94, 1.8, 10.8));
  ia('of_x_schedule', 'sign', sched, -19.4, 10.8, { h: 2.6, r: 2.4 });
  const mrS = label('MEETING ROOM', 2.4, .42, '#24345a'); mrS.position.set(-20.9, 3.2, 7.5); mrS.rotation.y = Math.PI / 2; scene.add(mrS);
  const useS = label('IN USE', 1, .3, '#f2c230', '#24345a', 80); useS.position.set(-20.9, 2.78, 7.5); useS.rotation.y = Math.PI / 2; scene.add(useS);

  // ---------- cụm bàn làm việc ----------
  const screenM = B.mat(0x9fd6ff, { e: 0x5fb0e0, ei: .45 });
  const cluster = (cx, cz) => { const g = new THREE.Group();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.add(B.box(1.66, .06, .84, 0xf4f4f2, sx * .85, .76, sz * .43)); g.add(B.box(.05, .74, .7, steel, sx * 1.65, .38, sz * .43));
      const mz = sz * .14; g.add(B.box(.62, .38, .04, 0x1e2a32, sx * .85, 1.08, mz)); const sc = B.box(.56, .32, .01, screenM, sx * .85, 1.08, mz + sz * .025); g.add(sc); g.add(B.box(.06, .2, .06, 0x1e2a32, sx * .85, .88, mz)); g.add(B.box(.46, .02, .16, 0x3a3f46, sx * .85, .8, sz * .55)); }
    g.add(B.box(3.4, .4, .04, 0x7fa0b8, 0, .98, 0)); add(g, cx, cz); solid(cx - 1.7, cz - .86, cx + 1.7, cz + .86); return g; };
  const CL = [[-12, 4.6], [-3, 4.6], [6, 4.6], [-12, 11.4], [-3, 11.4], [6, 11.4]];
  CL.forEach(([x, z]) => cluster(x, z));
  for (const [x, z] of CL) for (const sx of [-1, 1]) for (const sz of [-1, 1]) ochair(x + sx * .85, z + sz * 1.25, sz < 0 ? 0 : Math.PI, 0x3a3f46);
  // đồ trên bàn: giấy nhớ, cốc, cây nhỏ, tập hồ sơ
  const deco = [[-11.15, 4.4, 0xf2c230], [-3.85, 4.8, 0x2f7fd0], [6.85, 11.2, 0x3fa34d], [5.15, 4.3, 0xd24d6b], [-12.85, 11.7, 0xf2c230]];
  deco.forEach(([x, z, cc], i) => { add(B.box(.24, .04, .32, cc, x + .3, .81, z), undefined, undefined, i * .3); add(B.cup([0xffffff, 0xd6eef8, 0xf2c6a0][i % 3]), x - .45, z, 0, .79); });
  // tủ hồ sơ xám cạnh bàn chị Dana, thẻ nhân viên của Minh trên nóc
  const cabinet = (x, z, ry = 0) => { const g = new THREE.Group(); g.add(B.box(.52, 1.3, .62, 0x8a9096, 0, .65, 0)); for (let i = 0; i < 3; i++) { g.add(B.box(.46, .36, .02, 0x9aa3ac, 0, .25 + i * .42, .32)); g.add(B.box(.16, .03, .03, 0x3a3f46, 0, .36 + i * .42, .34)); } add(g, x, z, ry); solid(x - .3, z - .34, x + .3, z + .34); return g; };
  cabinet(-14.05, 4.15, Math.PI / 2);
  const badge = new THREE.Group(); badge.add(B.box(.1, .01, .14, 0xfdf6ea, 0, 0, 0)); badge.add(B.box(.1, .012, .04, 0x2f7fd0, 0, .001, -.05)); const lan = new THREE.Mesh(new THREE.TorusGeometry(.12, .008, 4, 16), B.mat(0x2f7fd0)); lan.rotation.x = Math.PI / 2; lan.position.z = -.17; badge.add(lan);
  add(badge, -14.05, 4.15, .5, 1.31); ia('of_q_badge', 'quest', badge, -14.4, 2.9, { h: 1.6, r: 2.2, en: 'ID badge' });
  // bảng của nhóm thiết kế (bảng ghim) cạnh bàn chị Dana
  const teamTex = cvTex(800, 560, (g) => { g.fillStyle = '#c99a5a'; g.fillRect(0, 0, 800, 560); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,50,20,${Math.random() * .25})`; g.fillRect(Math.random() * 800, Math.random() * 560, 3, 3); }
    g.fillStyle = '#fdf6ea'; g.fillRect(40, 30, 720, 500); g.fillStyle = '#3fa34d'; g.fillRect(40, 30, 720, 96); g.fillStyle = '#fff'; g.font = '800 58px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('DESIGN TEAM', 400, 96);
    g.textAlign = 'left'; g.fillStyle = '#24345a'; g.font = '700 42px "Baloo 2", sans-serif'; ['Team meeting: Monday 9:30', 'Lunch break: 12:30–1:30', 'Sales report deadline: Friday'].forEach((s, i) => g.fillText(s, 70, 200 + i * 100));
    for (const [x, y, cc] of [[60, 40, '#d9302b'], [740, 40, '#2f7fd0'], [60, 510, '#f2c230'], [740, 510, '#3fa34d']]) { g.fillStyle = cc; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } });
  const tb = new THREE.Group(); tb.add(B.box(2.1, 1.5, .08, 0x8a5a36, 0, 1.6, 0)); const tbp = B.panel(2, 1.4, teamTex); tbp.position.set(0, 1.6, .05); tb.add(tbp); for (const s of [-1, 1]) tb.add(B.box(.06, 1.7, .06, 0x5a6470, s * .9, .85, -.06));
  add(tb, -17.6, 4.4, Math.PI / 2); solid(-17.8, 3.4, -17.4, 5.4); ia('of_x_team', 'sign', tbp, -16.2, 4.4, { h: 2.6, r: 2.4 });
  // bàn của Minh cạnh cửa sổ phía nam, cây to bên cạnh
  const mdesk = new THREE.Group(); mdesk.add(B.box(1.7, .06, .8, 0xf4f4f2, 0, .76, 0)); for (const s of [-1, 1]) mdesk.add(B.box(.05, .74, .7, steel, s * .8, .38, 0)); mdesk.add(B.box(.62, .38, .04, 0x1e2a32, 0, 1.08, .2)); mdesk.add(B.box(.56, .32, .01, screenM, 0, 1.08, .175)); mdesk.add(B.box(.46, .02, .16, 0x3a3f46, 0, .8, -.1));
  add(mdesk, -8, 18.4); solid(-8.85, 18, -7.15, 18.8);
  const bigPlant = add(B.plant(), -5.8, 18.7); bigPlant.scale.setScalar(2.4); round(-5.8, 18.7, .6);
  for (const [x, z] of [[14, 18.8], [-20, 18.8], [-18.6, -.2], [11.4, 14.8]]) { add(B.plant(), x, z).scale.setScalar(1.3); round(x, z, .4); }
  // cột nhà
  for (const [x, z] of [[-7.5, 8], [1.5, 8], [10.5, 8]]) { add(B.cyl(.35, .35, ROOF, 0xf4f4f2, 12), x, z, 0, ROOF / 2).castShadow = false; round(x, z, .4); }

  // ---------- góc máy in (đông bắc tầng văn phòng) ----------
  const shelf = new THREE.Group(); shelf.add(B.box(1.4, .06, .45, 0x8a5a36, 0, .02, 0)); for (const s of [-1, 1]) shelf.add(B.box(.05, 1.8, .45, 0x8a5a36, s * .68, .9, 0)); for (const y of [.5, 1.05, 1.6]) shelf.add(B.box(1.36, .04, .44, 0x9a6a40, 0, y, 0));
  for (let i = 0; i < 3; i++) shelf.add(B.box(.36, .3, .3, 0xfdf6ea, -.42 + i * .42, .67, 0)); for (let i = 0; i < 2; i++) shelf.add(B.box(.3, .26, .3, 0x2f7fd0, -.3 + i * .5, 1.74, 0));
  add(shelf, 13.2, .4); solid(12.5, .15, 13.9, .65);
  const mbox = new THREE.Group(); mbox.add(B.box(.36, .1, .2, 0xfdf6ea, 0, .05, 0)); [0xd9302b, 0x2f7fd0, 0x3fa34d, 0x2a2a2a].forEach((cc, i) => { const m = B.cyl(.025, .025, .3, cc, 8); m.rotation.z = Math.PI / 2; m.position.set(0, .12, -.07 + i * .047); mbox.add(m); });
  add(mbox, 13.3, .4, 0, 1.08); ia('of_q_markers', 'quest', mbox, 13.3, 2, { h: 1.5, r: 2.2, en: 'marker pen' });
  const printer = new THREE.Group(); printer.add(B.box(.9, .9, .7, 0xe9ecef, 0, .45, 0)); printer.add(B.box(.9, .2, .7, 0xd6dadf, 0, 1, 0)); printer.add(B.box(.5, .04, .3, 0x9aa3ac, 0, .78, .4)); printer.add(B.box(.2, .1, .02, B.mat(0x7fe08a, { e: 0x3fa34d, ei: .8 }), .25, 1.05, .36));
  const sheet = B.box(.3, .01, .4, 0xffffff, 0, .82, .2); printer.add(sheet);
  add(printer, 15.2, .6); solid(14.7, .2, 15.7, 1);
  W.anim.push(t => { const k = (t * .25) % 1; sheet.position.z = .1 + k * .45; sheet.visible = k < .9; });
  const prS = add(B.signPost(['PRINTER', 'Please turn it off', 'after work.'], { w: 1.2, h: .7, y: 1.7, bg: '#24345a', pole: 0x5a6470, frame: 0x5a6470 }), 15.2, -.3); round(15.2, -.3, .15);
  ia('of_x_printer', 'sign', prS, 15.2, 2.4, { h: 1.9, r: 2 });
  const copier = new THREE.Group(); copier.add(B.box(1.3, 1, .9, 0xdfe3e6, 0, .5, 0)); copier.add(B.box(1.3, .12, .9, 0x9aa3ac, 0, 1.06, 0)); copier.add(B.box(.4, .08, .3, 0x2a2f36, .35, 1.14, .2)); for (let i = 0; i < 3; i++) copier.add(B.box(1.2, .02, .02, 0x9aa3ac, 0, .25 + i * .25, .46));
  add(copier, 17.4, .6); solid(16.7, .15, 18.1, 1.05);
  const shred = new THREE.Group(); shred.add(B.box(.5, .7, .36, 0x3a3f46, 0, .35, 0)); shred.add(B.box(.5, .08, .36, 0x2a2f36, 0, .74, 0)); for (let i = 0; i < 5; i++) shred.add(B.box(.02, .2, .02, 0xfdf6ea, -.12 + i * .06, .6, .19));
  add(shred, 19.3, .5); solid(19, .3, 19.6, .7);
  // bảng ghim và cây nước
  const nb = new THREE.Group(); nb.add(B.box(1.6, 1.1, .06, 0xc99a5a, 0, 1.6, 0)); nb.add(B.box(1.7, 1.2, .04, 0x8a5a36, 0, 1.6, -.02)); [[-.5, 1.8, 0xfdf6ea], [.1, 1.85, 0xf2c230], [.5, 1.5, 0x9fd6ff], [-.3, 1.35, 0xf28bb3]].forEach(([x, y, cc]) => nb.add(B.box(.34, .28, .01, cc, x, y, .04))); for (const s of [-1, 1]) nb.add(B.box(.05, 1.6, .05, 0x5a6470, s * .7, .8, -.04));
  add(nb, 22.2, .2); solid(21.4, .05, 23, .35);
  const cooler = new THREE.Group(); cooler.add(B.box(.36, 1, .36, 0xf4f4f2, 0, .5, 0)); const btl = B.cyl(.16, .16, .45, B.mat(0x7fc8f0, { op: .6, r: .1 }), 12); btl.position.y = 1.23; cooler.add(btl); for (const [x, cc] of [[-.07, 0x2f7fd0], [.07, 0xd9302b]]) cooler.add(B.box(.04, .05, .05, cc, x, .75, .19));
  const bubble = B.sphere(.03, B.mat(0xffffff, { op: .7 })); cooler.add(bubble); W.anim.push(t => { const k = (t * .6) % 1; bubble.position.set(Math.sin(t * 3) * .05, 1.02 + k * .4, 0); bubble.visible = Math.sin(t * .9) > 0; });
  add(cooler, 24.8, .5); round(24.8, .5, .3);
  // bàn cô Nadia, tủ hồ sơ
  const ndesk = new THREE.Group(); ndesk.add(B.box(1.9, .06, .9, 0xb07a48, 0, .76, 0)); ndesk.add(B.box(1.9, .7, .05, 0x8a5a36, 0, .4, -.42)); for (const s of [-1, 1]) ndesk.add(B.box(.05, .74, .85, 0x8a5a36, s * .9, .38, 0));
  ndesk.add(B.box(.6, .38, .04, 0x1e2a32, -.3, 1.08, -.1)); ndesk.add(B.box(.56, .32, .01, screenM, -.3, 1.08, -.075)); ndesk.add(B.box(.46, .02, .16, 0x3a3f46, -.3, .8, .2)); const tray = B.box(.36, .1, .28, 0x2f7fd0, .6, .84, -.05); ndesk.add(tray); ndesk.add(B.box(.3, .04, .22, 0xfdf6ea, .6, .9, -.05));
  add(ndesk, 16.6, 6.8); solid(15.65, 6.35, 17.55, 7.25);
  const cab2 = cabinet(18.2, 6.5, Math.PI); cabinet(18.75, 6.5, Math.PI); ia('of_x_cabinet', 'thing', cab2, 18.5, 5.2, { h: 1.6, r: 2 });

  // ---------- bếp nhỏ (đông) ----------
  const ctr = add(B.counter(6), 32.9, 3.5, Math.PI / 2); solid(32.5, .5, 33.3, 6.5);
  const cm = new THREE.Group(); cm.add(B.box(.42, .52, .4, 0x2a2a2a, 0, .26, 0)); cm.add(B.box(.3, .08, .12, 0x5a6470, 0, .3, .2)); cm.add(B.box(.08, .05, .05, B.mat(0xffb43a, { e: 0xff8a1a, ei: 1 }), .12, .45, .21)); const cup1 = B.cup(0xffffff); cup1.position.set(0, .02, .16); cm.add(cup1);
  add(cm, 32.85, 2.2, -Math.PI / 2, .93);
  const steam = [0, 1, 2].map(i => { const s = B.sphere(.04, B.mat(0xffffff, { op: .5 })); scene.add(s); return s; });
  W.anim.push(t => steam.forEach((s, i) => { const k = (t * .5 + i / 3) % 1; s.position.set(32.68 + Math.sin(t * 2 + i) * .03, 1.15 + k * .5, 2.2); s.scale.setScalar(1 + k * 2); s.material.opacity = .5 * (1 - k); }));
  const usb = new THREE.Group(); usb.add(B.box(.05, .025, .13, 0x2f7fd0, 0, 0, 0)); usb.add(B.box(.035, .015, .04, 0xc8ced4, 0, 0, .08));
  add(usb, 32.8, 3, .6, .95); ia('of_q_usb', 'quest', usb, 31.4, 3, { h: 1.3, r: 2, en: 'memory stick' });
  add(B.sink(), 32.95, 4.4, -Math.PI / 2); add(B.fridge(), 33.2, 7.4, -Math.PI / 2); solid(32.8, 7, 33.6, 7.8);
  const kettle = B.cyl(.1, .12, .22, 0xd8d8d8, 10, { m: .7, r: .3 }); add(kettle, 32.9, 5.6, 0, 1.03);
  for (let i = 0; i < 4; i++) add(B.cup([0xd24d6b, 0x2f7fd0, 0xf2c230, 0x3fa34d][i]), 32.9, 5.0 + (i % 2) * .15 - .1, 0, .93).position.x = 32.75 + Math.floor(i / 2) * .2;
  const kS = B.panel(1.8, .7, B.textTex(['KITCHEN', 'Please wash your cup.'], { bg: '#3fa34d', w: 540, h: 210, fs: 74, border: false })); kS.position.set(33.85, 2.4, 4.4); kS.rotation.y = -Math.PI / 2; scene.add(kS);
  ia('of_x_kitchen', 'sign', kS, 31, 4.6, { h: 2.6, r: 2.4 });
  for (const [x, z] of [[27.6, 3.4], [27.6, 6.4]]) { const tt = new THREE.Group(); tt.add(B.cyl(.45, .45, .05, 0xf4f4f2, 16)); tt.children[0].position.y = 1.0; tt.add(B.cyl(.05, .05, 1, steel, 6)); tt.children[1].position.y = .5; tt.add(B.cyl(.25, .25, .04, steel, 12)); add(tt, x, z); round(x, z, .5);
    for (const s of [-1, 1]) { const st = new THREE.Group(); st.add(B.cyl(.18, .18, .06, 0x2f7fd0, 12)); st.children[0].position.y = .7; st.add(B.cyl(.03, .03, .7, steel, 6)); st.children[1].position.y = .35; add(st, x + s * .85, z); } }

  // ---------- phòng giám đốc (đông nam) ----------
  glassWall(22, 11, HX, 11, [], ROOF, 3); glassWall(22, 11, 22, HS, [[3, 5]], ROOF, 3);
  add(B.rug(4, 3, 0x8a3a3a), 27.6, 15.4);
  const ddesk = new THREE.Group(); ddesk.add(B.box(2.4, .08, 1.1, 0x5a3b22, 0, .78, 0)); ddesk.add(B.box(2.3, .7, .06, 0x4a2f1a, 0, .4, -.5)); for (const s of [-1, 1]) ddesk.add(B.box(.08, .74, 1, 0x4a2f1a, s * 1.15, .38, 0));
  ddesk.add(B.box(.5, .03, .35, 0x2a2f36, -.4, .83, .1)); ddesk.add(B.box(.5, .32, .02, 0x2a2f36, -.4, .99, -.06)); const ph = B.box(.24, .08, .2, 0x2a2f36, .7, .85, 0); ddesk.add(ph); const frame = B.box(.2, .26, .03, 0xe8c15a, .3, .95, -.3); ddesk.add(frame);
  add(ddesk, 30, 15.4, Math.PI / 2); solid(29.4, 14.15, 30.6, 16.65); ochair(31.1, 15.4, -Math.PI / 2, 0x5a3b22);
  const bk = new THREE.Group(); bk.add(B.box(3.2, 2, .4, 0x8a5a36, 0, 1, 0)); for (const y of [.45, 1, 1.55]) for (let i = 0; i < 8; i++) bk.add(B.box(.12 + Math.random() * .08, .4, .3, [0x2f7fd0, 0xd24d6b, 0x3fa34d, 0xf2c230, 0x8a63d2][(i + y * 10) % 5 | 0], -1.4 + i * .36, y + .2, .06));
  add(bk, 29.6, 11.35); solid(28, 11.1, 31.2, 11.6);
  add(B.sofa(0x2f6b45), 25.4, 18.8, Math.PI); solid(24.3, 18.3, 26.5, 19.4);
  add(B.plant(), 33, 18.8).scale.setScalar(1.6); round(33, 18.8, .45);
  const dirS2 = B.panel(1.5, .5, B.textTex(['DIRECTOR', 'Ms. Ruth Okafor'], { bg: '#24345a', w: 480, h: 160, fs: 64, border: false })); dirS2.position.set(21.94, 2, 12.6); dirS2.rotation.y = -Math.PI / 2; scene.add(dirS2);
  ia('of_x_director', 'sign', dirS2, 20.4, 12.6, { h: 2.2, r: 2.4 });

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  const phoneAtEar = (p) => { const m = B.box(.05, .15, .08, 0x1e2a32); m.position.set(.17, -.01, .02); p.userData.rig.head.add(m); const a = p.userData.rig.arms[1]; return a; };
  P('of_dana', { skin: 0xc99a74, hair: 0x15110f, style: 'long', shirt: 0x2f6fd0, pants: 0x24345a, h: 1.62 }, -15.4, 2.9, Math.PI / 2, 'idle', 3.2);
  hold('of_dana', B.box(.3, .4, .03, 0x2f7fd0), -.28, .95, .18);
  P('of_hugo', { skin: 0x5a3a26, hair: 0x15110f, style: 'curly', shirt: 0xb8bec4, pants: 0x2a2f36, h: 1.78 }, 0, -4.5, Math.PI, 'idle', 3.4);
  { const hs = B.box(.02, .02, .14, 0x2a2a2a); hs.position.set(.12, -.02, .1); W.npcs.of_hugo.obj.userData.rig.head.add(hs); const band = new THREE.Mesh(new THREE.TorusGeometry(.18, .012, 4, 16, Math.PI), B.mat(0x2a2a2a)); band.rotation.y = Math.PI / 2; band.position.y = .04; W.npcs.of_hugo.obj.userData.rig.head.add(band); }
  P('of_nadia', { skin: 0xd9a77f, hair: 0x7a2a40, style: 'long', shirt: 0xd8c4a0, skirt: 0x4a3a5a, glasses: 0x2a2a2a, h: 1.6 }, 16.6, 7.9, Math.PI, 'idle', 3.2);
  P('of_lars', { skin: 0xf6d6c2, hair: 0xe8c86a, style: 'short', beard: true, shirt: 0x24345a, pants: 0x5a6b7a, h: 1.86 }, -31.4, 10.8, Math.PI / 2, 'idle', 3.2);
  hold('of_lars', B.cyl(.02, .02, .14, 0x2f7fd0, 6), .3, .9, .12);
  P('of_ruth', { skin: 0x5a3a26, hair: 0xb8b8b8, style: 'curly', shirt: 0x2f6b45, skirt: 0x24345a, h: 1.68 }, 27.8, 14.4, -Math.PI / 2, 'idle', 3.2);
  P('of_minh', { skin: 0xe9c39b, hair: 0x15110f, style: 'short', shirt: 0x9fc8ee, pants: 0x34495e, glasses: 0x2a2a2a, h: 1.7 }, -8, 17.1, Math.PI);
  P('of_kenji', { skin: 0xf3dcc4, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2a2f36, h: 1.74 }, -2.15, 3.35, 0, 'sit');
  const kArm = phoneAtEar(W.npcs.of_kenji.obj);
  P('of_lola', { skin: 0xe0b08a, hair: 0x6b3a1e, style: 'bun', shirt: 0xe8743b, pants: 0x34495e, h: 1.64 }, -3.85, 12.65, Math.PI, 'sit');
  P('of_raj', { skin: 0xa8774f, hair: 0x15110f, style: 'short', shirt: 0x3fa34d, pants: 0x34495e, mustache: true, h: 1.76 }, 16.3, 2.1, Math.PI);
  const tbx = new THREE.Group(); tbx.add(B.box(.5, .22, .24, 0xd9302b, 0, .11, 0)); tbx.add(B.box(.3, .04, .04, 0x2a2a2a, 0, .26, 0)); add(tbx, 15.5, 2.2, .3);
  P('of_wade', { skin: 0xf1c7a5, hair: 0x8a5a36, style: 'short', shirt: 0x5a6470, pants: 0x2a2f36, h: 1.82 }, 11, -13.6, 0);
  const wArm = phoneAtEar(W.npcs.of_wade.obj);
  P('of_tess', { skin: 0xf6dcc8, hair: 0xc8783a, style: 'long', shirt: 0x8a63d2, pants: 0x4a4a5a, h: 1.66 }, 31.6, 5.4, Math.PI / 2);
  P('of_omari', { skin: 0x6b4a32, hair: 0x15110f, style: 'short', shirt: 0xf2a33a, pants: 0x5a4a3a, hat: 0xf2a33a, hatType: 'cap', h: 1.8 }, 3.9, -7.1, -Math.PI / 2);
  const ht = new THREE.Group(); ht.add(B.box(.6, .05, .4, steel, 0, .06, 0)); ht.add(B.box(.05, 1.2, .05, steel, -.25, .6, -.2)); ht.add(B.box(.05, 1.2, .05, steel, .25, .6, -.2)); ht.add(B.box(.55, .05, .05, steel, 0, 1.2, -.2));
  [[0, .3, .55, .45, 0xb07a48], [0, .68, .48, .32, 0xc99a5a], [.05, .98, .36, .26, 0xb07a48]].forEach(([x, y, w, h, cc]) => ht.add(B.box(w, h, .36, cc, x, y, 0)));
  add(ht, 4.9, -7.6, -.3); solid(4.5, -7.95, 5.3, -7.25);
  P('of_greta', { skin: 0xf3dcc4, hair: 0xd8d8d8, style: 'bun', shirt: 0x24345a, pants: 0x24345a, hat: 0x24345a, hatType: 'cap', h: 1.68 }, 6.4, -2.2, Math.PI);
  // nhân viên ngồi gõ phím ở các bàn, người dự họp
  const sitLooks = [[0xf3dcc4, 0x8a5a36, 'long', 0xf28bb3], [0x8a5a3a, 0x15110f, 'short', 0x2f7fb8], [0xd9a77f, 0x2a1a12, 'bun', 0x3fa34d], [0xf6d6c2, 0xe8c86a, 'short', 0x8a63d2], [0xb98a63, 0x15110f, 'braids', 0xf2c230], [0xe9bf9b, 0x6a6a6a, 'short', 0x5a6b7a], [0x6b4a32, 0x15110f, 'curly', 0xfdf6ea], [0xf3dcc4, 0x2a1a12, 'long', 0x1aa6b7]];
  const seats = [[-11.15, 5.85, Math.PI], [5.15, 3.35, 0], [5.15, 5.85, Math.PI], [-11.15, 10.15, 0], [6.85, 10.15, 0], [5.15, 12.65, Math.PI], [-28.1, 5.95, 0], [-26.6, 9.05, Math.PI]];
  const sitters = seats.map(([x, z, ry], i) => { const [skin, hair, style, shirt] = sitLooks[i]; const p = add(B.person({ skin, hair, style, shirt, pants: 0x34495e, h: 1.7 }), x, z, ry); return { p, ph: i * 1.3 }; });
  W.anim.push(t => sitters.forEach(({ p, ph }, i) => { B.animPerson(p, t, 'sit', ph); const r = p.userData.rig; if (i < 6) { r.arms.forEach((a, k) => (a.rotation.x = -1.05 + Math.sin(t * 9 + k * 2 + ph) * .06)); r.head.rotation.x = .12; } else { r.arms[1].rotation.x = -.5 + Math.sin(t * 2 + ph) * .1; r.head.rotation.y = .4 * (i === 6 ? -1 : 1) + Math.sin(t * .5) * .1; } }));
  // người đi lại
  const walkers = [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xf28bb3, pants: 0x34495e, h: 1.66 }, [-20, -3.4, 22, -3.4], .8], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.8 }, [-16, 7.2, 12, 7.2], .9], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, h: 1.72 }, [-30, -19.2, 30, -19.2], .7], [{ skin: 0xb98a63, hair: 0x15110f, style: 'bun', shirt: 0x3fa34d, pants: 0x24345a, h: 1.64 }, [36, -18, 36, 18], .6]].map(([look, ln, sp], i) => {
    const p = add(B.person(look), ln[0], ln[1]); if (i !== 1) { const s = B.box(.36, .28, .1, [0x2a2a2a, 0x8a5a36, 0x24345a, 0x2a2a2a][i], 0, .55, 0); s.position.set(.32, .7, 0); p.add(s); } else { const cp = B.cup(0xffffff); cp.position.set(.3, .95, .2); p.add(cp); }
    return { p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }; });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));

  // ---------- xe chạy ngoài đường (dừng khi có người trước mũi xe), xe buýt ----------
  const cars = [[0x7fd6e8, 1, -28.2, 0], [0xf2c230, -1, -25.6, 60], [0xfdf6ea, 1, -28.2, 100], [0xd9302b, -1, -25.6, 140]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, z, x: -90 + u, v: 6 }));
  W.anim.push((t, dt, pl) => cars.forEach(c => {
    const ahead = (px, pz) => Math.abs(pz - c.z) < 2.2 && (px - c.x) * c.dir > 1.4 && (px - c.x) * c.dir < 7;
    const block = ahead(pl.x, pl.z) || walkers.some(w => ahead(w.p.position.x, w.p.position.z)) || cars.some(o => o !== c && o.z === c.z && (o.x - c.x) * c.dir > 0 && (o.x - c.x) * c.dir < 6);
    c.v += ((block ? 0 : 7) - c.v) * Math.min(1, dt * (block ? 5 : 1.2)); c.x += c.v * c.dir * dt;
    if (c.x > 96) c.x = -96; if (c.x < -96) c.x = 96; c.o.position.x = c.x;
  }));
  add(B.busStop(), -35, -21.2, Math.PI); solid(-36.6, -21.6, -33.4, -20.6);
  const bus = add(B.bus(), -27, -23.4, Math.PI); solid(-31.1, -24.7, -22.9, -22.1);
  const busSign = B.panel(2.4, .42, B.textTex(['Central Station'], { bg: '#111', fg: '#ffb400', w: 512, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -24, -21.4, { h: 3.4, r: 4.5 });

  // ---------- xa xa: thành phố, đồi, cây, mây ----------
  const cityM = [0x8fb0cc, 0x9aa8b8, 0xb8c4d0, 0x7f98b0, 0xc8d0d8];
  for (let i = 0; i < 26; i++) { const side = i % 3, w = 8 + Math.random() * 10, d = 8 + Math.random() * 10, h = 14 + Math.random() * 46;
    const x = side === 0 ? -90 + Math.random() * 180 : (side === 1 ? -1 : 1) * (60 + Math.random() * 50), z = side === 0 ? -52 - Math.random() * 50 : -40 + Math.random() * 80;
    const b = noShadow(B.box(w, h, d, B.mat(cityM[i % 5], { m: .3, r: .3 }), x, h / 2, z)); scene.add(b);
    for (let y = 3; y < h - 1; y += 3.4) scene.add(noShadow(B.box(w + .1, .3, d + .1, 0xe8ecef, x, y, z))); }
  for (let i = 0; i < 60; i++) { const x = (Math.random() - .5) * 260, z = 26 + Math.random() * 90; add(B.tree(Math.random() < .4 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, Math.max(0, (z - 70) * .3) * .85); }
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; add(B.tree('green', 1 + Math.random() * .6), s * (41 + Math.random() * 6), -8 + i * 1.8, Math.random() * 6); }
  for (let i = 0; i < 14; i++) add(B.tree('green', .9 + Math.random() * .5), -36 + i * 5.4, 23.5 + Math.random() * 2, Math.random() * 6);
  add(B.mountains());
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 60 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.4; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const qring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  qring.rotation.x = -Math.PI / 2; qring.position.y = .14; qring.visible = false; scene.add(qring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; qring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); qring.visible = !!e; if (e) qring.position.set(e.x, .14, e.z); };
  W.anim.push(t => { qring.material.opacity = .55 + Math.sin(t * 4) * .3; qring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;

  const QUEST_OBJ = ['of_q_badge', 'of_q_usb', 'of_q_markers'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); if (id === 'of_q_ringphone') ringing = false; return null; };
  W.sync = TS => {
    const w = TS('of_work'); if (w.stage === 'done' || (w.stage === 'quest' && w.step > 2)) W.show('of_q_badge', false);
    const e = TS('of_email'); if (e.stage === 'done' || (e.stage === 'quest' && e.step > 0)) W.show('of_q_usb', false);
    const m = TS('of_meeting'); if (m.stage === 'done' || (m.stage === 'quest' && m.step > 1)) W.show('of_q_markers', false);
    const p = TS('of_phone'); ringing = p.stage === 'quest' && p.step === 0;
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06 - (n.mode === 'sit' ? .42 * n.obj.userData.rig.k : 0);
    }
    // anh Kenji và ông Wade cầm điện thoại áp tai
    for (const [id, a] of [['of_kenji', kArm], ['of_wade', wArm]]) if (!W.npcs[id].talk) { a.rotation.x = -2.6; a.rotation.z = -.35; }
  };
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -22, -20.6, 2.4, 3.6], ['of_revolvingdoor', 0, -12.2, 1.6, 2.2], ['of_skyscraper', 10, -18.6, 3, 2.6], ['of_windowcleaner', -8, -18.4, 3, 2.4], ['st_bikerack', -13.4, -13, 1, 2.2], ['fountain', -4.4, -16.4, 1.4, 2.2], ['bench', 8, -16.4, 1, 2], ['tree', -27, -12.4, 1.8, 2.2], ['of_camera', -10.6, -8.6, 3.4, 2], ['of_turnstile', -3, -2.6, 1.2, 2.2], ['plant', 20.8, -7.6, 1.2, 2], ['of_printer', 15.2, 1.8, 1.2, 1.6], ['of_copier', 17.4, 2.4, 1.2, 1.6], ['of_shredder', 19.5, 1.6, 1, 1.4], ['of_noticeboard', 22.2, 1.6, 1.6, 1.6], ['of_watercooler', 24.8, 1.8, 1.4, 1.6], ['of_coffeemachine', 31.2, 1.6, 1.4, 1.6], ['window', 10, 18.8, 2.4, 2.4]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
