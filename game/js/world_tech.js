// Vùng 15 · Tech Valley: khu công nghệ trong thung lũng xanh, x -42..42, z -28..26. Trục: x hướng đông, z hướng nam.
// Tây bắc: bến xe buýt + cổng chào TECH VALLEY, trạm sạc xe điện. Bắc giữa: toà Valley Hub (màn hình lớn, cửa xoay).
// Tây: toà kính Pinecone Apps. Tây nam: công viên pin mặt trời, ghế sạc có mái pin. Giữa: quảng trường, rô-bốt giao hàng, drone.
// Nam giữa: khu làm việc chung bằng kính. Đông bắc: quầy hỗ trợ FIX-IT. Đông: xe cà phê. Đông nam: phòng phỏng vấn, khu chờ, vườn trên mái.
// Xa xa: đồi xanh có tua-bin gió, cột ăng-ten, núi, mây.
import * as THREE from 'three';
import * as B from './build.js';

export function buildTech(scene, Q) {
  const W = { colliders: [], ias: [], npcs: {}, anim: [], bounds: [-42, -28, 42, 26], spawn: { x: -30, z: -23.4, yaw: Math.PI } };
  const add = (o, x, z, ry = 0, y) => { if (x !== undefined) o.position.set(x, y ?? o.position.y, z); if (ry) o.rotation.y = ry; scene.add(o); return o; };
  const solid = (x0, z0, x1, z1) => W.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });
  const round = (x, z, r) => W.colliders.push({ x, z, r });
  const ia = (id, kind, obj, x, z, o = {}) => { const e = { id, kind, obj, x, z, r: o.r || 2.8, h: o.h ?? 2, ...o }; obj.traverse(m => (m.userData.ia = e)); W.ias.push(e); return e; };
  const cvTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const flat = (w, d, map, x, z, y = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  const label = (t, w, h, bg = '#2a9df4', fg = '#fff', fs = 70) => B.panel(w, h, B.textTex([t], { bg, fg, w: Math.round(900 * Math.min(1, w / h / 6) + 300), h: 130, fs, border: false }));
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const rx = (o, a) => { o.rotation.x = a; return o; };
  const steel = B.mat(0x5a6470, { m: .5, r: .4 });
  const white = B.mat(0xf4f6f8, { r: .5 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe9f5, transparent: true, opacity: .22, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
  const screenM = (c = 0x6fc3ff) => B.mat(c, { e: c, ei: .55, r: .2 });

  // ---------- nền: thung lũng cỏ xanh, đồi quanh bốn phía ----------
  const hy = (x, z) => { const d = Math.max(Math.abs(x) - 52, z - 36, -44 - z, 0); return Math.min(d * .38, 26) * (.82 + .18 * Math.sin(x * .21) * Math.cos(z * .17)); };
  const gG = new THREE.PlaneGeometry(460, 460, 90, 90); gG.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = gG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, hy(x, z)); c.setHSL(.27 + Math.random() * .04, .45, .42 + Math.random() * .07); col.push(c.r, c.g, c.b); }
  gG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gG.computeVertexNormals();
  const ground = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.receiveShadow = true; scene.add(ground);
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d535b, roughness: .95 });
  const slab = (w, d, x, z, m = asphalt, y = .045) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), m); s.position.set(x, y, z); s.receiveShadow = true; scene.add(s); return s; };
  const line = (w, d, x, z, colr = 0xf3ead2, y = .075) => add(B.box(w, .02, d, colr, x, y, z));
  // đường ô tô phía bắc, làn xe buýt
  slab(160, 8, 0, -32); for (let x = -78; x < 78; x += 5) line(2.4, .14, x, -32);
  slab(30, 3.6, -30, -26.2);
  const paveTex = rep => cvTex(256, 256, (g) => { g.fillStyle = '#cfd3d6'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(205,${5 + Math.random() * 6}%,${76 + Math.random() * 8}%)`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, rep);
  flat(42, 20, paveTex([12, 6]), -2, -2.5, .05);                 // quảng trường
  flat(4, 14, paveTex([1.2, 4]), -26, -20, .052);                 // lối từ bến xe qua cổng
  flat(14, 4, paveTex([4, 1.2]), -16, -15, .052);
  flat(70, 3.6, paveTex([20, 1]), 0, 24.4, .052);                 // lối đi phía nam
  flat(3.6, 18, paveTex([1, 5]), 15, 14, .052);                   // lối sang phòng phỏng vấn
  flat(3.6, 12, paveTex([1, 3.4]), 25, -5, .052);                 // lối lên quầy FIX-IT
  // rãnh cỏ và bồn hoa giữa quảng trường
  for (const [x, z] of [[-12, 4.2], [8, -10.5]]) { add(B.flowerBed(4, 1.2, [0xf2c230, 0x2a9df4, 0xf28bb3]), x, z); solid(x - 2, z - .6, x + 2, z + .6); }

  // ---------- kính: tường kính có khung thép (dùng cho các toà) ----------
  const glassWall = (x0, z0, x1, z1, H, gaps = []) => {
    const L = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0;
    const segs = []; let a = 0; for (const [g0, g1] of gaps) { segs.push([a, g0]); a = g1; } segs.push([a, L]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .05) continue; const m = (s0 + s1) / 2, w = s1 - s0;
      const gl = new THREE.Mesh(new THREE.BoxGeometry(along ? w : .06, H - .2, along ? .06 : w), glassM);
      gl.position.set(along ? x0 + m : x0, (H - .2) / 2, along ? z0 : z0 + m); scene.add(gl);
      if (along) solid(x0 + s0, z0 - .2, x0 + s1, z0 + .2); else solid(x0 - .2, z0 + s0, x0 + .2, z0 + s1); }
    for (let t = 0; t <= L + .01; t += 3) add(B.box(.12, H, .12, steel, along ? x0 + t : x0, H / 2, along ? z0 : z0 + t));
    for (const y of [H - .1]) add(B.box(along ? L : .12, .14, along ? .12 : L, steel, along ? x0 + L / 2 : x0, y, along ? z0 : z0 + L / 2));
  };
  const roofSlab = (x0, z0, x1, z1, H, color = 0xf4f6f8) => { const r = B.box(x1 - x0 + .6, .35, z1 - z0 + .6, color, (x0 + x1) / 2, H + .17, (z0 + z1) / 2); r.castShadow = false; scene.add(r); return r; };
  const ceilLights = (x0, z0, x1, z1, H) => { for (let x = x0 + 2; x < x1 - 1; x += 4) for (let z = z0 + 2; z < z1 - 1; z += 4) { const l = B.box(1.2, .06, .3, B.mat(0xffffff, { e: 0xfff6de, ei: .9 }), x, H - .05, z); l.castShadow = false; scene.add(l); } };
  const laptop = (cc = 0x9aa3ac, sc = 0x6fc3ff) => { const g = new THREE.Group(); g.add(B.box(.42, .02, .3, cc, 0, .01, 0)); const lid = B.box(.42, .28, .015, cc, 0, .15, -.15); lid.rotation.x = -.2; g.add(lid); const s = B.box(.38, .24, .005, screenM(sc), 0, .15, -.14); s.rotation.x = -.2; g.add(s); return g; };
  const monitor = (sc = 0x9fd6ff) => { const g = new THREE.Group(); g.add(B.box(.3, .02, .2, 0x2a2f36, 0, .01, 0)); g.add(B.box(.04, .3, .04, 0x2a2f36, 0, .16, 0)); g.add(B.box(.7, .42, .04, 0x1e2a32, 0, .48, 0)); g.add(B.box(.64, .36, .01, screenM(sc), 0, .48, .025)); return g; };
  const desk = (w = 2.4, d = .9, colr = 0xf4f6f8) => { const g = new THREE.Group(); g.add(B.box(w, .06, d, colr, 0, .76, 0)); for (const s of [-1, 1]) g.add(B.box(.06, .74, d - .1, steel, s * (w / 2 - .1), .37, 0)); return g; };
  const oChair = (colr = 0x2a9df4) => { const g = new THREE.Group(); g.add(at(B.cyl(.22, .22, .06, 0x2a2f36, 10), 0, .05, 0)); g.add(at(B.cyl(.03, .03, .4, steel, 6), 0, .26, 0)); g.add(B.box(.46, .08, .44, colr, 0, .48, 0)); g.add(B.box(.44, .5, .06, colr, 0, .78, -.2)); return g; };

  // ---------- toà kính Pinecone Apps (tây) ----------
  const PX0 = -41, PX1 = -27, PZ0 = -13, PZ1 = 1, PH = 7;
  flat(PX1 - PX0, PZ1 - PZ0, cvTex(256, 256, g => { g.fillStyle = '#d9cbb4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(32,${22 + Math.random() * 8}%,${62 + Math.random() * 8}%)`; g.fillRect(0, i * 32 + 1, 256, 30); } }, [4, 4]), (PX0 + PX1) / 2, (PZ0 + PZ1) / 2, .055);
  glassWall(PX0, PZ0, PX1, PZ0, PH); glassWall(PX0, PZ1, PX1, PZ1, PH); glassWall(PX0, PZ0, PX0, PZ1, PH);
  glassWall(PX1, PZ0, PX1, PZ1, PH, [[5, 9]]);
  roofSlab(PX0, PZ0, PX1, PZ1, PH, 0x3a4a5a); ceilLights(PX0, PZ0, PX1, PZ1, PH);
  // tầng lửng phía tây (nhìn qua kính)
  const mez = B.box(5, .3, PZ1 - PZ0, 0xf4f6f8, PX0 + 2.5, 3.5, (PZ0 + PZ1) / 2); mez.castShadow = false; scene.add(mez);
  add(B.box(.06, .9, PZ1 - PZ0, glassM, PX0 + 5, 4.1, (PZ0 + PZ1) / 2)); add(B.box(.08, .08, PZ1 - PZ0, steel, PX0 + 5, 4.55, (PZ0 + PZ1) / 2));
  for (const z of [-10, -6, -2]) { add(B.box(.2, 3.5, .2, steel, PX0 + 4.9, 1.75, z)); round(PX0 + 4.9, z, .2); }
  for (const z of [-10, -4.5, .5 - 2]) { const d = add(desk(2.2, .8), PX0 + 2.4, z, 0, 3.65); d.add(monitor(0xa8e6a3)); d.children[d.children.length - 1].position.set(0, .79, -.15); }
  // bàn làm việc tầng trệt
  for (const [x, z] of [[-35, -10], [-35, -6.5], [-35, -3], [-35, .5 - 1]]) { const d = add(desk(2.6, .9), x, z); const m = monitor([0x9fd6ff, 0xffd27a, 0xa8e6a3, 0xf2b0d0][Math.abs(Math.round(z)) % 4]); m.position.set(-.5, .79, -.2); d.add(m); const l = laptop(); l.position.set(.6, .79, .05); d.add(l); add(oChair([0x2a9df4, 0xf2803a][Math.abs(Math.round(z)) % 2]), x, z + .85, Math.PI); solid(x - 1.3, z - .45, x + 1.3, z + .45); }
  // quầy lễ tân của chị Adaeze, bảng trắng, cây cảnh
  const rec = new THREE.Group(); rec.add(B.box(.9, 1.05, 3, 0xf4f6f8, 0, .52, 0)); rec.add(B.box(1, .06, 3.1, 0x2a9df4, 0, 1.07, 0)); const rl = laptop(); rl.position.set(0, 1.1, .6); rl.rotation.y = Math.PI / 2; rec.add(rl); add(rec, -31.6, -6); solid(-32.1, -7.5, -31.1, -4.5);
  const wb = B.panel(3, 1.6, cvTex(512, 280, g => { g.fillStyle = '#fbfbfb'; g.fillRect(0, 0, 512, 280); g.strokeStyle = '#2a9df4'; g.lineWidth = 6; g.strokeRect(40, 40, 120, 70); g.strokeRect(220, 40, 120, 70); g.strokeRect(130, 170, 120, 70); g.beginPath(); g.moveTo(160, 75); g.lineTo(220, 75); g.moveTo(280, 110); g.lineTo(200, 170); g.stroke(); g.fillStyle = '#f2803a'; g.fillRect(380, 50, 90, 60); g.fillStyle = '#f2c230'; g.fillRect(380, 130, 90, 60); }));
  wb.position.set(-31, 2, PZ0 + .15); scene.add(wb);
  for (const [x, z] of [[-28, -12.2], [-28, .2], [-40, .2]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.4); round(x, z, .35); }
  // biển tên toà, chảo vệ tinh trên mái
  const labS = B.panel(6, 1.4, B.textTex(['Pinecone Apps', 'Making apps since 2016'], { bg: '#2f8f5a', w: 900, h: 210, fs: 96, border: false }));
  labS.position.set(PX1 + .12, 5.6, -6); labS.rotation.y = Math.PI / 2; scene.add(labS);
  ia('te_x_labs', 'sign', labS, -24.6, -6, { h: 5.6, r: 3.4 });
  const dish = new THREE.Group(); dish.add(at(B.cyl(.08, .1, 1.2, steel, 8), 0, .6, 0)); const bowl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), B.mat(0xf4f6f8, { ds: true, flat: false })); bowl.rotation.x = Math.PI * .72; bowl.position.set(0, 1.5, 0); bowl.castShadow = true; dish.add(bowl); dish.add(rx(B.box(.05, .05, .9, steel, 0, 1.7, .4), .9));
  add(dish, -29, -11, -.6, PH + .35);

  // ---------- chị Adaeze, anh Felix ngồi ghế dài trước toà ----------
  const leoBench = add(B.bench(), -23, -10, Math.PI / 2); solid(-23.4, -10.9, -22.6, -9.1);

  // ---------- bến xe buýt, cổng chào, trạm sạc xe điện (tây bắc) ----------
  add(B.busStop(), -40, -23.4, Math.PI / 2); solid(-40.7, -25, -40.1, -21.8);
  const bus = add(B.bus(), -37, -26.2); solid(-41.2, -27.6, -32.8, -24.8);
  const busSign = B.panel(2.4, .42, B.textTex(['Lighthouse Museum'], { bg: '#111', fg: '#ffb400', w: 560, h: 90, border: false })); busSign.position.set(4.02, 3.0, 0); busSign.rotation.y = Math.PI / 2; bus.add(busSign);
  ia('gate_bus', 'gate', bus, -31.4, -24, { h: 3.4, r: 4.5 });
  const arch = new THREE.Group(); for (const s of [-1, 1]) { arch.add(B.box(.7, 4.6, .7, 0xf4f6f8, s * 3.6, 2.3, 0)); arch.add(B.box(.72, .3, .72, 0x2a9df4, s * 3.6, 4.5, 0)); }
  arch.add(B.box(8.4, 1.4, .5, 0x1e2a32, 0, 5.2, 0));
  const welS = B.panel(8, 1.2, B.textTex(['TECH VALLEY', 'Welcome to the campus!'], { bg: '#2a9df4', w: 1000, h: 150, fs: 84, border: false }));
  welS.position.set(0, 5.2, -.27); welS.rotation.y = Math.PI; arch.add(welS); const welB = welS.clone(); welB.position.z = .27; welB.rotation.y = 0; arch.add(welB);
  add(arch, -26, -18.6); round(-29.6, -18.6, .45); round(-22.4, -18.6, .45);
  ia('te_x_welcome', 'sign', welS, -26, -20.6, { h: 5.2, r: 3.6 });
  // trạm sạc xe điện + xe đang sạc
  const evCharger = () => { const g = new THREE.Group(); g.add(B.box(.5, 1.5, .35, 0xf4f6f8, 0, .75, 0)); g.add(B.box(.36, .3, .02, screenM(0x7fe08a), 0, 1.2, .18)); g.add(B.box(.5, .12, .36, 0x3fa34d, 0, 1.52, 0)); const cbl = new THREE.Mesh(new THREE.TorusGeometry(.35, .03, 6, 14, Math.PI), B.mat(0x1e2a32)); cbl.position.set(.3, .8, .2); cbl.rotation.y = Math.PI / 2; g.add(cbl); return g; };
  [[-20, 0x7fd6e8], [-16.6, 0xfdf6ea], [-13.2, 0x3fa34d]].forEach(([x, cc]) => { add(evCharger(), x, -23.6); round(x, -23.6, .35); const car = add(B.car(cc), x + 1.4, -21.4, Math.PI / 2); solid(x + .5, -23.3, x + 2.3, -19.5); car.scale.setScalar(.95); });
  for (const x of [-21.3, -17.9, -14.5, -11.1]) line(.12, 4.4, x, -21.4, 0xfafafa);

  // ---------- toà Valley Hub, màn hình lớn, cửa xoay (bắc giữa) ----------
  const HX0 = -12, HX1 = 12, HZ0 = -26, HZ1 = -13, HH = 15;
  const hub = new THREE.Group();
  hub.add(B.box(HX1 - HX0, HH, HZ1 - HZ0, B.mat(0x8fc4e0, { r: .15, m: .35 }), 0, HH / 2, 0));
  for (let y = 3; y < HH; y += 3) hub.add(B.box(HX1 - HX0 + .1, .25, HZ1 - HZ0 + .1, 0xf4f6f8, 0, y, 0));
  for (let x = HX0 + 2; x < HX1; x += 2) hub.add(B.box(.12, HH, .1, 0xf4f6f8, x, HH / 2, (HZ1 - HZ0) / 2 + .02));
  hub.add(B.box(HX1 - HX0 + .6, .5, HZ1 - HZ0 + .6, 0x1e2a32, 0, HH + .25, 0));
  add(hub, 0, (HZ0 + HZ1) / 2); solid(HX0, HZ0, HX1, HZ1);
  const hubName = label('VALLEY HUB', 8, 1.3, '#1e2a32', '#7fd6ff', 90); hubName.position.set(0, HH - 1.2, HZ1 + .08); scene.add(hubName);
  // màn hình lớn: bài đăng (tự nghĩ ra) cuộn chậm
  const wallTex = cvTex(1024, 1024, (g) => {
    g.fillStyle = '#0f1d33'; g.fillRect(0, 0, 1024, 1024);
    const posts = [['Felix', '#f2803a', 'My first week in Tech Valley!', 48], ['Solar Kofi', '#f2c230', 'Our panels made more power this month.', 120], ['Mina', '#b9a0e0', 'Think before you post!', 95], ['Pinecone Apps', '#3fa34d', 'New update for our map app is online.', 210], ['Yuki', '#7fd6e8', 'The valley from my drone today.', 77], ['Fix-It Desk', '#2a9df4', 'Have you tried restarting it?', 64]];
    posts.forEach(([who, cc, txt, n], i) => { const y = i * 170 + 12; g.fillStyle = '#18304f'; g.fillRect(24, y, 976, 150); g.fillStyle = cc; g.beginPath(); g.arc(90, y + 52, 38, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.font = '800 40px "Baloo 2", sans-serif'; g.fillText(who, 148, y + 50); g.fillStyle = '#cfe3f5'; g.font = '600 38px "Be Vietnam Pro", sans-serif'; g.fillText(txt, 148, y + 104);
      g.fillStyle = '#ff6b8a'; g.beginPath(); const hx = 880, hy2 = y + 44; g.arc(hx - 10, hy2, 12, Math.PI, 0); g.arc(hx + 12, hy2, 12, Math.PI, 0); g.lineTo(hx + 1, hy2 + 28); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.font = '700 32px sans-serif'; g.fillText(String(n), 912, y + 56); });
  }); wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(1, .5);
  const vwall = new THREE.Group(); vwall.add(B.box(16.6, 7.1, .3, 0x1e2a32, 0, 0, 0)); const vp = new THREE.Mesh(new THREE.PlaneGeometry(16, 6.5), new THREE.MeshBasicMaterial({ map: wallTex })); vp.position.z = .16; vwall.add(vp);
  add(vwall, 0, HZ1 - .02, 0, 8.4);
  W.anim.push(t => (wallTex.offset.y = (t * .02) % 1));
  ia('te_x_screen', 'thing', vp, -1.5, -10.2, { h: 7, r: 3.4 });
  // cửa xoay
  const rev = new THREE.Group(); const revDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.6, 20, 1, true), glassM); revDrum.position.y = 1.3; rev.add(revDrum); rev.add(at(B.cyl(1.5, 1.5, .25, steel, 20), 0, 2.7, 0));
  const wings = new THREE.Group(); for (let i = 0; i < 4; i++) { const w = B.box(1.3, 2.4, .05, glassM, .66, 1.25, 0); const p = new THREE.Group(); p.add(w); p.add(B.box(.05, 2.4, .06, steel, 1.3, 1.25, 0)); p.rotation.y = i * Math.PI / 2; wings.add(p); } wings.add(at(B.cyl(.06, .06, 2.5, steel, 6), 0, 1.25, 0)); rev.add(wings);
  add(rev, 0, HZ1 + .4); round(0, HZ1 + .4, 1.5);
  W.anim.push(t => (wings.rotation.y = t * .5));
  // biển "Think before you post" cạnh màn hình
  const postS = add(B.signPost(['THINK BEFORE YOU POST', 'Public posts: everyone can see them.', 'Private accounts: only followers can see posts.'], { w: 3.4, h: 1.5, y: 1.6, bg: '#5a3fa0', pole: 0x5a6470 }), -7, -10.8); round(-7, -10.8, .2);
  ia('te_x_wall', 'sign', postS, -7, -9.2, { h: 1.9, r: 2.6 });
  // ghế dài, cột đèn, thùng rác quanh quảng trường
  for (const [x, z, r] of [[-15, -8, Math.PI / 2], [-15, -3, Math.PI / 2], [4, 6.4, Math.PI], [-6, 6.4, Math.PI]]) { add(B.bench(), x, z, r); if (r === Math.PI / 2) solid(x - .4, z - .9, x + .4, z + .9); else solid(x - .9, z - .4, x + .9, z + .4); }
  for (const [x, z] of [[-18, -12], [-18, 6], [14, -12], [14, 6], [-26, -14], [-26, 4]]) { add(B.lampPost(), x, z); round(x, z, .15); }
  for (const [x, z] of [[-14, -11.5], [10, 6.2]]) { add(B.bin(0x2a9df4), x, z); round(x, z, .3); }

  // ---------- công viên pin mặt trời (tây nam) ----------
  const pvTex = cvTex(256, 128, g => { g.fillStyle = '#1d3a6a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#7fa8d8'; g.lineWidth = 2; for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 0; y <= 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } });
  const pvM = new THREE.MeshStandardMaterial({ map: pvTex, roughness: .25, metalness: .5 });
  const pvRow = (len) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.BoxGeometry(len, .06, 1.8), pvM); p.rotation.x = -.45; p.position.y = 1.2; p.castShadow = true; g.add(p); for (let x = -len / 2 + .5; x <= len / 2; x += 2.5) { g.add(B.box(.08, 1.4, .08, steel, x, .7, .5)); g.add(B.box(.08, .9, .08, steel, x, .45, -.5)); } return g; };
  for (const z of [12, 16, 20]) { add(pvRow(12), -34, z); solid(-40.2, z - .9, -27.8, z + .9); }
  const solarRows = [12, 16, 20];
  // ghế sạc có mái pin mặt trời; sạc dự phòng màu vàng nằm trên ghế
  const canopy = new THREE.Group(); const cp = new THREE.Mesh(new THREE.BoxGeometry(3.4, .08, 2), pvM); cp.position.y = 2.7; cp.rotation.x = -.15; cp.castShadow = true; canopy.add(cp);
  for (const s of [-1, 1]) canopy.add(B.box(.1, 2.7, .1, steel, s * 1.5, 1.35, -.7));
  const cb = B.bench(); canopy.add(cb); canopy.add(B.box(.3, .5, .3, 0xf4f6f8, 1.2, .25, -.3)); canopy.add(B.box(.2, .1, .02, screenM(0x7fe08a), 1.2, .42, -.14));
  add(canopy, -22, 9); solid(-22.9, 8.4, -21.1, 9.1); round(-23.5, 8.3, .12); round(-20.5, 8.3, .12);
  const pbank = new THREE.Group(); pbank.add(B.box(.28, .07, .16, 0xf2c230, 0, 0, 0)); pbank.add(B.box(.06, .02, .04, 0x2a2f36, .1, .04, 0)); add(pbank, -22.3, 9.05, .3, .55);
  ia('te_q_bank', 'quest', pbank, -22.3, 10.4, { h: .6, r: 2.4, en: 'power bank' });
  const solS = add(B.signPost(['SOLAR PARK', 'This campus has used solar power since 2018.'], { w: 2.8, h: 1, y: 1.5, bg: '#2f8f5a', pole: 0x5a6470 }), -19, 6.6, -Math.PI / 4); round(-19, 6.6, .2);
  ia('te_x_solar', 'sign', solS, -19.8, 7.6, { h: 1.6, r: 2.6 });

  // ---------- bãi để xe trượt điện (phía nam quảng trường) ----------
  const scooter = (cc = 0x2a9df4) => { const g = new THREE.Group(); g.add(B.box(.16, .06, .9, 0x1e2a32, 0, .14, 0)); for (const z of [-.42, .42]) { const w = B.cyl(.1, .1, .06, 0x1e2a32, 10); w.rotation.z = Math.PI / 2; w.position.set(0, .1, z); g.add(w); } const st = B.box(.05, 1, .05, cc, 0, .65, .44); st.rotation.x = -.12; g.add(st); g.add(B.box(.5, .04, .04, 0x1e2a32, 0, 1.13, .5)); g.add(B.box(.08, .05, .06, B.mat(0xfff3c0, { e: 0xfff0b0, ei: .6 }), 0, .95, .52)); return g; };
  const sRack = new THREE.Group(); sRack.add(B.box(5.2, .06, 1.4, 0x7a828a, 0, .03, 0)); sRack.add(B.box(5.2, .3, .1, 0x2a9df4, 0, .5, -.6)); for (let i = 0; i < 5; i++) { const s = scooter([0x2a9df4, 0x3fa34d, 0xf2803a, 0x2a9df4, 0xf2c230][i]); s.position.set(-2 + i, 0, 0); s.rotation.y = .12; sRack.add(s); }
  add(sRack, -14, 7.6); solid(-16.6, 6.9, -11.4, 8.3);
  ia('te_x_scooters', 'thing', sRack, -14, 6.2, { h: 1, r: 2.4 });
  const sRackS = label('E-SCOOTERS', 2.4, .45, '#2a9df4'); sRackS.position.set(-14, 1.1, 6.98); scene.add(sRackS);

  // ---------- xe cà phê, bàn ghế (đông quảng trường) ----------
  const cart = new THREE.Group(); cart.add(B.box(3.2, 1.05, 1.3, 0x2f8f5a, 0, .62, 0)); cart.add(B.box(3.3, .06, 1.4, 0xfdf6ea, 0, 1.16, 0)); for (const s of [-1, 1]) { const w = B.cyl(.3, .3, .1, 0x1e2a32, 12); w.rotation.x = Math.PI / 2; w.position.set(s * 1.1, .3, .68); cart.add(w); }
  cart.add(B.box(3.6, .12, 2, 0xf4f6f8, 0, 2.7, -.2)); for (const s of [-1, 1]) cart.add(B.box(.08, 1.5, .08, steel, s * 1.5, 1.95, -.6));
  cart.add(B.box(.5, .6, .45, 0x2a2a2a, -.9, 1.5, -.2)); for (let i = 0; i < 3; i++) { const cu = B.cup([0xffffff, 0xd6eef8, 0xf2c6a0][i]); cu.position.set(.2 + i * .35, 1.19, .2); cart.add(cu); }
  const cfS = B.panel(2.6, .45, B.textTex(['COFFEE'], { bg: '#2f8f5a', fg: '#fdf6ea', w: 520, h: 90, fs: 64, border: false })); cfS.position.set(0, 2.6, .82); cart.add(cfS);
  add(cart, 13, -4.6); solid(11.3, -5.4, 14.7, -3.8);
  const smallTable = (x, z) => { const g = new THREE.Group(); g.add(at(B.cyl(.5, .5, .05, 0xf4f6f8, 16), 0, .74, 0)); g.add(at(B.cyl(.05, .05, .72, steel, 6), 0, .37, 0)); g.add(at(B.cyl(.25, .25, .04, steel, 10), 0, .02, 0)); add(g, x, z); round(x, z, .55); return g; };
  smallTable(10.2, -2.4); smallTable(15.4, .4); smallTable(11.6, 1.6);
  for (const [x, z, r] of [[11.6, 2.5, Math.PI], [11.6, .7, 0], [9.3, -2.4, Math.PI / 2]]) add(B.chair(0xf2803a), x, z, r);
  add(B.chair(0xf2803a), 16.3, .4, -Math.PI / 2);
  const phone = new THREE.Group(); phone.add(B.box(.12, .02, .24, 0x8a63d2, 0, 0, 0)); phone.add(B.box(.1, .005, .2, 0x1e2a32, 0, .012, 0)); add(phone, 10.3, -2.3, .4, .79);
  ia('te_q_phone', 'quest', phone, 10.2, -1.1, { h: .8, r: 2.2, en: 'lost phone' });

  // ---------- quầy hỗ trợ FIX-IT (đông bắc) ----------
  const FX0 = 17, FX1 = 33, FZ0 = -22, FZ1 = -11, FH = 4.6;
  flat(FX1 - FX0, FZ1 - FZ0, cvTex(128, 128, g => { g.fillStyle = '#e4e8ec'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d3d9df'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, [8, 6]), (FX0 + FX1) / 2, (FZ0 + FZ1) / 2, .055);
  glassWall(FX0, FZ0, FX1, FZ0, FH); glassWall(FX0, FZ0, FX0, FZ1, FH); glassWall(FX1, FZ0, FX1, FZ1, FH);
  roofSlab(FX0, FZ0, FX1, FZ1, FH, 0x2a9df4); ceilLights(FX0, FZ0, FX1, FZ1, FH);
  for (const x of [FX0, FX1]) add(B.box(.3, FH, .3, steel, x, FH / 2, FZ1));
  const fixName = label('FIX-IT HELP DESK', 7, .9, '#f2803a', '#fff', 80); fixName.position.set(25, FH + .9, FZ1 + .25); scene.add(fixName); add(B.box(7.3, 1.1, .2, 0x1e2a32, 25, FH + .9, FZ1 + .12));
  const ctr = new THREE.Group(); ctr.add(B.box(10, 1.05, .9, 0xf4f6f8, 0, .52, 0)); ctr.add(B.box(10.1, .06, 1, 0xf2803a, 0, 1.07, 0));
  for (const x of [-3.2, 0, 3.2]) { const l = laptop(0x5a6470, [0x6fc3ff, 0xffd27a, 0xa8e6a3][Math.round(x / 3.2) + 1]); l.position.set(x, 1.1, -.1); l.rotation.y = Math.PI; ctr.add(l); }
  const brokenPh = new THREE.Group(); brokenPh.add(B.box(.12, .02, .24, 0x1e2a32)); brokenPh.add(B.box(.11, .005, .22, B.mat(0x9aa3ac, { r: .2, m: .6 }), 0, .012, 0)); brokenPh.position.set(1.4, 1.11, .1); ctr.add(brokenPh);
  const sd = B.box(.03, .03, .26, 0xf2c230, 1.8, 1.11, .2); ctr.add(sd);
  add(ctr, 24.5, -14.5); solid(19.5, -14.95, 29.5, -14.05);
  // máy in và giỏ dây sạc ở đầu quầy phía đông
  const pTable = new THREE.Group(); pTable.add(B.box(1.2, .8, .8, 0x5a6470, 0, .4, 0)); const prn = new THREE.Group(); prn.add(B.box(.8, .4, .6, 0xf4f6f8, 0, .2, 0)); prn.add(B.box(.6, .02, .3, 0xffffff, 0, .42, .18)); prn.add(B.box(.12, .04, .02, screenM(0x7fe08a), .25, .3, .31)); prn.position.y = .8; pTable.add(prn);
  add(pTable, 30.6, -14.5); solid(29.95, -14.95, 31.25, -14.05);
  const basket = new THREE.Group(); basket.add(at(B.cyl(.32, .26, .36, 0x8a5a36, 12), 0, .18, 0)); const coil = new THREE.Mesh(new THREE.TorusGeometry(.16, .025, 6, 18), B.mat(0xffffff)); coil.rotation.x = Math.PI / 2; coil.position.y = .38; basket.add(coil);
  add(basket, 31.9, -14.4); round(31.9, -14.4, .3);
  ia('te_q_cable', 'quest', coil, 31.9, -12.9, { h: .6, r: 2, en: 'cable' });
  // kệ đồ sửa phía sau quầy
  for (const x of [20.5, 24.5, 28.5]) { const sh = new THREE.Group(); sh.add(B.box(3, 2.4, .5, 0xdfe3e6, 0, 1.2, 0)); for (const y of [.6, 1.3, 2]) { sh.add(B.box(2.9, .05, .5, 0x8a9096, 0, y, .02)); for (let k = 0; k < 4; k++) sh.add(B.box(.35, .25, .3, [0x2a9df4, 0xf2803a, 0x3fa34d, 0x5a6470][(k + Math.round(y * 3)) % 4], -1.1 + k * .72, y + .15, .05)); } add(sh, x, -21.4); solid(x - 1.5, -21.7, x + 1.5, -21.1); }
  for (let i = 0; i < 3; i++) add(oChair(0x5a6470), 21.5 + i * 3, -16.2, 0);
  const fixS = add(B.signPost(['FIX-IT HELP DESK', 'Before you ask us:', '1. Charge it.', '2. Restart it.', '3. Check the cable.'], { w: 2.2, h: 1.6, y: 1.6, bg: '#f2803a', pole: 0x5a6470 }), 20.6, -10.2); round(20.6, -10.2, .2);
  ia('te_x_fixit', 'sign', fixS, 20.6, -8.6, { h: 1.9, r: 2.6 });
  // camera an ninh ở góc toà
  const cctv = new THREE.Group(); cctv.add(B.box(.08, .08, .4, 0xf4f6f8, 0, 0, .2)); const cbody = B.box(.22, .2, .45, 0xf4f6f8, 0, -.12, .45); cbody.rotation.x = .4; cctv.add(cbody); cctv.add(at(B.cyl(.06, .06, .05, 0x1e2a32, 10).rotateX(Math.PI / 2), 0, -.22, .68)); const led = B.sphere(.025, B.mat(0x7fe08a, { e: 0x3fa34d, ei: 1.2 }), 6, 4); led.position.set(.08, -.05, .66); cctv.add(led);
  add(cctv, FX1 + .1, FZ1 + .1, Math.PI / 4, 3.9);
  W.anim.push(t => { cctv.rotation.y = Math.PI / 4 + Math.sin(t * .4) * .5; led.visible = Math.sin(t * 3) > -.3; });

  // ---------- khu làm việc chung bằng kính (nam giữa) ----------
  const CX0 = -8, CX1 = 8, CZ0 = 10, CZ1 = 22, CH = 4;
  flat(CX1 - CX0, CZ1 - CZ0, cvTex(256, 256, g => { g.fillStyle = '#d9cbb4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(30,${20 + Math.random() * 8}%,${60 + Math.random() * 8}%)`; g.fillRect(i * 32 + 1, 0, 30, 256); } }, [4, 3]), 0, (CZ0 + CZ1) / 2, .055);
  glassWall(CX0, CZ0, CX1, CZ0, CH, [[6, 10]]); glassWall(CX0, CZ1, CX1, CZ1, CH); glassWall(CX0, CZ0, CX0, CZ1, CH); glassWall(CX1, CZ0, CX1, CZ1, CH);
  roofSlab(CX0, CZ0, CX1, CZ1, CH, 0xf4f6f8); ceilLights(CX0, CZ0, CX1, CZ1, CH);
  const coS = B.panel(4.6, 1.1, B.textTex(['CO-WORKING SPACE', 'Free Wi-Fi · Please keep quiet'], { bg: '#1e2a32', fg: '#7fd6ff', w: 900, h: 215, fs: 80, border: false }));
  coS.position.set(0, CH - .75, CZ0 - .08); coS.rotation.y = Math.PI; scene.add(coS);
  ia('te_x_cowork', 'sign', coS, 0, 8, { h: 3.2, r: 3 });
  // hai bàn dài: máy tính, màn hình, tai nghe
  const longTable = (z, face) => { const d = add(desk(10, 1.2, 0xc98e5a), 0, z); solid(-5, z - .6, 5, z + .6); for (let i = 0; i < 4; i++) { const x = -3.6 + i * 2.4; const l = laptop(0x9aa3ac, [0x6fc3ff, 0xa8e6a3, 0xffd27a, 0xf2b0d0][i]); l.position.set(x, .79, face * .2); if (face < 0) l.rotation.y = Math.PI; d.add(l); const m = monitor(); m.position.set(x + .6, .79, -face * .3); if (face < 0) m.rotation.y = Math.PI; d.add(m); } return d; };
  const coT = longTable(14, 1); longTable(18.6, -1);
  ia('te_x_screens', 'thing', coT, -1.2, 16.4, { h: 1.3, r: 2.2 });
  for (let i = 0; i < 4; i++) { const x = -3.6 + i * 2.4; if (Math.abs(x - 3.6) > .1) add(oChair(0x2a9df4), x, 14.85, Math.PI); add(oChair(0xf2803a), x, 17.75, 0); }
  const hp = new THREE.Group(); hp.add(new THREE.Mesh(new THREE.TorusGeometry(.1, .02, 6, 14, Math.PI), B.mat(0x1e2a32))); for (const s of [-1, 1]) hp.add(B.box(.05, .08, .06, 0x2a9df4, s * .1, 0, 0)); add(hp, -1.4, 14.2, 0, .86);
  // router trên kệ tường tây, máy in chung ở góc đông nam
  add(B.box(.4, 1.2, 1.6, 0xdfe3e6, CX0 + .3, .6, 12.4)); solid(CX0, 11.6, CX0 + .5, 13.2);
  const router = new THREE.Group(); router.add(B.box(.4, .08, .28, 0x1e2a32, 0, .04, 0)); for (const s of [-1, 1]) router.add(B.box(.02, .3, .02, 0x1e2a32, s * .15, .22, -.12)); const rl1 = B.box(.24, .015, .01, screenM(0x7fe08a), 0, .06, .145); router.add(rl1);
  add(router, CX0 + .35, 12.4, Math.PI / 2, 1.2);
  W.anim.push(t => (rl1.visible = Math.sin(t * 9) > -.2));
  ia('te_x_router', 'thing', router, CX0 + 1.8, 12.4, { h: 1.3, r: 2.2 });
  const coPrinter = new THREE.Group(); coPrinter.add(B.box(1, .8, .7, 0x5a6470, 0, .4, 0)); coPrinter.add(B.box(.8, .4, .6, 0xf4f6f8, 0, 1, 0)); coPrinter.add(B.box(.6, .02, .3, 0xffffff, 0, 1.22, .18));
  add(coPrinter, 6.6, 21.2); solid(6.1, 20.85, 7.1, 21.55);
  for (const [x, z] of [[-7, 21], [-7, 15.8], [7.1, 11]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.3); round(x, z, .35); }

  // ---------- phòng phỏng vấn, khu chờ, vườn trên mái (đông nam) ----------
  const IX0 = 20, IX1 = 36, IZ0 = 4, IZ1 = 20, IH = 4.2;
  flat(IX1 - IX0, IZ1 - IZ0, cvTex(128, 128, g => { g.fillStyle = '#c8cfd6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#bcc4cc'; g.fillRect(0, 0, 128, 6); }, [1, 8]), (IX0 + IX1) / 2, (IZ0 + IZ1) / 2, .055);
  glassWall(IX0, IZ0, IX1, IZ0, IH); glassWall(IX0, IZ1, IX1, IZ1, IH); glassWall(IX1, IZ0, IX1, IZ1, IH);
  glassWall(IX0, IZ0, IX0, IZ1, IH, [[5, 8.4]]);
  roofSlab(IX0, IZ0, IX1, IZ1, IH, 0x8a9a7a); ceilLights(IX0, IZ0, IX1, IZ1, IH);
  const ivS = label('INTERVIEW ROOM', 4.4, .6, '#1e2a32', '#ffd27a', 70); ivS.position.set(IX0 - .1, IH - .6, 10.7); ivS.rotation.y = -Math.PI / 2; scene.add(ivS);
  // bàn phỏng vấn, ghế, bảng trình chiếu
  const ivTable = add(desk(3, 1.4, 0xf4f6f8), 30, 12); solid(28.5, 11.3, 31.5, 12.7);
  add(oChair(0x24345a), 30, 13.2, Math.PI); add(oChair(0x24345a), 30, 10.8, 0); add(oChair(0x24345a), 31.2, 13.2, Math.PI);
  const clip = B.box(.3, .02, .4, 0x8a5a36, -.6, .8, .2); ivTable.add(clip); const wl = laptop(); wl.position.set(.5, .79, .3); wl.rotation.y = Math.PI; ivTable.add(wl);
  const pres = B.panel(3.4, 1.9, cvTex(512, 288, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 288); g.fillStyle = '#2a9df4'; g.fillRect(0, 0, 512, 50); for (let i = 0; i < 4; i++) { g.fillStyle = ['#3fa34d', '#f2803a', '#f2c230', '#8a63d2'][i]; g.fillRect(60 + i * 100, 250 - (i + 2) * 35, 60, (i + 2) * 35); } }));
  pres.position.set(IX1 - .1, 2, 12); pres.rotation.y = -Math.PI / 2; scene.add(pres);
  for (const [x, z] of [[21, 5], [35, 5], [35, 19], [21, 19]]) { const p = add(B.plant(), x, z); p.scale.setScalar(1.3); round(x, z, .35); }
  // vườn trên mái: bồn cây, cây nhỏ, bụi cây ló ra mép mái
  for (const [x, z, s] of [[23, 6, .5], [33, 6.5, .55], [24, 17.6, .6], [33.4, 17, .5], [28.4, 12, .45]]) { add(B.box(1.6, .5, 1.6, 0x8a5a36, x, IH + .6, z)); add(B.tree('green', s), x, z, Math.random() * 6, IH + .85); }
  for (let x = IX0 + 1; x < IX1; x += 2) for (const z of [IZ0 + .4, IZ1 - .4]) add(B.bush(0x4f8c36, .55), x, z, 0, IH + .35);
  // khu chờ: ghế sofa màu cam, bảng tin tuyển dụng
  add(B.sofa(0xf2803a), 16.4, 7, 0); solid(15.3, 6.5, 17.5, 7.5);
  const cv = new THREE.Group(); cv.add(B.box(.22, .01, .3, 0xffffff)); cv.add(B.box(.07, .012, .08, 0x9fb3cc, -.05, .002, -.08)); add(cv, 16.7, 7.05, .3, .56);
  ia('te_q_cv', 'quest', cv, 16.7, 8.5, { h: .6, r: 2.2, en: 'CV' });
  const jobS = add(B.signPost(['JOB ADVERT', 'Junior app tester', 'Part-time: 20 hours a week', 'Start: 1 June'], { w: 1.8, h: 1.3, y: 1.5, bg: '#24345a', frame: 0xc98e5a, pole: 0x5a6470 }), 13.6, 6.6); round(13.6, 6.6, .2);
  ia('te_x_job', 'sign', jobS, 13.6, 8.1, { h: 1.7, r: 2.4 });

  // ---------- rô-bốt giao hàng đi vòng quanh quảng trường ----------
  const robot = new THREE.Group(); robot.add(B.box(.6, .45, .8, 0xf4f6f8, 0, .4, 0)); robot.add(B.box(.62, .08, .82, 0x2a9df4, 0, .66, 0));
  for (const z of [-.3, 0, .3]) for (const s of [-1, 1]) { const w = B.cyl(.12, .12, .08, 0x1e2a32, 10); w.rotation.z = Math.PI / 2; w.position.set(s * .32, .14, z); robot.add(w); }
  robot.add(B.box(.4, .14, .02, screenM(0x7fd6ff), 0, .48, .41)); for (const s of [-1, 1]) robot.add(B.box(.06, .06, .01, 0x1e2a32, s * .1, .5, .425));
  robot.add(at(B.cyl(.01, .01, 1.1, steel, 4), -.22, 1.2, -.3)); const rflag = B.box(.02, .18, .26, 0xf2803a, -.22, 1.66, -.18); robot.add(rflag);
  add(robot, 0, 0); ia('te_x_robot', 'thing', robot, -14, -.4, { h: .9, r: 2.4 });
  const loop = [[-14, -.4], [8, -.4], [8, 4.4], [-14, 4.4]];
  const loopL = loop.reduce((a, p, i) => a + Math.hypot(loop[(i + 1) % 4][0] - p[0], loop[(i + 1) % 4][1] - p[1]), 0);
  W.anim.push((t, dt, pl) => {
    let d = (t * .9) % loopL; for (let i = 0; i < 4; i++) { const [x0, z0] = loop[i], [x1, z1] = loop[(i + 1) % 4], L = Math.hypot(x1 - x0, z1 - z0); if (d <= L) { robot.position.set(x0 + (x1 - x0) * d / L, 0, z0 + (z1 - z0) * d / L); robot.rotation.y = Math.atan2(x1 - x0, z1 - z0); break; } d -= L; }
    robot.position.y = Math.abs(Math.sin(t * 9)) * .015; rflag.rotation.x = Math.sin(t * 6) * .15;
  });

  // ---------- drone bay vòng trên quảng trường + drone chở hàng bay ngang thung lũng ----------
  const makeDrone = (cc = 0xf4f6f8, s = 1) => { const g = new THREE.Group(); g.add(B.box(.36, .12, .36, cc, 0, 0, 0)); g.add(B.box(.16, .08, .02, screenM(0x7fd6ff), 0, 0, .19)); const rotors = [];
    for (const [x, z] of [[.32, .32], [-.32, .32], [.32, -.32], [-.32, -.32]]) { const arm = B.box(.04, .03, .46, 0x1e2a32, x / 2, 0, z / 2); arm.rotation.y = Math.atan2(x, z); g.add(arm); g.add(at(B.cyl(.03, .03, .08, 0x1e2a32, 6), x, .05, z)); const r = B.box(.34, .01, .04, 0x2a2f36, x, .1, z); g.add(r); rotors.push(r); }
    g.add(B.box(.05, .1, .05, 0x1e2a32, 0, -.1, 0)); g.scale.setScalar(s); g.userData.rotors = rotors; return g; };
  const drone = add(makeDrone(), 6, 5, 0, 5);
  W.anim.push(t => { const a = t * .45; drone.position.set(6 + Math.cos(a) * 3.2, 4.6 + Math.sin(t * 1.3) * .35, 5.4 + Math.sin(a) * 3.2); drone.rotation.y = -a; drone.rotation.z = Math.sin(t * 1.1) * .08; drone.userData.rotors.forEach((r, i) => (r.rotation.y = t * 40 + i)); });
  ia('te_x_drone', 'thing', drone, 6.6, 5.6, { h: 4.6, r: 2.4 });
  const cargo = add(makeDrone(0x2a9df4, 2.2), 0, 0, 0, 16); cargo.add(B.box(.3, .22, .3, 0xc98e5a, 0, -.28, 0));
  W.anim.push(t => { const k = (t % 40) / 40; cargo.position.set(-120 + k * 240, 15 + Math.sin(t * .8), -40 + k * 30); cargo.rotation.y = Math.PI / 2 - .12; cargo.userData.rotors.forEach((r, i) => (r.rotation.y = t * 40 + i)); });

  // ---------- xe đạp điện, nhà kính, trung tâm dữ liệu ----------
  for (const [x, cc] of [[-9.6, 0x3fa34d], [-8.5, 0xf2803a]]) { const eb = B.bicycle(cc); eb.add(B.box(.34, .14, .1, 0x1e2a32, -.08, .58, 0)); eb.add(B.box(.08, .05, .11, B.mat(0x7fe08a, { e: 0x3fa34d, ei: 1 }), .06, .64, 0)); add(eb, x, 7.6, Math.PI / 2); }
  solid(-10.1, 6.9, -8, 8.3);
  const gh = new THREE.Group(); gh.add(B.box(5, .3, 3, 0x8a5a36, 0, .15, 0)); const ghG = B.box(4.9, 1.9, 2.9, glassM, 0, 1.25, 0); gh.add(ghG);
  for (const s of [-1, 1]) { const r = B.box(5, .05, 1.75, glassM, 0, 2.62, s * .72); r.rotation.x = s * .55; gh.add(r); }
  for (let x = -2.4; x <= 2.41; x += 1.2) { gh.add(B.box(.06, 2, .06, 0xf4f6f8, x, 1.2, 1.45)); gh.add(B.box(.06, 2, .06, 0xf4f6f8, x, 1.2, -1.45)); }
  gh.add(B.box(5, .06, .06, 0xf4f6f8, 0, 3.05, 0));
  for (let i = 0; i < 6; i++) { const b = B.bush(i % 2 ? 0x4f8c36 : 0x5fa040, .45); b.position.set(-2 + (i % 3) * 2, .3, i < 3 ? -.7 : .7); gh.add(b); for (let k = 0; k < 3; k++) gh.add(at(B.sphere(.07, 0xd9442b, 6, 4), -2 + (i % 3) * 2 + (k - 1) * .25, .75 + k * .08, (i < 3 ? -.7 : .7) + .3)); }
  add(gh, -36.5, 5.5); solid(-39, 4, -34, 7);
  const dc = new THREE.Group(); dc.add(B.box(6.5, 3.6, 10, 0xdfe3e6, 0, 1.8, 0)); dc.add(B.box(6.7, .3, 10.2, 0x1e2a32, 0, 3.75, 0));
  const rackTex = cvTex(512, 200, g => { g.fillStyle = '#0e1622'; g.fillRect(0, 0, 512, 200); for (let i = 0; i < 7; i++) { g.fillStyle = '#1e2a3a'; g.fillRect(14 + i * 70, 14, 56, 180); for (let k = 0; k < 14; k++) { g.fillStyle = Math.random() < .5 ? '#3fe08a' : '#4aa8ff'; g.fillRect(22 + i * 70 + (k % 3) * 14, 22 + k * 12, 6, 4); } } });
  for (const [px, pz, ry, w] of [[-3.27, 0, -Math.PI / 2, 8], [0, 5.02, 0, 5]]) { const win = B.panel(w, 2, rackTex); win.position.set(px, 1.7, pz); win.rotation.y = ry; dc.add(win); }
  add(dc, 38.25, -14); solid(35, -19, 41.5, -9);
  const dcS = label('DATA CENTRE', 3.6, .5, '#1e2a32', '#7fd6ff', 64); dcS.position.set(38.25, 3.2, -8.94); scene.add(dcS);
  W.anim.push(t => (rackTex.offset.x = Math.floor(t * 2) % 2 ? .002 : 0));

  // ---------- người ----------
  const P = (id, look, x, z, ry, mode = 'idle', r) => { const p = add(B.person(look), x, z, ry); W.npcs[id] = { obj: p, x, z, ry, mode, ph: Math.random() * 6 }; const m = B.marker(); m.position.y = (look.h || 1.7) + .55; p.add(m); W.npcs[id].marker = m; ia(id, 'npc', p, x, z, { h: (look.h || 1.7) + .2, ...(r ? { r } : {}) }); if (mode !== 'sit') round(x, z, .45); return p; };
  const hold = (id, obj, x = .1, y = .95, z = .25) => { obj.position.set(x, y, z); W.npcs[id].obj.add(obj); return obj; };
  const lanyard = (id, cc = 0x2a9df4) => { const l = B.box(.08, .1, .02, cc); l.position.set(0, .14, .15); W.npcs[id].obj.userData.rig.torso.add(l); };
  P('te_adaeze', { skin: 0x6b4a32, hair: 0x15110f, style: 'bun', shirt: 0x1aa6b7, pants: 0x34495e, h: 1.7 }, -30.6, -6, Math.PI / 2, 'idle', 3.2); lanyard('te_adaeze');
  P('te_felix', { skin: 0xf6d6c2, hair: 0x8a5a36, style: 'short', shirt: 0xf2803a, pants: 0x2f7fb8, h: 1.78, sleeve: 'short' }, -23, -10, Math.PI / 2, 'sit'); lanyard('te_felix', 0xf2c230);
  P('te_mina', { skin: 0xf3dcc4, hair: 0x15110f, style: 'long', shirt: 0xb9a0e0, pants: 0x2a2a3a, h: 1.62 }, -4.2, -9, 0, 'idle', 3.4);
  P('te_jonah', { skin: 0xc99a74, hair: 0x2a1a12, style: 'curly', shirt: 0x3fa34d, pants: 0x34495e, h: 1.6, sleeve: 'short' }, -10, -5.6, Math.PI * .8);
  const maxPh = B.box(.08, .16, .015, 0x1e2a32); hold('te_jonah', maxPh, .28, 1.45, .35); maxPh.rotation.x = -.3;
  P('te_mateo', { skin: 0xc99a74, hair: 0xb8b8b8, style: 'short', shirt: 0x2f5a3a, pants: 0x3a3a3a, beard: true, h: 1.76 }, 3.6, -10.8, 0, 'idle', 3.4);
  P('te_yuki', { skin: 0xf3dcc4, hair: 0x2a1a12, style: 'bun', shirt: 0xf2c230, pants: 0x24345a, hat: 0x2a9df4, hatType: 'cap', h: 1.6 }, 6.4, 2.2, Math.PI);
  const ctl = new THREE.Group(); ctl.add(B.box(.22, .04, .14, 0x2a2f36)); for (const s of [-1, 1]) ctl.add(at(B.cyl(.015, .015, .06, 0x1e2a32, 6), s * .06, .04, 0)); hold('te_yuki', ctl, 0, .98, .3);
  P('te_desmond', { skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2a2a2a, apron: 0x2f8f5a, h: 1.8 }, 13, -6.1, 0);
  P('te_dolores', { skin: 0xe9bf9b, hair: 0xd8d8d8, style: 'bun', shirt: 0xb85a7a, skirt: 0x4a4a5a, glasses: 0x8a6a2a, h: 1.56 }, 16.3, .4, -Math.PI / 2, 'sit');
  const tab = B.box(.28, .02, .2, 0x1e2a32); tab.position.set(0, .2, .22); tab.rotation.x = -.9; W.npcs.te_dolores.obj.userData.rig.torso.add(tab);
  P('te_zara', { skin: 0x9a6a48, hair: 0x15110f, style: 'curly', shirt: 0xd24d6b, pants: 0x24345a, h: 1.68 }, -14, 10.4, Math.PI);
  const helmet = B.sphere(.2, B.mat(0x2a9df4, { flat: false }), 12, 8); helmet.scale.y = .7; hold('te_zara', helmet, .35, .9, .05);
  P('te_kofi', { skin: 0x5a3a24, hair: 0x2a2a2a, style: 'bald', shirt: 0x3fa34d, pants: 0x5a4a3a, hat: 0xf2c230, hatType: 'cap', h: 1.8 }, -33, 10, Math.PI);
  const mop = B.box(.03, 1.5, .03, 0x8a5a36); mop.add(B.box(.5, .06, .1, 0xdfe3e6, 0, .75, 0)); hold('te_kofi', mop, .3, .9, .35); mop.rotation.x = .5;
  P('te_omid', { skin: 0xd9a77f, hair: 0x15110f, style: 'short', shirt: 0x5a6b7a, pants: 0x2a2a3a, beard: true, h: 1.78 }, 3.6, 14.85, Math.PI, 'sit');
  P('te_arjun', { skin: 0x9a6a48, hair: 0x15110f, style: 'short', shirt: 0x2f6fd0, pants: 0x34495e, beard: true, h: 1.76 }, 24.5, -16, 0, 'idle', 3.6);
  P('te_ingrid', { skin: 0xf6dcc8, hair: 0xd8cfa8, style: 'short', shirt: 0x24345a, skirt: 0x24345a, glasses: 0x2a2a2a, h: 1.7 }, 27, 11.2, -Math.PI / 2, 'idle', 3.2);
  const iclip = B.box(.22, .3, .02, 0x8a5a36); hold('te_ingrid', iclip, .2, .95, .28); iclip.rotation.x = -.6;
  P('te_linh', { skin: 0xeac4a0, hair: 0x15110f, style: 'long', shirt: 0x7a828a, pants: 0x2a2a3a, h: 1.6 }, 18.6, 8.8, -Math.PI / 2);
  const folder = B.box(.24, .32, .03, 0x2f7fd0); hold('te_linh', folder, -.25, .9, .2);
  // người đi lại: hai người đi bộ, một người đi xe trượt điện
  const walkers = [[{ skin: 0xe9bf9b, hair: 0x2a1a12, style: 'long', shirt: 0xf28bb3, pants: 0x34495e, h: 1.66 }, [-19.5, -16, -19.5, 5], .8], [{ skin: 0x8a5a3a, hair: 0x15110f, style: 'short', shirt: 0xfdf6ea, pants: 0x2f7fb8, h: 1.8 }, [-28, 24.4, 28, 24.4], .9], [{ skin: 0xf3dcc4, hair: 0xb8b8b8, style: 'short', shirt: 0x5a6b7a, pants: 0x4a4a5a, glasses: 0x2a2a2a, h: 1.72 }, [15, -9, 15, 22], .7]].map(([look, ln, sp]) => {
    const p = add(B.person(look), ln[0], ln[1]); const lp = laptop(); lp.scale.setScalar(.8); lp.rotation.x = Math.PI / 2; lp.position.set(.3, .9, .1); p.add(lp);
    return { p, line: ln, sp, u: Math.random() * 2, ph: Math.random() * 6 }; });
  W.anim.push((t, dt) => walkers.forEach(w => { const [x0, z0, x1, z1] = w.line, L = Math.hypot(x1 - x0, z1 - z0); w.u += dt * w.sp / L; const k = w.u % 2, f = k < 1 ? k : 2 - k; w.p.position.set(x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f); w.p.rotation.y = Math.atan2((x1 - x0) * (k < 1 ? 1 : -1), (z1 - z0) * (k < 1 ? 1 : -1)); B.animPerson(w.p, t, 'walk', w.ph); }));
  const rider = new THREE.Group(); const rs = scooter(0x3fa34d); rider.add(rs); const rp = B.person({ skin: 0xc99a74, hair: 0x15110f, style: 'short', shirt: 0x2a9df4, pants: 0x2a2a2a, h: 1.74 }); rp.position.y = .17; rider.add(rp); rp.userData.rig.arms.forEach(a => (a.rotation.x = -1.1)); scene.add(rider);
  W.anim.push(t => { const k = (t * .05) % 2, f = k < 1 ? k : 2 - k; rider.position.set(-34 + f * 68, 0, 25.4); rider.rotation.y = k < 1 ? Math.PI / 2 : -Math.PI / 2; });

  // ---------- xe chạy ngoài đường phía bắc ----------
  const cars = [[0x7fd6e8, 1, -33.6, 0], [0xf2c230, -1, -30.4, 50], [0xfdf6ea, 1, -33.6, 90], [0x3fa34d, -1, -30.4, 120]].map(([cc, dir, z, u]) => ({ o: add(B.car(cc), 0, z, dir > 0 ? 0 : Math.PI), dir, x: -76 + u }));
  W.anim.push((t, dt) => cars.forEach(c => { c.x += 7 * c.dir * dt; if (c.x > 76) c.x = -76; if (c.x < -76) c.x = 76; c.o.position.x = c.x; }));

  // ---------- xa xa: tua-bin gió trên đồi, cột ăng-ten, cây, núi, mây ----------
  const turbine = (s = 1) => { const g = new THREE.Group(); g.add(at(B.cyl(.35 * s, .6 * s, 22 * s, 0xf4f6f8, 10), 0, 11 * s, 0)); g.add(B.box(1 * s, 1 * s, 2.2 * s, 0xf4f6f8, 0, 22.2 * s, .3 * s)); const hub2 = new THREE.Group(); hub2.position.set(0, 22.2 * s, 1.5 * s); for (let i = 0; i < 3; i++) { const b = B.box(.5 * s, 10 * s, .15 * s, 0xf4f6f8, 0, 5 * s, 0); const p = new THREE.Group(); p.add(b); p.rotation.z = i * Math.PI * 2 / 3; hub2.add(p); } hub2.add(B.sphere(.5 * s, 0xf4f6f8, 10, 8)); g.add(hub2); g.userData.hub = hub2; return g; };
  const turbines = [[-40, 70], [-18, 76], [6, 72], [28, 78], [50, 68], [-62, 52], [66, 50]].map(([x, z], i) => { const tb = add(turbine(1 + (i % 3) * .1), x, z, Math.PI + (Math.random() - .5) * .3, hy(x, z) - .5); return tb; });
  W.anim.push(t => turbines.forEach((tb, i) => (tb.userData.hub.rotation.z = t * .8 + i)));
  ia('te_x_turbine', 'thing', turbines[2], 10, 24.2, { h: 3, r: 3 });
  // chỗ ngắm cảnh phía nam: hàng rào thấp
  const rail = new THREE.Group(); rail.add(B.box(14, .08, .08, steel, 0, .9, 0)); for (let x = -7; x <= 7; x += 1.75) rail.add(B.box(.08, .9, .08, steel, x, .45, 0)); add(rail, 10, 26.4);
  const mast = new THREE.Group(); for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) { const leg = B.cyl(.06, .1, 24, steel, 5); leg.position.set(x * .6, 12, z * .6); leg.rotation.set(z * .02, 0, -x * .02); mast.add(leg); }
  for (let y = 2; y < 24; y += 2.4) mast.add(B.box(.9, .06, .9, steel, 0, y, 0)); for (let i = 0; i < 4; i++) { const an = B.box(.25, 1.6, .12, 0xf4f6f8, 0, 22.6, 0); const p = new THREE.Group(); an.position.z = .55; p.add(an); p.rotation.y = i * Math.PI / 2; mast.add(p); }
  const mLight = B.sphere(.2, B.mat(0xff4a3a, { e: 0xff2a1a, ei: 1.4 }), 8, 6); mLight.position.y = 24.4; mast.add(mLight); W.anim.push(t => (mLight.visible = Math.sin(t * 3) > 0));
  add(mast, 39, -24); round(39, -24, .8);
  for (let i = 0; i < 90; i++) { let x, z; do { x = (Math.random() - .5) * 320; z = (Math.random() - .5) * 320; } while (Math.abs(x) < 46 && z > -38 && z < 30); add(B.tree(Math.random() < .5 ? 'pine' : 'green', 1 + Math.random()), x, z, Math.random() * 6, hy(x, z) - .2); }
  for (const [x, z] of [[-24, 22], [-16, 24.6], [20, 23], [38, 22], [40, 0], [-8, -27.4], [8, -27.4], [-18, 16], [-41, 6]]) { add(B.tree('green', .9 + Math.random() * .3), x, z, Math.random() * 6); round(x, z, .5); }
  add(B.mountains());
  for (let i = 0; i < 14; i++) { const cl = B.cloud(); cl.position.set(-160 + Math.random() * 320, 50 + Math.random() * 25, -150 + Math.random() * 300); cl.scale.setScalar(1.4 + Math.random()); scene.add(cl); W.anim.push((t, dt) => { cl.position.x += dt * 1.4; if (cl.position.x > 180) cl.position.x = -180; }); }

  // vòng sáng chỉ mục tiêu nhiệm vụ
  const qring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .8, depthWrite: false }));
  qring.rotation.x = -Math.PI / 2; qring.position.y = .14; qring.visible = false; scene.add(qring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x46c2ff, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 4; qring.add(beam); beam.rotation.x = Math.PI / 2;
  W.setTarget = id => { const e = W.ias.find(i => i.id === id); qring.visible = !!e; if (e) qring.position.set(e.x, .14, e.z); };
  W.anim.push(t => { qring.material.opacity = .55 + Math.sin(t * 4) * .3; qring.scale.setScalar(1 + Math.sin(t * 4) * .08); });
  W.show = (id, v) => { const e = W.ias.find(i => i.id === id); if (e) { e.obj.visible = v; e.hidden = !v; } };
  W.insideHouse = () => false;

  const QUEST_OBJ = ['te_q_bank', 'te_q_phone', 'te_q_cable', 'te_q_cv'];
  W.found = id => { if (QUEST_OBJ.includes(id)) W.show(id, false); return null; };
  W.sync = TS => {
    const a = TS('te_tech'); if (a.stage === 'done' || (a.stage === 'quest' && a.step > 0)) W.show('te_q_bank', false);
    const b = TS('te_social'); if (b.stage === 'done' || (b.stage === 'quest' && b.step > 1)) W.show('te_q_phone', false);
    const f = TS('te_fix'); if (f.stage === 'done' || (f.stage === 'quest' && f.step > 1)) W.show('te_q_cable', false);
    const j = TS('te_job'); if (j.stage === 'done' || (j.stage === 'quest' && j.step > 0)) W.show('te_q_cv', false);
  };
  W.update = (dt, t, pl) => {
    for (const f of W.anim) f(t, dt, pl);
    for (const [id, n] of Object.entries(W.npcs)) {
      const dx = pl.x - n.x, dz = pl.z - n.z, d = Math.hypot(dx, dz);
      if (n.mode !== 'sit') { const want = d < 7 ? Math.atan2(dx, dz) : n.ry; let a = want - n.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); n.obj.rotation.y += a * Math.min(1, dt * 4); }
      B.animPerson(n.obj, t, n.talk ? 'talk' : n.mode, n.ph);
      if (n.marker) n.marker.position.y = (n.obj.userData.rig.k * 1.7) + .55 + Math.sin(t * 3 + n.ph) * .06 - (n.mode === 'sit' ? .42 * n.obj.userData.rig.k : 0);
    }
    // chú Kofi lau tấm pin, cậu Jonah giơ điện thoại chụp ảnh
    const k = W.npcs.te_kofi; if (!k.talk) k.obj.userData.rig.arms[0].rotation.x = -.6 + Math.sin(t * 3) * .35;
    const m = W.npcs.te_jonah; if (!m.talk) { m.obj.userData.rig.arms[0].rotation.x = -2.2; m.obj.userData.rig.head.rotation.x = Math.sin(t * 1.4) * .05 - .05; }
  };
  void solarRows; void leoBench;
  // từ dọc đường: chỗ lấp lánh, đi ngang là học được từ (data_road.js)
  W.spots = [['bus', -31, -23.6, 2.4, 3.6], ['car', -21, -19.6, 1, 2.2], ['te_evcharger', -17.4, -22.4, 1.4, 2.2], ['te_dish', -25.6, -13.2, 3, 2.4], ['bench', -21.6, -8.4, 1, 2], ['te_datacentre', 37, -7.4, 1.6, 2.4], ['te_videowall', 11, -10.6, 2.6, 2.4], ['te_mast', 36.4, -21.6, 3, 3], ['te_greenhouse', -36.5, 8.4, 1.4, 2.2], ['bin', 10, 7.2, .8, 2], ['te_robot', -14, 2, .8, 2.4], ['te_drone', 9.6, 3, 2.6, 2.2], ['te_scooter', -17.8, 9.6, 1, 2.2], ['te_ebike', -9.1, 5.8, 1, 2], ['tree', -18, 18, 2, 2.4], ['plant', -5.6, 21, 1.2, 2], ['te_roofgarden', 18.6, 3, 3, 2.6], ['te_turbine', 4, 25, 3, 3]].map(([id, x, z, y, r]) => ({ id, x, z, y, r }));
  return W;
}
